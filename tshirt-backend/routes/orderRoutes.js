const express = require("express");
const router  = express.Router();
const { placeOrder, getMyOrders, getOrderById, cancelOrder, updateOrderStatus } = require("../controllers/orderController");
const { protect, admin } = require("../middleware/authMiddleware");

router.use(protect);

router.post("/",                   placeOrder);
router.get ("/",                   getMyOrders);
router.get ("/:id",                getOrderById);
router.put ("/:id/cancel",         cancelOrder);
router.put ("/:id/status", admin,  updateOrderStatus);  // admin only

module.exports = router;
