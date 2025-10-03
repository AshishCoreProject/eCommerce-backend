const express = require("express");
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware"); // updated middleware

const router = express.Router();

// Protect all product routes with requireAuth
router.use(requireAuth);

// Routes
router.route("/")
  .get(getProducts)            // get all products of logged-in user
  .post(createProduct);        // create product linked to logged-in user

router.route("/:id")
  .get(getProductById)         // get a single product (owned by user)
  .put(updateProduct)          // update product (owned by user)
  .delete(deleteProduct);      // delete product (owned by user)

// Optional: if only admins can access certain routes, you can use requireAdmin
// router.post("/", requireAdmin, createProduct);

module.exports = router;
