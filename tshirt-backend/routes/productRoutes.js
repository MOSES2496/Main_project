const express = require("express");
const router  = express.Router();
const {
  getAllProducts, getProductById,
  createProduct, updateProduct, deleteProduct,
} = require("../controllers/productController");
const { protect, admin } = require("../middleware/authMiddleware");
const { uploadProduct }  = require("../config/cloudinary");

// Public
router.get("/",    getAllProducts);
router.get("/:id", getProductById);

// Admin only
router.post  ("/",    protect, admin, uploadProduct.array("images", 5), createProduct);
router.put   ("/:id", protect, admin, uploadProduct.array("images", 5), updateProduct);
router.delete("/:id", protect, admin, deleteProduct);

module.exports = router;
