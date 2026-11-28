const express = require("express");
const { validateRequest } = require("../middleware/validate.middleware");
const { newsletterSchema, contactSchema } = require("../validations/misc.validation");
const { subscribeNewsletter, submitContact } = require("../controllers/misc.controller");

const router = express.Router();

router.post("/newsletter/subscribe", validateRequest(newsletterSchema), subscribeNewsletter);
router.post("/contact", validateRequest(contactSchema), submitContact);

module.exports = router;
