const asyncHandler = require("express-async-handler");
const Cart    = require("../models/Cart");
const Product = require("../models/Product");
const Design  = require("../models/Design");

// ── GET /api/cart ─────────────────────────────────────────────────────────
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id })
    .populate("items.product", "name basePrice images isActive")
    .populate("items.design",  "name finalPrice shirtColor");

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }
  res.json({ success: true, data: cart });
});

// ── POST /api/cart  — Add item ────────────────────────────────────────────
const addToCart = asyncHandler(async (req, res) => {
  const { productId, designId, quantity = 1, size, shirtColor } = req.body;

  if (!productId || !size) {
    res.status(400); throw new Error("productId and size are required");
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404); throw new Error("Product not found");
  }
  if (product.stock < quantity) {
    res.status(400); throw new Error(`Only ${product.stock} units available`);
  }

  // Determine unit price (base + design surcharge if custom)
  let unitPrice = product.basePrice;
  if (designId) {
    const design = await Design.findById(designId);
    if (design) unitPrice = design.finalPrice;
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  // Check if same product+design+size already in cart
  const existing = cart.items.find(
    (i) => i.product.toString() === productId &&
            (designId ? i.design?.toString() === designId : !i.design) &&
            i.size === size
  );

  if (existing) {
    existing.quantity  += quantity;
    existing.totalPrice = +(existing.unitPrice * existing.quantity).toFixed(2);
  } else {
    cart.items.push({
      product:    productId,
      design:     designId || null,
      quantity,
      size,
      shirtColor: shirtColor || "#F5F5F0",
      unitPrice,
      totalPrice: +(unitPrice * quantity).toFixed(2),
    });
  }

  await cart.save();
  await cart.populate("items.product", "name basePrice images");
  res.status(201).json({ success: true, message: "Item added to cart", data: cart });
});

// ── PUT /api/cart/:itemId  — Update quantity ──────────────────────────────
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  if (!quantity || quantity < 1) {
    res.status(400); throw new Error("Quantity must be at least 1");
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) { res.status(404); throw new Error("Cart not found"); }

  const item = cart.items.id(req.params.itemId);
  if (!item) { res.status(404); throw new Error("Cart item not found"); }

  item.quantity   = quantity;
  item.totalPrice = +(item.unitPrice * quantity).toFixed(2);

  await cart.save();
  res.json({ success: true, message: "Cart updated", data: cart });
});

// ── DELETE /api/cart/:itemId  — Remove item ───────────────────────────────
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) { res.status(404); throw new Error("Cart not found"); }

  cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
  await cart.save();
  res.json({ success: true, message: "Item removed from cart", data: cart });
});

// ── DELETE /api/cart  — Clear cart ───────────────────────────────────────
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) { cart.items = []; await cart.save(); }
  res.json({ success: true, message: "Cart cleared" });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
