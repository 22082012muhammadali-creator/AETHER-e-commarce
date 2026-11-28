const path = require("path");
const { pathToFileURL } = require("url");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectToDB = require("../config/db").connectToDB;
const Category = require("../models/category.model");
const Product = require("../models/product.model");
const User = require("../models/user.model");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const importModule = async (relativePath) => {
  const absolutePath = path.join(__dirname, "..", "..", "frontend", "src", "data", relativePath);
  return import(pathToFileURL(absolutePath).href);
};

const seed = async () => {
  await connectToDB();

  const [{ products }, { categories }] = await Promise.all([
    importModule("products.js"),
    importModule("categories.js"),
  ]);

  const categoryMap = new Map();
  for (const category of categories) {
    const doc = await Category.findOneAndUpdate(
      { name: category.name },
      {
        $set: {
          slug: slugify(category.name),
          description: category.description || category.tagline || "",
          image: category.image || "",
          isActive: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryMap.set(category.name, doc._id);
  }

  let productCount = 0;
  for (const item of products) {
    const images = item.gallery?.length ? item.gallery : item.image ? [item.image] : [];
    await Product.findOneAndUpdate(
      { sku: String(item.id || item.sku).toUpperCase() },
      {
        $set: {
          name: item.name,
          slug: slugify(item.name),
          description: item.description || "",
          price: item.price,
          oldPrice: item.previousPrice ?? null,
          category: categoryMap.get(item.category),
          categoryName: item.category,
          brand: item.brand || "",
          images,
          stock: Number(item.stock) || 0,
          rating: Number(item.rating) || 0,
          reviewsCount: Number(item.reviewsCount) || 0,
          isFeatured: Boolean(item.isFeatured),
          isTrending: Boolean(item.isTrending),
          isNew: Boolean(item.isNew),
          isActive: true,
          specs: item.specs || {},
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    productCount += 1;
  }

  for (const category of categories) {
    const count = await Product.countDocuments({ category: categoryMap.get(category.name) });
    await Category.findByIdAndUpdate(categoryMap.get(category.name), { productCount: count });
  }

  let adminCreated = false;
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const admin = await User.findOne({ email });
    if (!admin) {
      await User.create({
        firstName: "AETHER",
        lastName: "Admin",
        email,
        password: process.env.ADMIN_PASSWORD,
        role: "admin",
        isActive: true,
      });
      adminCreated = true;
    } else if (admin.role !== "admin") {
      admin.role = "admin";
      admin.isActive = true;
      await admin.save();
      adminCreated = true;
    }
  }

  console.log(`Seeded ${categories.length} categories and ${productCount} products.`);
  if (adminCreated) console.log("Admin account created/updated from ADMIN_EMAIL.");
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.log("Admin skipped: set ADMIN_EMAIL and ADMIN_PASSWORD to create one.");
  }
};

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
