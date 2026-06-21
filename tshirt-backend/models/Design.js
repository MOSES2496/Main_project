const mongoose = require("mongoose");

const textElementSchema = new mongoose.Schema({
  content:  { type: String, required: true },
  x:        { type: Number, default: 200 },
  y:        { type: Number, default: 180 },
  fontSize: { type: Number, default: 24, min: 8, max: 72 },
  color:    { type: String, default: "#1A1A1A" },
  font:     { type: String, default: "Arial Black" },
  bold:     { type: Boolean, default: false },
  italic:   { type: Boolean, default: false },
}, { _id: true });

const logoElementSchema = new mongoose.Schema({
  src:      { type: String, required: true },  // Cloudinary URL
  publicId: { type: String, default: "" },
  x:        { type: Number, default: 200 },
  y:        { type: Number, default: 170 },
  width:    { type: Number, default: 80 },
  height:   { type: Number, default: 80 },
}, { _id: true });

const designSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    name: {
      type: String,
      default: "My Custom Design",
      trim: true,
    },
    shirtColor: {
      type: String,
      default: "#F5F5F0",
    },
    texts:  [textElementSchema],
    logos:  [logoElementSchema],

    // ── Pricing ──────────────────────────────────────────────────────────
    complexityScore: { type: Number, default: 0 },
    extraCharges:    { type: Number, default: 0 },
    finalPrice:      { type: Number, default: 499 },

    // ── Design preview (auto-generated snapshot URL) ───────────────────
    previewUrl: { type: String, default: "" },

    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Design", designSchema);
