const express = require("express");
const router = express.Router();
const customerController = require("../controllers/customerController");

// Public routes
router.post("/", customerController.createCustomer);
router.get("/", customerController.getCustomers);
router.get("/:id", customerController.getCustomerById);

// Update + Delete
router.put("/:id", customerController.updateCustomer);
router.delete("/:id", customerController.deleteCustomer);

module.exports = router;
