const mongoose = require("mongoose");
const ApiError = require("../utils/apiError");

const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.originalUrl}`));
};

const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let details = error.details;

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    statusCode = 400;
    message = "Malformed JSON body";
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${error.path}`;
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0] || "field";
    message = `${field} is already in use`;
    details = [{ field, message }];
  } else if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired session";
  }

  if (statusCode >= 500 && !error.isOperational) {
    message = "Internal server error";
  }

  const response = {
    success: false,
    message,
  };
  if (details) response.details = details;
  if (process.env.NODE_ENV === "development" && statusCode >= 500) {
    response.stack = error.stack;
  }

  res.status(statusCode).json(response);
  void next;
};

module.exports = { notFoundHandler, errorHandler };
