const express = require("express");
const { protect, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const {
  addressParamSchema,
  createAddressSchema,
  updateAddressSchema,
} = require("../validations/address.validation");
const {
  listAddresses,
  createAddress,
  getAddress,
  updateAddress,
  deleteAddress,
} = require("../controllers/address.controller");

const router = express.Router();

router.use(attachUser, protect);

router.get("/", listAddresses);
router.post("/", validateRequest(createAddressSchema), createAddress);
router.get("/:id", validateRequest(addressParamSchema), getAddress);
router.patch("/:id", validateRequest(updateAddressSchema), updateAddress);
router.delete("/:id", validateRequest(addressParamSchema), deleteAddress);

module.exports = router;
