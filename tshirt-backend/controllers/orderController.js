const asyncHandler = require("express-async-handler");
const Order   = require("../models/Order");
const Cart    = require("../models/Cart");
const Product = require("../models/Product");

const SHIPPING_CHARGE = 49;
const TAX_RATE        = 0.18; // 18% GST

// ── POST /api/orders  — Place order ──────────────────────────────────────
const placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod = "cod", notes = "" } = req.body;

  if (!shippingAddress) {
    res.status(400); throw new Error("Shipping address is required");
  }

  const cart = await Cart.findOne({ user: req.user._id })
    .populate("items.product")
    .populate("items.design");

  if (!cart || cart.items.length === 0) {
    res.status(400); throw new Error("Your cart is empty");
  }

  // Build order items + check stock
  const orderItems = [];
  for (const item of cart.items) {
    if (!item.product.isActive) {
      res.status(400); throw new Error(`${item.product.name} is no longer available`);
    }
    if (item.product.stock < item.quantity) {
      res.status(400); throw new Error(`Only ${item.product.stock} units of ${item.product.name} left`);
    }
    orderItems.push({
      product:    item.product._id,
      design:     item.design?._id || null,
      name:       item.product.name,
      quantity:   item.quantity,
      size:       item.size,
      shirtColor: item.shirtColor,
      unitPrice:  item.unitPrice,
      totalPrice: item.totalPrice,
      imageUrl:   item.product.images?.[0]?.url || "",
    });
    // Decrement stock
    await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
  }

  const itemsPrice    = +cart.totalAmount.toFixed(2);
  const shippingPrice = itemsPrice >= 999 ? 0 : SHIPPING_CHARGE; // free shipping over ₹999
  const taxPrice      = +(itemsPrice * TAX_RATE).toFixed(2);
  const totalPrice    = +(itemsPrice + shippingPrice + taxPrice).toFixed(2);

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    notes,
    statusHistory: [{ status: "pending", message: "Order placed successfully" }],
    estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 days
  });

  // Clear cart
  cart.items = [];
  await cart.save();

  res.status(201).json({
    success: true,
    message: "Order placed successfully! 🎉",
    data: order,
  });
});

// ── GET /api/orders  — My orders ─────────────────────────────────────────
const getMyOrders = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 10;
  const query = { user: req.user._id };
  if (req.query.status) query.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("orderItems.product", "name images"),
    Order.countDocuments(query),
  ]);

  res.json({ success: true, count: orders.length, total, data: orders });
});

// ── GET /api/orders/:id ───────────────────────────────────────────────────
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("user", "name email")
    .populate("orderItems.product", "name images basePrice")
    .populate("orderItems.design",  "name shirtColor finalPrice");

  if (!order) { res.status(404); throw new Error("Order not found"); }

  // Allow owner or admin
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403); throw new Error("Not authorised");
  }

  res.json({ success: true, data: order });
});

// ── PUT /api/orders/:id/cancel  — Cancel order ───────────────────────────
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error("Order not found"); }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error("Not authorised");
  }
  if (["shipped", "delivered"].includes(order.status)) {
    res.status(400); throw new Error(`Cannot cancel an order that is already ${order.status}`);
  }

  order.status = "cancelled";
  // Restore stock
  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }
  await order.save();
  res.json({ success: true, message: "Order cancelled", data: order });
});

// ── PUT /api/orders/:id/status  (admin) ──────────────────────────────────
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, message, trackingNumber } = req.body;
  const validStatuses = ["pending","confirmed","processing","printing","shipped","delivered","cancelled"];
  if (!validStatuses.includes(status)) {
    res.status(400); throw new Error("Invalid status value");
  }

  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error("Order not found"); }

  order.status = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (status === "shipped" && trackingNumber) {
    order.statusHistory.push({ status, message: message || `Tracking: ${trackingNumber}` });
  }

  await order.save();
  res.json({ success: true, message: `Order status updated to '${status}'`, data: order });
});

module.exports = { placeOrder, getMyOrders, getOrderById, cancelOrder, updateOrderStatus };
