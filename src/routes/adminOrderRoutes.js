// routes/adminOrderRoutes.js
const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");

// ✅ Admin routes always use both requireAuth + requireAd  min
router.get("/", requireAuth, requireAdmin, orderController.getOrders);
router.put("/:id", requireAuth, requireAdmin, orderController.updateOrder);
router.delete("/:id", requireAuth, requireAdmin, orderController.cancelOrder);

module.exports = router;
