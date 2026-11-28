const mongoose = require("mongoose");
const Category = require("../models/category.model");
const Product = require("../models/product.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { getPagination, getPaginationMeta } = require("../utils/query");
const { serializeCategory } = require("../services/catalog.service");

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const findCategory = async (identifier) => {
  const value = String(identifier || "");
  const conditions = [];

  if (mongoose.Types.ObjectId.isValid(value)) {
    conditions.push({ _id: value });
  }

  conditions.push({ slug: value.toLowerCase() });

  const category = await Category.findOne({ $or: conditions });
  if (!category) {
    throw ApiError.notFound("Category not found");
  }

  return category;
};

const listCategories = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isActive: req.query.active === false ? false : true };
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  if (search) {
    const pattern = escapeRegExp(search);
    filter.$or = ["name", "description"].map((field) => ({
      [field]: { $regex: pattern, $options: "i" },
    }));
  }

  const [categories, total] = await Promise.all([
    Category.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Category.countDocuments(filter),
  ]);

  const data = await Promise.all(
    categories.map(async (category) =>
      serializeCategory(category, await Product.countDocuments({ category: category._id }))
    )
  );

  return sendResponse(res, {
    data,
    meta: getPaginationMeta(page, limit, total),
  });
});

const getCategory = asyncHandler(async (req, res) => {
  const category = await findCategory(req.params.slug || req.params.id);
  const count = await Product.countDocuments({ category: category._id });

  return sendResponse(res, { data: serializeCategory(category, count) });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);

  return sendResponse(res, {
    status: 201,
    message: "Category created",
    data: serializeCategory(category, 0),
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Category not found");
  }

  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    throw ApiError.notFound("Category not found");
  }

  const count = await Product.countDocuments({ category: category._id });

  return sendResponse(res, {
    message: "Category updated",
    data: serializeCategory(category, count),
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Category not found");
  }

  const productCount = await Product.countDocuments({ category: req.params.id });
  if (productCount > 0) {
    throw ApiError.conflict("Cannot delete a category that has products");
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    throw ApiError.notFound("Category not found");
  }

  return sendResponse(res, {
    message: "Category deleted",
    data: serializeCategory(category, 0),
  });
});

module.exports = {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
