const cloudinary = require("cloudinary").v2;
let CloudinaryStorage;
try {
  const storageModule = require("multer-storage-cloudinary");
  CloudinaryStorage = storageModule.CloudinaryStorage || storageModule.default || storageModule;
} catch (err) {
  CloudinaryStorage = null;
}
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ── Cloudinary Storage for Logos / Design Assets ───────────────────────────
let logoStorage;
let productStorage;
if (CloudinaryStorage) {
  logoStorage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: "tshirt-designer/logos",
      allowed_formats: ["jpg", "jpeg", "png", "svg", "webp"],
      transformation: [{ width: 500, height: 500, crop: "limit" }],
    },
  });

  // ── Cloudinary Storage for Product Images ─────────────────────────────────
  productStorage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: "tshirt-designer/products",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [{ width: 800, height: 800, crop: "limit", quality: "auto" }],
    },
  });
} else {
  // If CloudinaryStorage isn't available, we'll fallback to disk storage later
  logoStorage = null;
  productStorage = null;
}

// ── File Filter ───────────────────────────────────────────────────────────
const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};
// ── Local disk storage fallback (when Cloudinary not configured) ───────────
const localStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`),
});
const uploadLocal = multer({ storage: localStorage, fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });

const uploadLogo    = multer({ storage: logoStorage || localStorage,    fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const uploadProduct = multer({ storage: productStorage || localStorage, fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });

module.exports = { cloudinary, uploadLogo, uploadProduct, uploadLocal };
