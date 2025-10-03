const Order = require("../models/Order");

// @desc Get sales summary
// Example: total sales, total orders, daily revenue
exports.getSalesSummary = async (req, res) => {
  try {
    // Total number of orders
    const totalOrders = await Order.countDocuments();

    // Total revenue
    const totalRevenueAgg = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totals.total" },
        },
      },
    ]);
    const totalRevenue = totalRevenueAgg[0] ? totalRevenueAgg[0].totalRevenue : 0;

    // Orders per day (last 7 days)
    const dailyOrders = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // last 7 days
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          orders: { $sum: 1 },
          revenue: { $sum: "$totals.total" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalOrders,
      totalRevenue,
      dailyOrders,
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
