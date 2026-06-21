const asyncHandler    = require("express-async-handler");
const Design          = require("../models/Design");
const { calculatePrice } = require("../utils/pricingEngine");

// ── POST /api/designs  — Save a new design ─────────────────────────────────
const saveDesign = asyncHandler(async (req, res) => {
  const { name, shirtColor, texts, logos, product } = req.body;

  const pricing = calculatePrice({ shirtColor, texts: texts || [], logos: logos || [] });

  const design = await Design.create({
    user:            req.user._id,
    product:         product || null,
    name:            name || "My Custom Design",
    shirtColor:      shirtColor || "#F5F5F0",
    texts:           texts  || [],
    logos:           logos  || [],
    complexityScore: pricing.complexityScore,
    extraCharges:    pricing.extraCharges,
    finalPrice:      pricing.finalPrice,
  });

  res.status(201).json({
    success: true,
    message: "Design saved",
    data: design,
    pricing,
  });
});

// ── GET /api/designs  — All designs for current user ──────────────────────
const getUserDesigns = asyncHandler(async (req, res) => {
  const designs = await Design.find({ user: req.user._id })
    .populate("product", "name basePrice images")
    .sort({ updatedAt: -1 });
  res.json({ success: true, count: designs.length, data: designs });
});

// ── GET /api/designs/:id ───────────────────────────────────────────────────
const getDesignById = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id).populate("product", "name basePrice");
  if (!design) { res.status(404); throw new Error("Design not found"); }
  if (design.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403); throw new Error("Not authorised to view this design");
  }
  res.json({ success: true, data: design });
});

// ── PUT /api/designs/:id — Update design ──────────────────────────────────
const updateDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) { res.status(404); throw new Error("Design not found"); }
  if (design.user.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error("Not authorised");
  }

  const { name, shirtColor, texts, logos } = req.body;
  if (name)       design.name       = name;
  if (shirtColor) design.shirtColor = shirtColor;
  if (texts)      design.texts      = texts;
  if (logos)      design.logos      = logos;

  const pricing = calculatePrice({
    shirtColor: design.shirtColor,
    texts:      design.texts,
    logos:      design.logos,
  });
  design.complexityScore = pricing.complexityScore;
  design.extraCharges    = pricing.extraCharges;
  design.finalPrice      = pricing.finalPrice;

  const updated = await design.save();
  res.json({ success: true, message: "Design updated", data: updated, pricing });
});

// ── DELETE /api/designs/:id ────────────────────────────────────────────────
const deleteDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) { res.status(404); throw new Error("Design not found"); }
  if (design.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403); throw new Error("Not authorised");
  }
  await design.deleteOne();
  res.json({ success: true, message: "Design deleted" });
});

// ── POST /api/designs/calculate-price  — Preview pricing ──────────────────
const previewPrice = asyncHandler(async (req, res) => {
  const { shirtColor, texts, logos } = req.body;
  const pricing = calculatePrice({ shirtColor, texts: texts || [], logos: logos || [] });
  res.json({ success: true, data: pricing });
});

module.exports = { saveDesign, getUserDesigns, getDesignById, updateDesign, deleteDesign, previewPrice };
