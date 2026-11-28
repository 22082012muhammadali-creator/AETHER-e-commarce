const Joi = require("joi");

const addressParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

const createAddressSchema = {
  body: Joi.object({
    label: Joi.string().max(40).default("Home"),
    fullName: Joi.string().required(),
    phone: Joi.string().required(),
    country: Joi.string().default("Uzbekistan"),
    city: Joi.string().required(),
    street: Joi.string().required(),
    apartment: Joi.string().allow(""),
    postalCode: Joi.string().allow(""),
    isDefault: Joi.boolean(),
  }),
};

const updateAddressSchema = {
  body: Joi.object({
    label: Joi.string().max(40),
    fullName: Joi.string(),
    phone: Joi.string(),
    country: Joi.string(),
    city: Joi.string(),
    street: Joi.string(),
    apartment: Joi.string().allow(""),
    postalCode: Joi.string().allow(""),
    isDefault: Joi.boolean(),
  }),
};

module.exports = {
  addressParamSchema,
  createAddressSchema,
  updateAddressSchema,
};
