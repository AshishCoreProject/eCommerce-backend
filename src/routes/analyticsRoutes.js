const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analyticsController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");

// Only admin can access analytics
router.get("/sales-summary", requireAuth, requireAdmin, analyticsController.getSalesSummary);

module.exports = router;
