const { body } = require('express-validator');

const createOrderValidation = [
  body('shippingAddress')
    .notEmpty().withMessage('Shipping address is required')
    .isObject().withMessage('Shipping address must be an object'),
  body('shippingAddress.street')
    .trim()
    .notEmpty().withMessage('Street is required'),
  body('shippingAddress.city')
    .trim()
    .notEmpty().withMessage('City is required'),
  body('shippingAddress.state')
    .trim()
    .notEmpty().withMessage('State is required'),
  body('shippingAddress.zip')
    .trim()
    .notEmpty().withMessage('ZIP code is required'),
  body('paymentMethod')
    .trim()
    .notEmpty().withMessage('Payment method is required')
    .isIn(['credit_card', 'debit_card', 'cash', 'wallet', 'upi']).withMessage('Invalid payment method'),
  body('items')
    .isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('items.*.food')
    .notEmpty().withMessage('Food item reference is required')
    .isMongoId().withMessage('Invalid food item ID'),
  body('items.*.quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('items.*.price')
    .notEmpty().withMessage('Item price is required')
    .isFloat({ min: 0 }).withMessage('Item price must be a non-negative number'),
  body('couponCode')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Coupon code must be at most 50 characters'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Notes must be at most 500 characters'),
];

const updateOrderStatusValidation = [
  body('status')
    .trim()
    .notEmpty().withMessage('Status is required')
    .isIn(['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']).withMessage('Invalid order status'),
  body('reason')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 }).withMessage('Cancellation reason must be between 5 and 500 characters')
    .custom((value, { req }) => {
      if (req.body.status === 'cancelled' && !value) {
        throw new Error('Reason is required when cancelling an order');
      }
      return true;
    }),
];

module.exports = {
  createOrderValidation,
  updateOrderStatusValidation,
};
