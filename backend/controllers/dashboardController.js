const asyncHandler = require('../middleware/asyncHandler');
const User = require('../models/User');
const Food = require('../models/Food');
const Order = require('../models/Order');

exports.getAdminStats = asyncHandler(async (req, res, next) => {
  const [totalUsers, totalFoods, totalOrders, revenueResult, pendingCount, deliveredCount] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Food.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
    ]),
    Order.countDocuments({ status: { $in: ['pending', 'accepted', 'preparing', 'out_for_delivery'] } }),
    Order.countDocuments({ status: 'delivered' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      totalFoods,
      totalOrders,
      totalRevenue: revenueResult[0]?.totalRevenue || 0,
      pendingOrders: pendingCount,
      deliveredOrders: deliveredCount,
    },
  });
});