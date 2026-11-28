const express = require("express");
const { protect, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const {
  cartItemParamSchema,
  addCartItemSchema,
  updateCartItemSchema,
  mergeCartSchema,
} = require("../validations/cart.validation");
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
} = require("../controllers/cart.controller");

const router = express.Router();

router.use(attachUser, protect);

router.get("/", getCart);
router.post("/merge", validateRequest(mergeCartSchema), mergeCart);
router.post("/", validateRequest(addCartItemSchema), addToCart);
router.patch("/:id", validateRequest(updateCartItemSchema), updateCartItem);
router.delete("/", clearCart);
router.delete("/:id", validateRequest(cartItemParamSchema), removeCartItem);

module.exports = router;
