const ApiError = require("../utils/apiError");

const validateRequest = (schema = {}) => (req, res, next) => {
  for (const location of ["params", "query", "body"]) {
    const validator = schema[location];
    if (!validator) continue;

    const result = validator.validate(req[location], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (result.error) {
      return next(
        ApiError.badRequest(
          "Validation failed",
          result.error.details.map((detail) => ({
            field: detail.path.join(".") || location,
            message: detail.message,
          }))
        )
      );
    }

    if (location === "query") {
      req.validatedQuery = result.value;
      Object.defineProperty(req, "query", {
        value: result.value,
        writable: true,
        configurable: true,
      });
    } else {
      req[location] = result.value;
    }
  }
  next();
};

const validate = (schema) => validateRequest({ body: schema });

module.exports = { validateRequest, validate };
