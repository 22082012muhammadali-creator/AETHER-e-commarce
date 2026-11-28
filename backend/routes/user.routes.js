const express = require("express");
const { protect, adminOnly, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const {
  updateProfileSchema,
  updateUserSchema,
  objectIdParamSchema,
} = require("../validations/user.validation");
const {
  getProfile,
  updateProfile,
  listUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");

const router = express.Router();

router.use(attachUser, protect);

router.get("/profile", getProfile);
router.patch("/profile", validateRequest(updateProfileSchema), updateProfile);
router.get("/", adminOnly, listUsers);
router.get("/:id", adminOnly, validateRequest(objectIdParamSchema), getUserById);
router.patch("/:id", adminOnly, validateRequest(updateUserSchema), updateUser);
router.delete("/:id", adminOnly, validateRequest(objectIdParamSchema), deleteUser);

module.exports = router;
