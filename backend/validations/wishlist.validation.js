const Joi = require("joi");

const productParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

module.exports = { productParamSchema };
