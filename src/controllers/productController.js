const Product = require("../models/Product");

// Create a new product
const createProduct = async (req, res) => {
  console.log(req.body);
  try {
    const product = new Product({
      ...req.body,
      user: req.user.id // set the product owner
    });

    // Calculate profit and margin
    if (product.pricing && product.pricing.costPerItem) {
      product.pricing.profit = product.pricing.price - product.pricing.costPerItem;
      product.pricing.margin = ((product.pricing.profit / product.pricing.price) * 100).toFixed(2);
    }

    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(400).json({ message: "Error creating product", error: error.message });
  }
};

// Get all products for the logged-in user
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user.id });
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Error fetching products", error: error.message });
  }
};

// Get product by ID (only if belongs to user)
const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, user: req.user.id });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: "Error fetching product", error: error.message });
  }
};

// Update a product (only if belongs to user)
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, user: req.user.id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    Object.assign(product, req.body);

    // Recalculate profit and margin
    if (product.pricing && product.pricing.costPerItem) {
      product.pricing.profit = product.pricing.price - product.pricing.costPerItem;
      product.pricing.margin = ((product.pricing.profit / product.pricing.price) * 100).toFixed(2);
    }

    const updatedProduct = await product.save();
    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: "Error updating product", error: error.message });
  }
};

// Delete a product (only if belongs to user)
const deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await Product.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!deletedProduct) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting product", error: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
};
