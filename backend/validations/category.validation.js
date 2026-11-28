const Joi = require("joi");

const queryBoolean = () => Joi.boolean().truthy("true").falsy("false");

const categoryQuerySchema = {
  query: Joi.object({
    search: Joi.string(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1),
    active: queryBoolean(),
  }),
};

const categoryParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

const createCategorySchema = {
  body: Joi.object({
    name: Joi.string().required(),
    description: Joi.string(),
    image: Joi.string(),
    isActive: Joi.boolean(),
  }),
};

const updateCategorySchema = {
  body: Joi.object({
    name: Joi.string(),
    description: Joi.string(),
    image: Joi.string(),
    isActive: Joi.boolean(),
  }),
};

module.exports = {
  categoryQuerySchema,
  categoryParamSchema,
  createCategorySchema,
  updateCategorySchema,
};
