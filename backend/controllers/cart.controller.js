const mongoose = require("mongoose");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");

const loadCart = (userId, options = {}) =>
  Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { items: [] } },
    { upsert: true, new: true, ...options }
  );

const getRefId = (value) => {
  if (!value) return null;
  if (value._id) return value._id.toString();
  return value.toString();
};

const productQuery = (identifier) => {
  const value = String(identifier || "");
  const conditions = [];

  if (mongoose.Types.ObjectId.isValid(value)) {
    conditions.push({ _id: value });
  }

  conditions.push({ sku: value.toUpperCase() });
  conditions.push({ slug: value.toLowerCase() });

  return { $or: conditions };
};

const findProduct = async (identifier, activeOnly = false) => {
  const filter = productQuery(identifier);
  if (activeOnly) {
    filter.isActive = true;
  }

  return Product.findOne(filter).populate({ path: "category", select: "name slug" });
};

const serializeCart = async (cart) => {
  await cart.populate({
    path: "items.product",
    populate: { path: "category", select: "name slug" },
  });

  const items = cart.items
    .filter((item) => item.product)
    .map((item) => {
      const product = item.product;
      const price = Number(product.price) || 0;
      const quantity = Number(item.quantity) || 0;

      return {
        id: product.id || product.sku,
        productId: getRefId(product),
        name: product.name,
        image: product.images?.[0] || product.image || "",
        category: product.category?.name || product.categoryName || "",
        price,
        previousPrice: product.oldPrice ?? null,
        stock: product.stock,
        quantity,
        lineTotal: price * quantity,
      };
    });

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal === 0 || subtotal >= 250 ? 0 : 18;
  const total = subtotal + shipping;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, subtotal, shipping, total, totalItems };
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await loadCart(req.user._id);

  return sendResponse(res, { data: await serializeCart(cart) });
});

const addToCart = asyncHandler(async (req, res) => {
  const product = await findProduct(req.body.productId, true);
  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  if (product.stock <= 0) {
    throw ApiError.conflict("Product is out of stock");
  }

  const quantity = Number(req.body.quantity) || 1;
  const cart = await loadCart(req.user._id);
  const existing = cart.items.find(
    (item) => getRefId(item.product) === getRefId(product)
  );

  if (existing) {
    if (existing.quantity >= product.stock) {
      throw ApiError.badRequest("Requested quantity exceeds available stock");
    }

    existing.quantity = Math.min(product.stock, Number(existing.quantity) + quantity);
  } else {
    if (quantity > product.stock) {
      throw ApiError.badRequest("Requested quantity exceeds available stock");
    }

    cart.items.push({ product: product._id, quantity });
  }

  await cart.save();

  return sendResponse(res, {
    message: "Item added to cart",
    data: await serializeCart(cart),
  });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const product = await findProduct(req.params.id, true);
  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  const cart = await loadCart(req.user._id);
  const index = cart.items.findIndex(
    (item) => getRefId(item.product) === getRefId(product)
  );

  if (index === -1) {
    throw ApiError.notFound("Cart item not found");
  }

  const quantity = Number(req.body.quantity);

  if (quantity <= 0) {
    cart.items.splice(index, 1);
  } else {
    if (quantity > product.stock) {
      throw ApiError.badRequest("Requested quantity exceeds available stock");
    }

    cart.items[index].quantity = quantity;
  }

  await cart.save();

  return sendResponse(res, {
    message: quantity <= 0 ? "Item removed from cart" : "Cart item updated",
    data: await serializeCart(cart),
  });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) {
    throw ApiError.notFound("Product not found");
  }

  const cart = await loadCart(req.user._id);
  cart.items = cart.items.filter((item) => getRefId(item.product) !== getRefId(product));
  await cart.save();

  return sendResponse(res, {
    message: "Item removed from cart",
    data: await serializeCart(cart),
  });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await loadCart(req.user._id);
  cart.items = [];
  await cart.save();

  return sendResponse(res, {
    message: "Cart cleared",
    data: await serializeCart(cart),
  });
});

const mergeCart = asyncHandler(async (req, res) => {
  const cart = await loadCart(req.user._id);
  const desired = new Map();

  for (const entry of req.body.items || []) {
    const product = await findProduct(entry.productId, true);
    if (!product || product.stock <= 0) {
      continue;
    }

    const key = getRefId(product);
    const previous = desired.get(key);
    const requested = Number(entry.quantity) || 0;
    const quantity = Math.min(product.stock, (previous?.quantity || 0) + requested);

    desired.set(key, { product, quantity });
  }

  for (const { product, quantity } of desired.values()) {
    const existing = cart.items.find((item) => getRefId(item.product) === getRefId(product));

    if (existing) {
      existing.quantity = Math.min(
        product.stock,
        Number(existing.quantity) + quantity
      );
    } else {
      cart.items.push({ product: product._id, quantity });
    }
  }

  await cart.save();

  return sendResponse(res, {
    message: "Cart merged",
    data: await serializeCart(cart),
  });
});

module.exports = {
  loadCart,
  serializeCart,
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
};
