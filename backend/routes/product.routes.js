const express = require("express");
const { protect, adminOnly, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const {
  productQuerySchema,
  productParamSchema,
  createProductSchema,
  updateProductSchema,
  relatedQuerySchema,
} = require("../validations/product.validation");
const {
  listProducts,
  getProduct,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

const router = express.Router();

router.use(attachUser);

router.get("/", validateRequest(productQuerySchema), listProducts);
router.get("/:id/related", validateRequest(relatedQuerySchema), getRelatedProducts);
router.get("/:id", validateRequest(productParamSchema), getProduct);
router.post("/", protect, adminOnly, validateRequest(createProductSchema), createProduct);
router.patch("/:id", protect, adminOnly, validateRequest(updateProductSchema), updateProduct);
router.delete("/:id", protect, adminOnly, validateRequest(productParamSchema), deleteProduct);

module.exports = router;
