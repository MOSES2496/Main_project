const express = require("express");
const router  = express.Router();
const { uploadLogo, uploadProductImage, deleteUpload } = require("../controllers/uploadController");
const { protect, admin } = require("../middleware/authMiddleware");
const { uploadLogo: logoUploader, uploadProduct: productUploader } = require("../config/cloudinary");

router.post("/logo",    protect,        logoUploader.single("logo"),         uploadLogo);
router.post("/product", protect, admin, productUploader.array("images", 5),  uploadProductImage);
router.delete("/:publicId", protect, admin, deleteUpload);

module.exports = router;
