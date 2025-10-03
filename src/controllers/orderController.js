const Order = require("../models/Order");
const Product = require("../models/Product");
const Customer = require("../models/Customer"); 

// @desc Create a new order
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    const customerId = req.user.id; // user placing the order

    let orderItems = [];
    let subtotal = 0;

    // Loop through items and fetch product price
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: "Product not found" });

      const price = product.pricing.price;
      const itemSubtotal = price * item.quantity;
      subtotal += itemSubtotal;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: price,
        subtotal: itemSubtotal,
      });
    }

    const totals = {
      subtotal,
      tax: 0,      // you can calculate tax here if needed
      shipping: 0, // shipping cost
      total: subtotal, // subtotal + tax + shipping
    };

    const order = new Order({
      customer: customerId,
      items: orderItems,
      totals,
      paymentMethod,
      status: "pending",
    });

    const savedOrder = await order.save();
    res.status(201).json({ message: "Order created successfully", order: savedOrder });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create order", error: err.message });
  }
};

// @desc Get all orders
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
    //   .populate("customer", "name email")
      .populate("items.product", "title");
    res.json(orders);
  } catch (err) {
    console.error(err); // <--- log the real error
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    //   .populate("customer", "name email")
      .populate("items.product", "title");

    if (!order) return res.status(404).json({ message: "Order not found" });

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc Update order status
exports.updateOrder = async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc Cancel order + restore stock
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });

    // restore stock
    for (let item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.inventory.quantity += item.quantity;
        await product.save();
      }
    }

    order.status = "cancelled";
    await order.save();

    res.json({ message: "Order cancelled and stock restored" });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};
