const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  design: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Design",
    default: null,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity must be at least 1"],
    default: 1,
  },
  size: {
    type: String,
    enum: ["XS", "S", "M", "L", "XL", "XXL"],
    required: true,
  },
  shirtColor: { type: String, default: "#F5F5F0" },
  unitPrice:  { type: Number, required: true },   // price at time of adding
  totalPrice: { type: Number, required: true },
}, { _id: true, timestamps: true });

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
    totalItems:  { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ── Recalculate totals before each save ─────────────────────────────────────
cartSchema.pre("save", function (next) {
  this.totalItems  = this.items.reduce((acc, i) => acc + i.quantity, 0);
  this.totalAmount = +this.items.reduce((acc, i) => acc + i.totalPrice, 0).toFixed(2);
  next();
});

module.exports = mongoose.model("Cart", cartSchema);
