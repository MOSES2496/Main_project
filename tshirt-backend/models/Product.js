const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    basePrice: {
      type: Number,
      required: [true, "Base price is required"],
      default: 499,
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      enum: ["t-shirt", "hoodie", "polo", "tank-top", "long-sleeve"],
      default: "t-shirt",
    },
    sizes: {
      type: [String],
      enum: ["XS", "S", "M", "L", "XL", "XXL"],
      default: ["XS", "S", "M", "L", "XL", "XXL"],
    },
    availableColors: [
      {
        name: { type: String, required: true },
        hex:  { type: String, required: true },
      },
    ],
    images: [
      {
        url:      { type: String, required: true },
        publicId: { type: String, default: "" },
      },
    ],
    stock: {
      type: Number,
      default: 100,
      min: [0, "Stock cannot be negative"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    tags: [String],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// ── Text index for search ──────────────────────────────────────────────────
productSchema.index({ name: "text", description: "text", tags: "text" });

module.exports = mongoose.model("Product", productSchema);
