const mongoose = require("mongoose");
const Product = require("../models/product.model");
const Review = require("../models/review.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { getPagination, getPaginationMeta } = require("../utils/query");

const resolveProduct = async (identifier) => {
  const value = String(identifier || "");
  const conditions = [];

  if (mongoose.Types.ObjectId.isValid(value)) {
    conditions.push({ _id: value });
  }

  conditions.push({ sku: value.toUpperCase() });
  conditions.push({ slug: value.toLowerCase() });

  const product = await Product.findOne({ $or: conditions });
  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  return product;
};

const syncProductRating = async (productId) => {
  const [summary] = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    {
      $group: {
        _id: "$product",
        average: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  await Product.findByIdAndUpdate(productId, {
    rating: summary?.average ? Math.round(summary.average * 10) / 10 : 0,
    reviewsCount: summary?.count || 0,
  });
};

const ensureReviewOwner = (review, user) => {
  if (review.user.toString() !== user._id.toString() && user.role !== "admin") {
    throw ApiError.forbidden("You do not own this review");
  }
};

const getProductReviews = asyncHandler(async (req, res) => {
  const product = await resolveProduct(req.params.id);
  const { page, limit, skip } = getPagination(req.query);
  const filter = { product: product._id, isApproved: true };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("user", "firstName lastName avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(filter),
  ]);

  return sendResponse(res, {
    data: reviews,
    meta: getPaginationMeta(page, limit, total),
  });
});

const createReview = asyncHandler(async (req, res) => {
  const product = await resolveProduct(req.params.id);

  const existing = await Review.findOne({ user: req.user._id, product: product._id });
  if (existing) {
    throw ApiError.conflict("You have already reviewed this product");
  }

  const review = await Review.create({
    ...req.body,
    user: req.user._id,
    product: product._id,
  });

  await syncProductRating(product._id);

  return sendResponse(res, {
    status: 201,
    message: "Review created",
    data: review,
  });
});

const updateReview = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Review not found");
  }

  const review = await Review.findById(req.params.id);
  if (!review) {
    throw ApiError.notFound("Review not found");
  }

  ensureReviewOwner(review, req.user);

  Object.assign(review, req.body);
  await review.save();
  await syncProductRating(review.product);

  return sendResponse(res, {
    message: "Review updated",
    data: review,
  });
});

const deleteReview = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Review not found");
  }

  const review = await Review.findById(req.params.id);
  if (!review) {
    throw ApiError.notFound("Review not found");
  }

  ensureReviewOwner(review, req.user);

  const productId = review.product;
  await review.deleteOne();
  await syncProductRating(productId);

  return sendResponse(res, {
    message: "Review deleted",
    data: review,
  });
});

module.exports = {
  resolveProduct,
  syncProductRating,
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
};
