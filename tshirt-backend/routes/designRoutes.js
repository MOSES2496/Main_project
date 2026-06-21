const express = require("express");
const router  = express.Router();
const {
  saveDesign, getUserDesigns, getDesignById,
  updateDesign, deleteDesign, previewPrice,
} = require("../controllers/designController");
const { protect } = require("../middleware/authMiddleware");

// All design routes require authentication
router.use(protect);

router.post  ("/calculate-price", previewPrice);   // preview without saving
router.get   ("/",     getUserDesigns);
router.post  ("/",     saveDesign);
router.get   ("/:id",  getDesignById);
router.put   ("/:id",  updateDesign);
router.delete("/:id",  deleteDesign);

module.exports = router;
