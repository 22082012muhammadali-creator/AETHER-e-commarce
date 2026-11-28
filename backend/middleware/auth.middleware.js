const ApiError = require("../utils/apiError");
const asyncHandler = require("../utils/asyncHandler");
const { extractToken, verifyToken } = require("../services/token.service");

const attachUser = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (error) {
    return next();
  }
  const User = require("../models/user.model");
  const user = await User.findById(decoded.id).select("-password");
  if (!user || !user.isActive) return next();

  req.user = user;
  req.tokenPayload = decoded;
  next();
});

const protect = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw ApiError.unauthorized("Please sign in to continue");
  }
  next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized("Please sign in to continue"));
  }
  if (!roles.includes(req.user.role)) {
    return next(ApiError.forbidden());
  }
  next();
};

module.exports = {
  attachUser,
  protect,
  authorize,
  adminOnly: authorize("admin"),
};
