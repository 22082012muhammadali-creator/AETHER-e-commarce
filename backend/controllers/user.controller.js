const User = require("../models/user.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { getPagination, getPaginationMeta } = require("../utils/query");

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const pick = (source, keys) =>
  keys.reduce((result, key) => {
    if (source[key] !== undefined) result[key] = source[key];
    return result;
  }, {});

const mergePreferences = (current, incoming) => {
  const base =
    current && typeof current.toObject === "function" ? current.toObject() : current || {};
  return { ...base, ...incoming };
};

const profileFields = ["firstName", "lastName", "email", "phone", "avatar", "preferences"];
const adminFields = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "avatar",
  "role",
  "isActive",
  "preferences",
  "tier",
];

const getProfile = asyncHandler(async (req, res) => {
  return sendResponse(res, { data: req.user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  const updates = pick(req.body, profileFields);

  if (updates.email !== undefined) {
    const email = updates.email.toLowerCase();
    if (email !== user.email.toLowerCase()) {
      const duplicate = await User.exists({ email, _id: { $ne: user._id } });
      if (duplicate) {
        throw ApiError.conflict("Email is already in use");
      }
    }
    updates.email = email;
  }

  if (updates.preferences) {
    updates.preferences = mergePreferences(user.preferences, updates.preferences);
  }

  Object.assign(user, updates);
  await user.save();

  return sendResponse(res, { message: "Profile updated", data: user });
});

const listUsers = asyncHandler(async (req, res) => {
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const { page, limit, skip } = getPagination({
    ...req.query,
    limit: Number.isFinite(requestedLimit) && requestedLimit > 0 ? requestedLimit : 20,
  });

  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const pattern = search ? escapeRegExp(search) : "";
  const filter = search
    ? {
        $or: ["firstName", "lastName", "email"].map((field) => ({
          [field]: { $regex: pattern, $options: "i" },
        })),
      }
    : {};

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return sendResponse(res, {
    data: users,
    meta: getPaginationMeta(page, limit, total),
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) {
    throw ApiError.notFound("User not found");
  }
  return sendResponse(res, { data: user });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const updates = pick(req.body, adminFields);

  if (updates.email !== undefined) {
    const email = updates.email.toLowerCase();
    if (email !== user.email.toLowerCase()) {
      const duplicate = await User.exists({ email, _id: { $ne: user._id } });
      if (duplicate) {
        throw ApiError.conflict("Email is already in use");
      }
    }
    updates.email = email;
  }

  if (updates.preferences) {
    updates.preferences = mergePreferences(user.preferences, updates.preferences);
  }

  Object.assign(user, updates);
  await user.save();

  return sendResponse(res, { message: "User updated", data: user });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  user.isActive = false;
  await user.save();

  return sendResponse(res, { message: "User deactivated", data: user });
});

module.exports = {
  getProfile,
  updateProfile,
  listUsers,
  getUserById,
  updateUser,
  deleteUser,
};
