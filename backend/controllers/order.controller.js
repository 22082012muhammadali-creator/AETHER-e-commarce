const mongoose = require("mongoose");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const Order = require("../models/order.model");
const sendResponse = require("../utils/sendResponse");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { getPagination, getPaginationMeta } = require("../utils/query");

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

const serializeOrder = (order) => ({
  id: order._id?.toString(),
  orderNumber: order.orderNumber,
  items: (order.items || []).map((item) => ({
    productId: getRefId(item.product),
    name: item.name,
    sku: item.sku,
    image: item.image,
    price: item.price,
    quantity: item.quantity,
    lineTotal: item.lineTotal,
  })),
  address: order.address,
  subtotal: order.subtotal,
  shipping: order.shipping,
  discount: order.discount,
  totalPrice: order.totalPrice,
  status: order.status,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  note: order.note || "",
  cancelReason: order.cancelReason || "",
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

const generateOrderNumber = () => {
  const now = new Date();
  const stamp = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    String(now.getUTCDate()).padStart(2, "0"),
  ].join("");
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let suffix = "";

  for (let index = 0; index < 6; index += 1) {
    suffix += characters[Math.floor(Math.random() * characters.length)];
  }

  return `AET-${stamp}-${suffix}`;
};

const isTransactionUnsupported = (error) =>
  error?.code === 20 || /transaction|replica set|mongos/i.test(error?.message || "");

const buildOrder = async (userId, body, session) => {
  const options = session ? { session } : {};
  const cart = await loadCart(userId, options);

  if (!cart.items.length) {
    throw ApiError.badRequest("Cart is empty");
  }

  const snapshots = [];
  let subtotal = 0;

  for (const item of cart.items) {
    let query = Product.findOne({ _id: item.product, isActive: true }).select(
      "name sku images price stock"
    );
    if (session) {
      query = query.session(session);
    }

    const product = await query;
    if (!product) {
      throw ApiError.conflict("One or more products are no longer available");
    }

    const quantity = Number(item.quantity) || 0;
    if (quantity <= 0 || product.stock < quantity) {
      throw ApiError.conflict(`Insufficient stock for ${product.name}`);
    }

    const price = Number(product.price) || 0;
    const lineTotal = price * quantity;
    subtotal += lineTotal;

    snapshots.push({
      product: product._id,
      name: product.name,
      sku: product.sku,
      image: product.images?.[0] || "",
      price,
      quantity,
      lineTotal,
    });
  }

  for (const snapshot of snapshots) {
    const result = await Product.updateOne(
      { _id: snapshot.product, stock: { $gte: snapshot.quantity } },
      { $inc: { stock: -snapshot.quantity, sold: snapshot.quantity } },
      options
    );

    if (!result.acknowledged || result.modifiedCount === 0) {
      throw ApiError.conflict("Product stock changed, please try again");
    }
  }

  const shipping = subtotal >= 250 ? 0 : 18;
  const totalPrice = subtotal + shipping;
  const created = await Order.create(
    [
      {
        user: userId,
        orderNumber: generateOrderNumber(),
        items: snapshots,
        address: body.address,
        subtotal,
        shipping,
        discount: 0,
        totalPrice,
        status: "pending",
        paymentMethod: "cod",
        paymentStatus: "pending",
        note: body.note || "",
      },
    ],
    options
  );

  await Cart.updateOne({ user: userId }, { $set: { items: [] } }, options);

  return created[0];
};

const createOrder = asyncHandler(async (req, res) => {
  let order;

  if (typeof mongoose.startSession !== "function") {
    order = await buildOrder(req.user._id, req.body, null);
  } else {
    const session = await mongoose.startSession();

    try {
      session.startTransaction();
      order = await buildOrder(req.user._id, req.body, session);
      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction().catch(() => {});

      if (!isTransactionUnsupported(error)) {
        throw error;
      }

      order = await buildOrder(req.user._id, req.body, null);
    } finally {
      await session.endSession();
    }
  }

  return sendResponse(res, {
    status: 201,
    message: "Order placed",
    data: serializeOrder(order),
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user._id };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return sendResponse(res, {
    data: orders.map(serializeOrder),
    meta: getPaginationMeta(page, limit, total),
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Order not found");
  }

  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") {
    filter.user = req.user._id;
  }

  const order = await Order.findOne(filter);
  if (!order) {
    throw ApiError.notFound("Order not found");
  }

  return sendResponse(res, { data: serializeOrder(order) });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return sendResponse(res, {
    data: orders.map(serializeOrder),
    meta: getPaginationMeta(page, limit, total),
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const allowed = ["confirmed", "processing", "shipped", "delivered"];

  if (!allowed.includes(req.body.status)) {
    throw ApiError.badRequest("Invalid order status");
  }

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Order not found");
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw ApiError.notFound("Order not found");
  }

  if (["cancelled", "delivered"].includes(order.status)) {
    throw ApiError.conflict("Order status cannot be changed");
  }

  order.status = req.body.status;
  await order.save();

  return sendResponse(res, {
    message: "Order status updated",
    data: serializeOrder(order),
  });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const cancellable = ["pending", "confirmed", "processing"];

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound("Order not found");
  }

  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    throw ApiError.notFound("Order not found");
  }

  if (!cancellable.includes(order.status)) {
    throw ApiError.conflict("Order cannot be cancelled");
  }

  const cancelled = await Order.findOneAndUpdate(
    { _id: order._id, status: { $in: cancellable } },
    {
      $set: {
        status: "cancelled",
        cancelReason: req.body.reason || "",
        cancelledAt: new Date(),
      },
    },
    { new: true }
  );

  if (!cancelled) {
    throw ApiError.conflict("Order cannot be cancelled");
  }

  for (const item of cancelled.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity, sold: -item.quantity } }
    );
  }

  cancelled.note = order.note || "";

  return sendResponse(res, {
    message: "Order cancelled",
    data: serializeOrder(cancelled),
  });
});

module.exports = {
  serializeOrder,
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
};
