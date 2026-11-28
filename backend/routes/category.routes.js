const express = require("express");
const { protect, adminOnly, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const {
  categoryQuerySchema,
  categoryParamSchema,
  createCategorySchema,
  updateCategorySchema,
} = require("../validations/category.validation");
const {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/category.controller");

const router = express.Router();

router.use(attachUser);

router.get("/", validateRequest(categoryQuerySchema), listCategories);
router.get(
  "/:slug",
  (req, _res, next) => {
    req.params.id = req.params.slug;
    next();
  },
  validateRequest(categoryParamSchema),
  getCategory
);
router.post("/", protect, adminOnly, validateRequest(createCategorySchema), createCategory);
router.patch("/:id", protect, adminOnly, validateRequest(updateCategorySchema), updateCategory);
router.delete("/:id", protect, adminOnly, validateRequest(categoryParamSchema), deleteCategory);

module.exports = router;
