const express = require("express");
const { protect, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const {
  productParamSchema,
  reviewParamSchema,
  createReviewSchema,
  updateReviewSchema,
} = require("../validations/review.validation");
const {
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
} = require("../controllers/review.controller");

const router = express.Router();

router.use(attachUser);

router.get("/product/:id", validateRequest(productParamSchema), getProductReviews);
router.post("/product/:id", protect, validateRequest(createReviewSchema), createReview);
router.patch("/:id", protect, validateRequest(updateReviewSchema), updateReview);
router.delete("/:id", protect, validateRequest(reviewParamSchema), deleteReview);

module.exports = router;
