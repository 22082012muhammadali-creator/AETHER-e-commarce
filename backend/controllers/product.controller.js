const mongoose = require("mongoose");
const Category = require("../models/category.model");
const Product = require("../models/product.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { getPagination, getPaginationMeta, getSort } = require("../utils/query");
const { serializeProduct } = require("../services/catalog.service");

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const productQuery = (identifier) => {
  const value = String(identifier || "");
  const conditions = [];

  if (mongoose.Types.ObjectId.isValid(value)) {
    conditions.push({ _id: value });
  }

  conditions.push({ sku: value.toUpperCase() });
  conditions.push({ slug: value.toLowerCase() });

  return { $or: conditions };
};

const findProduct = async (identifier) => {
  const product = await Product.findOne(productQuery(identifier)).populate({
    path: "category",
    select: "name slug",
  });

  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  return product;
};

const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isActive: true };

  const search = String(req.query.search || req.query.q || "").trim();
  if (search) {
    const pattern = escapeRegExp(search);
    filter.$or = ["name", "description", "brand", "categoryName"].map((field) => ({
      [field]: { $regex: pattern, $options: "i" },
    }));
  }

  if (req.query.category) {
    const value = String(req.query.category).trim();
    const conditions = [];

    if (mongoose.Types.ObjectId.isValid(value)) {
      conditions.push({ _id: value });
    }

    conditions.push({ slug: value.toLowerCase() });
    conditions.push({ name: { $regex: escapeRegExp(value), $options: "i" } });

    const category = await Category.findOne({ $or: conditions }).select("_id");
    if (!category) {
      return sendResponse(res, {
        data: [],
        meta: getPaginationMeta(page, limit, 0),
      });
    }

    filter.category = category._id;
  }

  if (req.query.brand) {
    filter.brand = { $regex: escapeRegExp(String(req.query.brand).trim()), $options: "i" };
  }

  if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
    filter.price = {};
    if (req.query.minPrice !== undefined) {
      filter.price.$gte = Number(req.query.minPrice);
    }
    if (req.query.maxPrice !== undefined) {
      filter.price.$lte = Number(req.query.maxPrice);
    }
  }

  if (req.query.ids) {
    const ids = String(req.query.ids)
      .split(",")
      .map((id) => id.trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    if (!ids.length) {
      return sendResponse(res, {
        data: [],
        meta: getPaginationMeta(page, limit, 0),
      });
    }

    filter._id = { $in: ids };
  }

  if (req.query.featured === true) filter.isFeatured = true;
  if (req.query.trending === true) filter.isTrending = true;
  if (req.query.new === true) filter.isNew = true;
  if (req.query.inStock === true) filter.stock = { $gt: 0 };
  if (req.query.discounted === true) filter.$expr = { $gt: ["$oldPrice", "$price"] };

  const sort = req.query.latest === true ? { createdAt: -1 } : getSort(req.query.sort, { createdAt: -1 });
  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate({ path: "category", select: "name slug" })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return sendResponse(res, {
    data: products.map(serializeProduct),
    meta: getPaginationMeta(page, limit, total),
  });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await findProduct(req.params.id);

  if (product.isActive === false) {
    throw ApiError.notFound("Product not found");
  }

  return sendResponse(res, { data: serializeProduct(product) });
});

const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await findProduct(req.params.id);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isFinite(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, 20) : 4;
  const categoryId =
    product.category && typeof product.category === "object" && product.category._id
      ? product.category._id
      : product.category;
  const conditions = [{ category: categoryId }];

  if (product.brand) {
    conditions.push({ brand: product.brand });
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    isActive: true,
    $or: conditions,
  })
    .populate({ path: "category", select: "name slug" })
    .sort({ isFeatured: -1, rating: -1 })
    .limit(limit);

  return sendResponse(res, { data: related.map(serializeProduct) });
});

const createProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.body.category)) {
    throw ApiError.notFound("Category not found");
  }

  const category = await Category.findById(req.body.category);
  if (!category) {
    throw ApiError.notFound("Category not found");
  }

  if (req.body.sku) {
    const sku = String(req.body.sku).toUpperCase();
    if (await Product.exists({ sku })) {
      throw ApiError.conflict("SKU already exists");
    }
  }

  const product = await Product.create({
    ...req.body,
    category: category._id,
    categoryName: category.name,
  });

  await product.populate({ path: "category", select: "name slug" });

  return sendResponse(res, {
    status: 201,
    message: "Product created",
    data: serializeProduct(product),
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Product not found");
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  const updates = { ...req.body };

  if (updates.category !== undefined) {
    if (!mongoose.Types.ObjectId.isValid(updates.category)) {
      throw ApiError.notFound("Category not found");
    }

    const category = await Category.findById(updates.category);
    if (!category) {
      throw ApiError.notFound("Category not found");
    }

    updates.category = category._id;
    updates.categoryName = category.name;
  }

  if (updates.sku !== undefined) {
    updates.sku = String(updates.sku).toUpperCase();
    const duplicate = await Product.exists({ sku: updates.sku, _id: { $ne: product._id } });
    if (duplicate) {
      throw ApiError.conflict("SKU already exists");
    }
  }

  Object.assign(product, updates);
  await product.save();
  await product.populate({ path: "category", select: "name slug" });

  return sendResponse(res, {
    message: "Product updated",
    data: serializeProduct(product),
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Product not found");
  }

  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  return sendResponse(res, {
    message: "Product deleted",
    data: serializeProduct(product),
  });
});

module.exports = {
  listProducts,
  getProduct,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
