const jwt  = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

/**
 * protect — verifies JWT and attaches req.user
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    res.status(401);
    throw new Error("Not authorised — no token provided");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      res.status(401);
      throw new Error("User belonging to this token no longer exists");
    }
    if (!req.user.isActive) {
      res.status(401);
      throw new Error("Your account has been deactivated");
    }
    next();
  } catch (err) {
    res.status(401);
    throw new Error("Not authorised — invalid token");
  }
});

/**
 * admin — must come AFTER protect
 */
const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  res.status(403);
  throw new Error("Access denied — admin only");
};

/**
 * authorise(...roles) — flexible role check, e.g. authorise('admin','customer')
 */
const authorise = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    res.status(403);
    throw new Error(`Role '${req.user.role}' is not permitted to access this route`);
  }
  next();
};

module.exports = { protect, admin, authorise };
