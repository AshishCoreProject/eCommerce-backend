// routes/orderRoutes.js
const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { requireAuth } = require("../middleware/authMiddleware");

// Customer creates an order (checkout)
router.post("/checkout", requireAuth, orderController.createOrder);

// Customer sees their own orders
router.get("/", requireAuth, orderController.getOrders);

// Customer sees one of their orders
router.get("/:id", requireAuth, orderController.getOrderById);

module.exports = router;
