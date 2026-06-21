/**
 * Seeder — run with:  node utils/seeder.js
 * Inserts a default Admin user and sample products.
 * Set credentials in .env:  ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD
 */
require("dotenv").config();
const mongoose = require("mongoose");
const User     = require("../models/User");
const Product  = require("../models/Product");

const sampleProducts = [
  {
    name: "Classic Crew-Neck Tee",
    description: "100% combed cotton, pre-shrunk, and ultra-soft. The perfect blank canvas for your custom design.",
    basePrice: 499,
    category: "t-shirt",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    availableColors: [
      { name: "Chalk White", hex: "#F5F5F0" },
      { name: "Jet Black",   hex: "#1A1A1A" },
      { name: "Navy Ink",    hex: "#1B2A4A" },
      { name: "Scarlet",     hex: "#DC2626" },
    ],
    images: [{ url: "https://via.placeholder.com/600x600?text=Classic+Tee", publicId: "" }],
    stock: 500,
    tags: ["classic", "cotton", "crew-neck"],
  },
  {
    name: "Premium Oversized Drop-Shoulder",
    description: "Relaxed boxy fit, 220 GSM heavyweight cotton. Streetwear-ready with your artwork.",
    basePrice: 699,
    category: "t-shirt",
    sizes: ["S", "M", "L", "XL", "XXL"],
    availableColors: [
      { name: "Chalk White", hex: "#F5F5F0" },
      { name: "Jet Black",   hex: "#1A1A1A" },
      { name: "Cobalt",      hex: "#2563EB" },
    ],
    images: [{ url: "https://via.placeholder.com/600x600?text=Oversized+Tee", publicId: "" }],
    stock: 200,
    tags: ["oversized", "streetwear", "heavyweight"],
  },
  {
    name: "Pullover Hoodie",
    description: "Fleece-lined 320 GSM hoodie with kangaroo pocket. Ideal for bold front-chest prints.",
    basePrice: 999,
    category: "hoodie",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    availableColors: [
      { name: "Slate Grey", hex: "#6B7280" },
      { name: "Jet Black",  hex: "#1A1A1A" },
      { name: "Forest",     hex: "#166534" },
    ],
    images: [{ url: "https://via.placeholder.com/600x600?text=Hoodie", publicId: "" }],
    stock: 150,
    tags: ["hoodie", "fleece", "winter"],
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB connected for seeding");

    // ── Admin user ──────────────────────────────────────────────────────────
    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (existing) {
      console.log(`ℹ️  Admin already exists: ${process.env.ADMIN_EMAIL}`);
    } else {
      const admin = await User.create({
        name:     process.env.ADMIN_NAME     || "Admin User",
        email:    process.env.ADMIN_EMAIL    || "admin@tshirtstore.com",
        password: process.env.ADMIN_PASSWORD || "Admin@123456",
        role:     "admin",
      });
      console.log(`✅ Admin created: ${admin.email}`);
    }

    // ── Products ────────────────────────────────────────────────────────────
    await Product.deleteMany({});
    const products = await Product.insertMany(sampleProducts);
    console.log(`✅ ${products.length} products seeded`);

    console.log("\n🎉 Seeding complete!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
    process.exit(1);
  }
};

seed();
