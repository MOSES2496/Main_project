const express = require("express");
const router  = express.Router();
const { getCart, addToCart, updateCartItem, removeFromCart, clearCart } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get   ("/",          getCart);
router.post  ("/",          addToCart);
router.delete("/",          clearCart);
router.put   ("/:itemId",   updateCartItem);
router.delete("/:itemId",   removeFromCart);

module.exports = router;
