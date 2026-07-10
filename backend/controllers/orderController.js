const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Food = require('../models/Food');
const Notification = require('../models/Notification');
const { emitOrderUpdate } = require('../sockets/socketHandler');

exports.createOrder = asyncHandler(async (req, res, next) => {
  const { shippingAddress, paymentMethod, notes, couponCode } = req.body;

  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.food');

  if (!cart || cart.items.length === 0) {
    return next(new ErrorResponse('Cart is empty', 400));
  }

  const itemsPrice = cart.totalPrice;
  const deliveryFee = 50;
  const totalPrice = itemsPrice + deliveryFee;

  const orderItems = cart.items.map((item) => ({
    food: item.food._id,
    name: item.name,
    quantity: item.quantity,
    price: item.price,
    image: item.image,
  }));

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'cod',
    itemsPrice,
    deliveryFee,
    totalPrice,
    couponCode,
    notes,
  });

  await Cart.findByIdAndDelete(cart._id);

  res.status(201).json({ success: true, data: order });
});

exports.getMyOrders = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, status } = req.query;
  const filter = { user: req.user._id };

  if (status) {
    filter.status = status;
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

exports.getOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('orderItems.food', 'name image price category')
    .lean();

  if (!order) {
    return next(new ErrorResponse('Order not found', 404));
  }

  res.status(200).json({ success: true, data: order });
});

exports.getAllOrders = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, status, search } = req.query;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    filter.$or = [
      { invoiceNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new ErrorResponse('Order not found', 404));
  }

  const validTransitions = {
    pending: ['accepted', 'cancelled'],
    accepted: ['preparing', 'cancelled'],
    preparing: ['out_for_delivery', 'cancelled'],
    out_for_delivery: ['delivered', 'cancelled'],
    delivered: [],
    cancelled: [],
  };

  if (!validTransitions[order.status]?.includes(status)) {
    return next(new ErrorResponse(`Cannot transition from ${order.status} to ${status}`, 400));
  }

  order.status = status;

  if (status === 'cancelled') {
    order.cancelledAt = new Date();
    order.cancellationReason = req.body.reason || 'Cancelled';
  }

  if (status === 'delivered') {
    order.deliveredAt = new Date();
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentStatus = 'paid';
  }

  await order.save();

  try {
    if (order.user) {
      await Notification.create({
        user: order.user,
        title: 'Order Update',
        message: `Your order #${order.invoiceNumber} is now ${status}`,
        type: 'order',
        relatedTo: order._id,
        relatedModel: 'Order',
      });
      emitOrderUpdate(order.user.toString(), order);
    }
  } catch (err) {
    console.error('Notification error:', err.message);
  }

  res.status(200).json({ success: true, data: order });
});

exports.cancelOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new ErrorResponse('Order not found', 404));
  }

  if (order.user.toString() !== req.user._id.toString()) {
    return next(new ErrorResponse('Not authorized to cancel this order', 403));
  }

  if (!['pending', 'accepted'].includes(order.status)) {
    return next(new ErrorResponse('Order cannot be cancelled at this stage', 400));
  }

  order.status = 'cancelled';
  order.cancelledAt = new Date();
  order.cancellationReason = req.body.reason || 'Cancelled by customer';
  await order.save();

  res.status(200).json({ success: true, data: order });
});

exports.getOrderStats = asyncHandler(async (req, res, next) => {
  const stats = await Order.aggregate([
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: {
          $sum: {
            $cond: [
              { $eq: ['$status', 'delivered'] },
              '$totalPrice',
              0,
            ],
          },
        },
        pendingOrders: {
          $sum: {
            $cond: [{ $in: ['$status', ['pending', 'accepted', 'preparing', 'out_for_delivery']] }, 1, 0],
          },
        },
        deliveredOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] },
        },
        cancelledOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
        },
      },
    },
  ]);

  const monthlySales = await Order.aggregate([
    {
      $match: {
        status: 'delivered',
        createdAt: {
          $gte: new Date(new Date().getFullYear(), 0, 1),
        },
      },
    },
    {
      $group: {
        _id: { $month: '$createdAt' },
        sales: { $sum: '$totalPrice' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: stats[0] || { totalOrders: 0, totalRevenue: 0, pendingOrders: 0, deliveredOrders: 0, cancelledOrders: 0 },
      monthlySales,
    },
  });
});