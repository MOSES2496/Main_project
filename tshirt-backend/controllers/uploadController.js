const asyncHandler = require("express-async-handler");
const { cloudinary } = require("../config/cloudinary");

// ── POST /api/upload/logo ─────────────────────────────────────────────────
const uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) { res.status(400); throw new Error("No file uploaded"); }
  res.status(201).json({
    success: true,
    message: "Logo uploaded successfully",
    data: {
      url:      req.file.path,
      publicId: req.file.filename,
    },
  });
});

// ── POST /api/upload/product ──────────────────────────────────────────────
const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400); throw new Error("No files uploaded");
  }
  const images = req.files.map((f) => ({ url: f.path, publicId: f.filename }));
  res.status(201).json({ success: true, message: "Images uploaded", data: images });
});

// ── DELETE /api/upload/:publicId ─────────────────────────────────────────
const deleteUpload = asyncHandler(async (req, res) => {
  const publicId = decodeURIComponent(req.params.publicId);
  await cloudinary.uploader.destroy(publicId);
  res.json({ success: true, message: "File deleted from Cloudinary" });
});

module.exports = { uploadLogo, uploadProductImage, deleteUpload };
