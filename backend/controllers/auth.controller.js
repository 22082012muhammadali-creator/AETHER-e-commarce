const User = require("../models/user.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const {
  signToken,
  setAuthCookie,
  clearAuthCookie,
} = require("../services/token.service");

const signup = asyncHandler(async (req, res) => {
  const { firstName, lastName, password } = req.body;
  const email = req.body.email.trim().toLowerCase();

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict("Email is already registered");
  }

  const user = await User.create({ firstName, lastName, email, password, phone: req.body.phone });
  const token = signToken(user);
  setAuthCookie(res, token);

  return sendResponse(res, {
    status: 201,
    message: "Account created",
    data: { user, token },
  });
});

const signin = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(req.body.password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (!user.isActive) {
    throw ApiError.forbidden("This account is inactive");
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  return sendResponse(res, {
    message: "Signed in",
    data: { user, token },
  });
});

const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  return sendResponse(res, { message: "Signed out" });
});

const me = asyncHandler(async (req, res) => {
  return sendResponse(res, { data: req.user });
});

module.exports = { signup, signin, logout, me };
