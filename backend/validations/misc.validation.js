const Joi = require("joi");

const newsletterSchema = {
  body: Joi.object({
    email: Joi.string().email().required(),
  }),
};

const contactSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(80).required(),
    email: Joi.string().email().required(),
    subject: Joi.string().max(120),
    message: Joi.string().min(10).max(2000).required(),
  }),
};

module.exports = { newsletterSchema, contactSchema };
