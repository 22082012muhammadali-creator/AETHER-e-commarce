const Joi = require("joi");

const avatarSchema = Joi.string().allow("").uri({ allowRelative: true });

const preferencesSchema = Joi.object({
  newsletter: Joi.boolean(),
  orderAlerts: Joi.boolean(),
  currency: Joi.string(),
});

const updateProfileSchema = {
  body: Joi.object({
    firstName: Joi.string().min(2).max(50),
    lastName: Joi.string().min(2).max(50),
    email: Joi.string().email(),
    phone: Joi.string().allow(""),
    avatar: avatarSchema,
    preferences: preferencesSchema,
  }),
};

const updateUserSchema = {
  body: Joi.object({
    firstName: Joi.string(),
    lastName: Joi.string(),
    email: Joi.string().email(),
    phone: Joi.string().allow(""),
    avatar: avatarSchema,
    role: Joi.string().valid("user", "admin"),
    isActive: Joi.boolean(),
    preferences: preferencesSchema,
    tier: Joi.string(),
  }),
};

const objectIdParamSchema = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

module.exports = {
  updateProfileSchema,
  updateUserSchema,
  objectIdParamSchema,
};
