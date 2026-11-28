const mongoose = require("mongoose");
const Product = require("../models/product.model");
const Wishlist = require("../models/wishlist.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { serializeProduct } = require("../services/catalog.service");

const loadWishlist = (userId) =>
  Wishlist.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { products: [] } },
    { upsert: true, new: true }
  );

const resolveProduct = async (identifier, activeOnly = false) => {
  const value = String(identifier || "");
  const conditions = [];

  if (mongoose.Types.ObjectId.isValid(value)) {
    conditions.push({ _id: value });
  }

  conditions.push({ sku: value.toUpperCase() });
  conditions.push({ slug: value.toLowerCase() });

  const filter = { $or: conditions };
  if (activeOnly) {
    filter.isActive = true;
  }

  return Product.findOne(filter);
};

const getRefId = (value) => {
  if (!value) return null;
  if (value._id) return value._id.toString();
  return value.toString();
};

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await loadWishlist(req.user._id);

  await wishlist.populate({
    path: "products",
    match: { isActive: true },
    populate: { path: "category", select: "name slug" },
  });

  const products = wishlist.products.filter(Boolean).map(serializeProduct);

  return sendResponse(res, {
    data: { products, count: products.length },
  });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const product = await resolveProduct(req.params.id, true);
  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  const wishlist = await loadWishlist(req.user._id);
  wishlist.products.addToSet(product._id);
  await wishlist.save();

  return sendResponse(res, {
    message: "Product added to wishlist",
    data: wishlist,
  });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const product = await resolveProduct(req.params.id);
  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  const wishlist = await loadWishlist(req.user._id);
  wishlist.products = wishlist.products.filter(
    (entry) => getRefId(entry) !== getRefId(product)
  );
  await wishlist.save();

  return sendResponse(res, {
    message: "Product removed from wishlist",
    data: wishlist,
  });
});

const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await loadWishlist(req.user._id);
  wishlist.products = [];
  await wishlist.save();

  return sendResponse(res, {
    message: "Wishlist cleared",
    data: wishlist,
  });
});

module.exports = {
  loadWishlist,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
};
