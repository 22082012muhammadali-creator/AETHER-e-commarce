const express = require("express");
const { protect, adminOnly, attachUser } = require("../middleware/auth.middleware");
const { validateRequest } = require("../middleware/validate.middleware");
const {
  createOrderSchema,
  orderParamSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
  orderQuerySchema,
} = require("../validations/order.validation");
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
} = require("../controllers/order.controller");

const router = express.Router();

router.use(attachUser);

router.get("/my-orders", protect, validateRequest(orderQuerySchema), getMyOrders);
router.get("/", protect, adminOnly, validateRequest(orderQuerySchema), getAllOrders);
router.post("/", protect, validateRequest(createOrderSchema), createOrder);
router.get("/:id", protect, validateRequest(orderParamSchema), getOrderById);
router.patch("/:id/status", protect, adminOnly, validateRequest(updateOrderStatusSchema), updateOrderStatus);
router.post("/:id/cancel", protect, validateRequest(cancelOrderSchema), cancelOrder);

module.exports = router;
