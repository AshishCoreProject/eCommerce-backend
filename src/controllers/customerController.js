const Customer = require("../models/Customer");

// @desc Create a new customer
exports.createCustomer = async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    const existing = await Customer.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Customer already exists with this email" });
    }

    const customer = new Customer({ name, email, phone, address });
    const savedCustomer = await customer.save();

    res.status(201).json({ message: "Customer created successfully", customer: savedCustomer });
  } catch (err) {
    res.status(500).json({ message: "Failed to create customer", error: err.message });
  }
};

// @desc Get all customers
exports.getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find();
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc Get customer by ID
exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc Update customer
exports.updateCustomer = async (req, res) => {
  try {
    const { name, phone, address, isActive } = req.body;
    const customer = await Customer.findById(req.params.id);

    if (!customer) return res.status(404).json({ message: "Customer not found" });

    if (name) customer.name = name;
    if (phone) customer.phone = phone;
    if (address) customer.address = address;
    if (isActive !== undefined) customer.isActive = isActive;

    const updatedCustomer = await customer.save();
    res.json(updatedCustomer);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc Delete customer
exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json({ message: "Customer deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};
