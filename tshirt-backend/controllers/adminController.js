const asyncHandler = require("express-async-handler");
const User    = require("../models/User");
const Order   = require("../models/Order");
const Product = require("../models/Product");
const Design  = require("../models/Design");

// ── GET /api/admin/dashboard ──────────────────────────────────────────────
const getDashboard = asyncHandler(async (req, res) => {
  const now        = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const weekStart  = new Date(now - 7 * 24 * 60 * 60 * 1000);

  const [
    totalOrders, totalUsers, totalProducts, totalDesigns,
    monthOrders, weekOrders,
    revenueData,  monthRevData,
    pendingOrders, statusBreakdown,
    topProducts,
  ] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Product.countDocuments({ isActive: true }),
    Design.countDocuments(),

    Order.countDocuments({ createdAt: { $gte: monthStart } }),
    Order.countDocuments({ createdAt: { $gte: weekStart  } }),

    Order.aggregate([{ $group: { _id: null, total: { $sum: "$totalPrice" } } }]),
    Order.aggregate([
      { $match: { createdAt: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),

    Order.countDocuments({ status: "pending" }),

    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    Order.aggregate([
      { $unwind: "$orderItems" },
      { $group: { _id: "$orderItems.product", name: { $first: "$orderItems.name" }, totalSold: { $sum: "$orderItems.quantity" }, revenue: { $sum: "$orderItems.totalPrice" } } },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
    ]),
  ]);

  // Revenue trend — last 7 days
  const revenueTrend = await Order.aggregate([
    { $match: { createdAt: { $gte: weekStart }, status: { $ne: "cancelled" } } },
    { $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        revenue: { $sum: "$totalPrice" },
        orders:  { $sum: 1 },
    }},
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    data: {
      totals: {
        orders:    totalOrders,
        users:     totalUsers,
        products:  totalProducts,
        designs:   totalDesigns,
        revenue:   revenueData[0]?.total || 0,
      },
      thisMonth: {
        orders:  monthOrders,
        revenue: monthRevData[0]?.total || 0,
      },
      thisWeek: { orders: weekOrders },
      pendingOrders,
      statusBreakdown: statusBreakdown.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      topProducts,
      revenueTrend,
    },
  });
});

// ── GET /api/admin/orders ─────────────────────────────────────────────────
const getAllOrders = asyncHandler(async (req, res) => {
  const page   = parseInt(req.query.page)  || 1;
  const limit  = parseInt(req.query.limit) || 20;
  const query  = {};
  if (req.query.status) query.status = req.query.status;
  if (req.query.user)   query.user   = req.query.user;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email"),
    Order.countDocuments(query),
  ]);

  res.json({ success: true, count: orders.length, total, pages: Math.ceil(total / limit), data: orders });
});

// ── GET /api/admin/users ──────────────────────────────────────────────────
const getAllUsers = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const query = {};
  if (req.query.role)     query.role     = req.query.role;
  if (req.query.isActive) query.isActive = req.query.isActive === "true";

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(query),
  ]);
  res.json({ success: true, count: users.length, total, data: users });
});

// ── PUT /api/admin/users/:id ──────────────────────────────────────────────
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error("User not found"); }

  if (req.body.role     !== undefined) user.role     = req.body.role;
  if (req.body.isActive !== undefined) user.isActive = req.body.isActive;
  if (req.body.name)                   user.name     = req.body.name;

  await user.save();
  res.json({ success: true, message: "User updated", data: user });
});

// ── DELETE /api/admin/users/:id ───────────────────────────────────────────
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error("User not found"); }
  if (user._id.toString() === req.user._id.toString()) {
    res.status(400); throw new Error("Cannot delete your own admin account");
  }
  await user.deleteOne();
  res.json({ success: true, message: "User deleted" });
});

module.exports = { getDashboard, getAllOrders, getAllUsers, updateUser, deleteUser };
