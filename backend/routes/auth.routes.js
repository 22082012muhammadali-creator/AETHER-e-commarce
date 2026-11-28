const express = require("express");
const { protect, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const { signupSchema, signinSchema } = require("../validations/auth.validation");
const { signup, signin, logout, me } = require("../controllers/auth.controller");

const router = express.Router();

router.post("/signup", validateRequest(signupSchema), signup);
router.post("/signin", validateRequest(signinSchema), signin);
router.post("/logout", logout);
router.get("/me", attachUser, protect, me);

module.exports = router;
