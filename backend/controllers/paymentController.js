const ErrorResponse = require('../utils/ErrorResponse');
const paginate = require('../utils/pagination');
const Payment = require('../models/Payment');

const getPaymentHistory = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    const query = Payment.find({ user: req.user._id })
      .populate('order', 'invoiceNumber status totalPrice')
      .populate('restaurant', 'name logo')
      .sort({ createdAt: -1 });

    const result = await paginate(query, page, limit);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getAllPayments = async (req, res, next) => {
  try {
    const { page, limit, status } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    const query = Payment.find(filter)
      .populate('user', 'name email')
      .populate('order', 'invoiceNumber')
      .populate('restaurant', 'name')
      .sort({ createdAt: -1 });

    const result = await paginate(query, page, limit);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPaymentHistory,
  getAllPayments,
};
