const asyncHandler = require("express-async-handler");
const Product      = require("../models/Product");
const { cloudinary } = require("../config/cloudinary");

// ── GET /api/products  (with search, filter, pagination) ───────────────────
const getAllProducts = asyncHandler(async (req, res) => {
  const page     = parseInt(req.query.page)  || 1;
  const limit    = parseInt(req.query.limit) || 12;
  const skip     = (page - 1) * limit;
  const query    = { isActive: true };

  if (req.query.category) query.category = req.query.category;
  if (req.query.search)   query.$text = { $search: req.query.search };
  if (req.query.minPrice || req.query.maxPrice) {
    query.basePrice = {};
    if (req.query.minPrice) query.basePrice.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) query.basePrice.$lte = Number(req.query.maxPrice);
  }

  const sort = {};
  if (req.query.sortBy === "price_asc")  { sort.basePrice = 1;  }
  if (req.query.sortBy === "price_desc") { sort.basePrice = -1; }
  if (req.query.sortBy === "newest")     { sort.createdAt = -1; }
  if (req.query.sortBy === "rating")     { sort.rating = -1;    }

  const [products, total] = await Promise.all([
    Product.find(query).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: products.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: page,
    data: products,
  });
});

// ── GET /api/products/:id ──────────────────────────────────────────────────
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ success: true, data: product });
});

// ── POST /api/products  (admin) ────────────────────────────────────────────
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, basePrice, category, sizes, availableColors, stock, tags } = req.body;

  const images = [];
  if (req.files && req.files.length > 0) {
    req.files.forEach((f) => images.push({ url: f.path, publicId: f.filename }));
  }

  const product = await Product.create({
    name, description,
    basePrice: basePrice || 499,
    category, sizes, availableColors,
    images, stock, tags,
  });

  res.status(201).json({ success: true, message: "Product created", data: product });
});

// ── PUT /api/products/:id  (admin) ────────────────────────────────────────
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error("Product not found"); }

  const fields = ["name","description","basePrice","category","sizes","availableColors","stock","tags","isActive"];
  fields.forEach((f) => { if (req.body[f] !== undefined) product[f] = req.body[f]; });

  if (req.files && req.files.length > 0) {
    req.files.forEach((f) => product.images.push({ url: f.path, publicId: f.filename }));
  }

  const updated = await product.save();
  res.json({ success: true, message: "Product updated", data: updated });
});

// ── DELETE /api/products/:id  (admin) ─────────────────────────────────────
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error("Product not found"); }

  // Remove images from Cloudinary
  for (const img of product.images) {
    if (img.publicId) await cloudinary.uploader.destroy(img.publicId).catch(() => {});
  }

  await product.deleteOne();
  res.json({ success: true, message: "Product deleted" });
});

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct };
