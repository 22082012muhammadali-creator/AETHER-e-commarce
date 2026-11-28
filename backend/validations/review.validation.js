const Joi = require("joi");

const productParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

const reviewParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

const createReviewSchema = {
  body: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().min(5).max(2000).required(),
  }),
};

const updateReviewSchema = {
  body: Joi.object({
    rating: Joi.number().integer().min(1).max(5),
    comment: Joi.string().min(5).max(2000),
  }),
};

module.exports = {
  productParamSchema,
  reviewParamSchema,
  createReviewSchema,
  updateReviewSchema,
};
