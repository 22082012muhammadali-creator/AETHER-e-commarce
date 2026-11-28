const Joi = require("joi");

const orderStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const createOrderSchema = {
  body: Joi.object({
    address: Joi.object({
      fullName: Joi.string().required(),
      phone: Joi.string().required(),
      country: Joi.string(),
      city: Joi.string().required(),
      street: Joi.string().required(),
      apartment: Joi.string().allow(""),
      postalCode: Joi.string().allow(""),
    }).required(),
    note: Joi.string().max(500),
  }),
};

const orderParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

const updateOrderStatusSchema = {
  body: Joi.object({
    status: Joi.string()
      .valid("confirmed", "processing", "shipped", "delivered")
      .required(),
  }),
};

const cancelOrderSchema = {
  body: Joi.object({
    reason: Joi.string().max(300),
  }),
};

const orderQuerySchema = {
  query: Joi.object({
    status: Joi.string().valid(...orderStatuses),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1),
  }),
};

module.exports = {
  createOrderSchema,
  orderParamSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
  orderQuerySchema,
};
