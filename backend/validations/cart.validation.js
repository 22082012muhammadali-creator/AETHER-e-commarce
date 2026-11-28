const Joi = require("joi");

const cartItemParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

const addCartItemSchema = {
  body: Joi.object({
    productId: Joi.string().required(),
    quantity: Joi.number().integer().min(1).max(99).default(1),
  }),
};

const updateCartItemSchema = {
  body: Joi.object({
    quantity: Joi.number().integer().min(0).max(99).required(),
  }),
};

const mergeCartSchema = {
  body: Joi.object({
    items: Joi.array()
      .items(
        Joi.object({
          productId: Joi.string().required(),
          quantity: Joi.number().integer().min(1).max(99),
        })
      )
      .min(1)
      .required(),
  }),
};

module.exports = {
  cartItemParamSchema,
  addCartItemSchema,
  updateCartItemSchema,
  mergeCartSchema,
};
