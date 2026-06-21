const express = require("express");
const router  = express.Router();
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");
const asyncHandler = require("express-async-handler");

// GET /api/users/me  — alias for profile
router.get("/me", protect, asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
}));

module.exports = router;
