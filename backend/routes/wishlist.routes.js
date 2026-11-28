const express = require("express");
const { protect, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const { productParamSchema } = require("../validations/wishlist.validation");
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} = require("../controllers/wishlist.controller");

const router = express.Router();

router.use(attachUser, protect);

router.get("/", getWishlist);
router.post("/:id", validateRequest(productParamSchema), addToWishlist);
router.delete("/", clearWishlist);
router.delete("/:id", validateRequest(productParamSchema), removeFromWishlist);

module.exports = router;
