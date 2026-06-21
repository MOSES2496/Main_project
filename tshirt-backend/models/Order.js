const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product:    { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  design:     { type: mongoose.Schema.Types.ObjectId, ref: "Design",  default: null },
  name:       { type: String, required: true },
  quantity:   { type: Number, required: true, min: 1 },
  size:       { type: String, required: true },
  shirtColor: { type: String },
  unitPrice:  { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  imageUrl:   { type: String, default: "" },
}, { _id: true });

const shippingSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  email:   { type: String, required: true },
  phone:   { type: String, default: "" },
  street:  { type: String, required: true },
  city:    { type: String, required: true },
  state:   { type: String, required: true },
  pincode: { type: String, required: true },
  country: { type: String, default: "India" },
}, { _id: false });

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    orderItems: [orderItemSchema],
    shippingAddress: shippingSchema,

    paymentMethod: {
      type: String,
      enum: ["cod", "razorpay", "stripe", "upi"],
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentResult: {
      id:         String,
      status:     String,
      updateTime: String,
      emailAddress: String,
    },

    // ── Pricing breakdown ────────────────────────────────────────────────
    itemsPrice:    { type: Number, required: true, default: 0 },
    shippingPrice: { type: Number, default: 0 },
    taxPrice:      { type: Number, default: 0 },
    totalPrice:    { type: Number, required: true, default: 0 },

    // ── Fulfillment status ───────────────────────────────────────────────
    status: {
      type: String,
      enum: ["pending", "confirmed", "processing", "printing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    statusHistory: [
      {
        status:    String,
        message:   String,
        timestamp: { type: Date, default: Date.now },
      },
    ],

    trackingNumber: { type: String, default: "" },
    isDelivered:    { type: Boolean, default: false },
    deliveredAt:    Date,
    estimatedDelivery: Date,

    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

// ── Auto-push status to history on change ────────────────────────────────────
orderSchema.pre("save", function (next) {
  if (this.isModified("status")) {
    this.statusHistory.push({ status: this.status, message: `Order ${this.status}`, timestamp: new Date() });
    if (this.status === "delivered") {
      this.isDelivered = true;
      this.deliveredAt = new Date();
    }
  }
  next();
});

module.exports = mongoose.model("Order", orderSchema);
