const ErrorResponse = require('../utils/ErrorResponse');
const paginate = require('../utils/pagination');
const Rider = require('../models/Rider');
const Order = require('../models/Order');
const User = require('../models/User');
const Notification = require('../models/Notification');

const getAvailableDeliveries = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    const query = Order.find({
      status: 'confirmed',
      rider: null,
    })
      .populate('restaurant', 'name address contactPhone lat lng')
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });

    const result = await paginate(query, page, limit);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const acceptDelivery = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    const rider = await Rider.findOne({ user: req.user._id });
    if (!rider) {
      return next(new ErrorResponse('Rider profile not found', 404));
    }

    if (!rider.isVerified) {
      return next(new ErrorResponse('Rider is not verified', 403));
    }

    if (!rider.isAvailable) {
      return next(new ErrorResponse('You already have an active delivery', 400));
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return next(new ErrorResponse('Order not found', 404));
    }

    if (order.status !== 'confirmed') {
      return next(new ErrorResponse('Order is not available for delivery', 400));
    }

    if (order.rider) {
      return next(new ErrorResponse('Order already has a rider assigned', 400));
    }

    order.rider = req.user._id;
    order.status = 'preparing';
    await order.save();

    rider.isAvailable = false;
    rider.currentOrder = order._id;
    await rider.save();

    try {
      await Notification.create({
        user: order.user,
        title: 'Rider Assigned',
        message: 'A rider has been assigned to your order',
        type: 'order',
        relatedTo: order._id,
        relatedModel: 'Order',
      });
    } catch (err) {
      console.error('Notification error:', err.message);
    }

    res.status(200).json({ success: true, data: { order, rider } });
  } catch (error) {
    next(error);
  }
};

const rejectDelivery = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return next(new ErrorResponse('Order not found', 404));
    }

    if (order.rider && order.rider.toString() !== req.user._id.toString()) {
      return next(new ErrorResponse('This order is not assigned to you', 403));
    }

    const rider = await Rider.findOne({ user: req.user._id });
    if (rider) {
      rider.isAvailable = true;
      rider.currentOrder = null;
      await rider.save();
    }

    order.rider = null;
    order.status = 'confirmed';
    await order.save();

    res.status(200).json({ success: true, message: 'Delivery rejected' });
  } catch (error) {
    next(error);
  }
};

const updateDeliveryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['picked_up', 'delivered'];

    if (!validStatuses.includes(status)) {
      return next(new ErrorResponse('Invalid status. Must be picked_up or delivered', 400));
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new ErrorResponse('Order not found', 404));
    }

    if (!order.rider || order.rider.toString() !== req.user._id.toString()) {
      return next(new ErrorResponse('This order is not assigned to you', 403));
    }

    if (status === 'picked_up' && order.status !== 'ready') {
      return next(new ErrorResponse('Order must be ready before pick up', 400));
    }

    if (status === 'delivered' && order.status !== 'picked_up') {
      return next(new ErrorResponse('Order must be picked up before delivery', 400));
    }

    order.status = status;

    if (status === 'delivered') {
      order.deliveredAt = new Date();
      order.isPaid = true;
      order.paidAt = new Date();

      const rider = await Rider.findOne({ user: req.user._id });
      if (rider) {
        rider.totalDeliveries += 1;
        rider.totalEarnings += order.deliveryFee || 0;
        rider.isAvailable = true;
        rider.currentOrder = null;
        await rider.save();
      }
    }

    await order.save();

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const getMyEarnings = async (req, res, next) => {
  try {
    const rider = await Rider.findOne({ user: req.user._id });
    if (!rider) {
      return next(new ErrorResponse('Rider profile not found', 404));
    }

    const thisMonth = await Order.aggregate([
      {
        $match: {
          rider: req.user._id,
          status: 'delivered',
          deliveredAt: {
            $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$deliveryFee' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalEarnings: rider.totalEarnings,
        totalDeliveries: rider.totalDeliveries,
        rating: rider.rating,
        thisMonthEarnings: thisMonth[0]?.total || 0,
        thisMonthDeliveries: thisMonth[0]?.count || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyDeliveries = async (req, res, next) => {
  try {
    const { page, limit, status } = req.query;
    const filter = { rider: req.user._id };

    if (status) {
      filter.status = status;
    }

    const query = Order.find(filter)
      .populate('user', 'name phone')
      .populate('restaurant', 'name address')
      .sort({ createdAt: -1 });

    const result = await paginate(query, page, limit);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const updateLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;

    if (!lat || !lng) {
      return next(new ErrorResponse('Latitude and longitude are required', 400));
    }

    const rider = await Rider.findOneAndUpdate(
      { user: req.user._id },
      {
        currentLocation: {
          type: 'Point',
          coordinates: [lng, lat],
        },
      },
      { new: true }
    );

    if (!rider) {
      return next(new ErrorResponse('Rider profile not found', 404));
    }

    res.status(200).json({ success: true, data: rider });
  } catch (error) {
    next(error);
  }
};

const getRiders = async (req, res, next) => {
  try {
    const { page, limit, verified } = req.query;
    const filter = {};

    if (verified === 'true') filter.isVerified = true;
    if (verified === 'false') filter.isVerified = false;

    const query = Rider.find(filter)
      .populate('user', 'name email phone avatar')
      .sort({ createdAt: -1 });

    const result = await paginate(query, page, limit);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const verifyRider = async (req, res, next) => {
  try {
    const rider = await Rider.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    ).populate('user', 'name email phone');

    if (!rider) {
      return next(new ErrorResponse('Rider not found', 404));
    }

    res.status(200).json({ success: true, data: rider });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAvailableDeliveries,
  acceptDelivery,
  rejectDelivery,
  updateDeliveryStatus,
  getMyEarnings,
  getMyDeliveries,
  updateLocation,
  getRiders,
  verifyRider,
};