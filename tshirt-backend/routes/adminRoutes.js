const express = require("express");
const router  = express.Router();
const { getDashboard, getAllOrders, getAllUsers, updateUser, deleteUser } = require("../controllers/adminController");
const { protect, admin } = require("../middleware/authMiddleware");

// All admin routes require protect + admin
router.use(protect, admin);

router.get("/dashboard",       getDashboard);
router.get("/orders",          getAllOrders);
router.get("/users",           getAllUsers);
router.put("/users/:id",       updateUser);
router.delete("/users/:id",    deleteUser);

module.exports = router;
