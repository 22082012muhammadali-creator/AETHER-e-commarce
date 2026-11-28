const Joi = require("joi");

const queryBoolean = () => Joi.boolean().truthy("true").falsy("false");

const productQuerySchema = {
  query: Joi.object({
    search: Joi.string(),
    q: Joi.string(),
    category: Joi.string(),
    brand: Joi.string(),
    minPrice: Joi.number().min(0),
    maxPrice: Joi.number().min(0),
    sort: Joi.string(),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1),
    featured: queryBoolean(),
    trending: queryBoolean(),
    latest: queryBoolean(),
    new: queryBoolean(),
    discounted: queryBoolean(),
    inStock: queryBoolean(),
    ids: Joi.string(),
  }),
};

const productParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

const createProductSchema = {
  body: Joi.object({
    name: Joi.string().required(),
    sku: Joi.string(),
    description: Joi.string(),
    price: Joi.number().min(0).required(),
    oldPrice: Joi.number().min(0).allow(null),
    category: Joi.string().required(),
    categoryName: Joi.string(),
    brand: Joi.string(),
    images: Joi.array().items(Joi.string()).min(1).required(),
    stock: Joi.number().integer().min(0),
    isFeatured: Joi.boolean(),
    isTrending: Joi.boolean(),
    isNew: Joi.boolean(),
    isActive: Joi.boolean(),
    specs: Joi.object(),
  }),
};

const updateProductSchema = {
  body: Joi.object({
    name: Joi.string(),
    sku: Joi.string(),
    description: Joi.string(),
    price: Joi.number().min(0),
    oldPrice: Joi.number().min(0).allow(null),
    category: Joi.string(),
    categoryName: Joi.string(),
    brand: Joi.string(),
    images: Joi.array().items(Joi.string()).min(1),
    stock: Joi.number().integer().min(0),
    isFeatured: Joi.boolean(),
    isTrending: Joi.boolean(),
    isNew: Joi.boolean(),
    isActive: Joi.boolean(),
    specs: Joi.object(),
  }),
};

const relatedQuerySchema = {
  query: Joi.object({
    limit: Joi.number().integer().min(1).max(20),
  }),
};

module.exports = {
  productQuerySchema,
  productParamSchema,
  createProductSchema,
  updateProductSchema,
  relatedQuerySchema,
};
