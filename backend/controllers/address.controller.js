const Address = require("../models/address.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");

const editableFields = [
  "label",
  "fullName",
  "phone",
  "country",
  "city",
  "street",
  "apartment",
  "postalCode",
  "isDefault",
];

const pick = (source, keys) =>
  keys.reduce((result, key) => {
    if (source[key] !== undefined) result[key] = source[key];
    return result;
  }, {});

const getOwnedAddress = async (id, userId) => {
  const address = await Address.findOne({ _id: id, user: userId });
  if (!address) {
    throw ApiError.notFound("Address not found");
  }
  return address;
};

const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({
    isDefault: -1,
    createdAt: -1,
  });

  return sendResponse(res, { data: addresses });
});

const createAddress = asyncHandler(async (req, res) => {
  const address = await Address.create({ ...req.body, user: req.user._id });

  return sendResponse(res, {
    status: 201,
    message: "Address created",
    data: address,
  });
});

const getAddress = asyncHandler(async (req, res) => {
  const address = await getOwnedAddress(req.params.id, req.user._id);
  return sendResponse(res, { data: address });
});

const updateAddress = asyncHandler(async (req, res) => {
  const address = await getOwnedAddress(req.params.id, req.user._id);
  Object.assign(address, pick(req.body, editableFields));
  await address.save();

  return sendResponse(res, { message: "Address updated", data: address });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!address) {
    throw ApiError.notFound("Address not found");
  }

  return sendResponse(res, { message: "Address deleted", data: address });
});

module.exports = {
  listAddresses,
  createAddress,
  getAddress,
  updateAddress,
  deleteAddress,
};
