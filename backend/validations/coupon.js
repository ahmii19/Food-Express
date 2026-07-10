const { body } = require('express-validator');

const createCouponValidation = [
  body('code')
    .trim()
    .notEmpty().withMessage('Coupon code is required')
    .isLength({ min: 3, max: 20 }).withMessage('Code must be between 3 and 20 characters')
    .matches(/^[A-Z0-9_]+$/).withMessage('Code must contain only uppercase letters, numbers, and underscores'),
  body('type')
    .trim()
    .notEmpty().withMessage('Coupon type is required')
    .isIn(['percentage', 'fixed']).withMessage('Type must be either percentage or fixed'),
  body('value')
    .notEmpty().withMessage('Value is required')
    .isFloat({ min: 0.01 }).withMessage('Value must be a positive number')
    .custom((value, { req }) => {
      if (req.body.type === 'percentage' && value > 100) {
        throw new Error('Percentage value cannot exceed 100');
      }
      return true;
    }),
  body('minOrderAmount')
    .optional()
    .isFloat({ min: 0 }).withMessage('Minimum order amount must be a non-negative number'),
  body('expiresAt')
    .notEmpty().withMessage('Expiry date is required')
    .isISO8601().withMessage('Expiry date must be a valid date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Expiry date must be in the future');
      }
      return true;
    }),
  body('usageLimit')
    .optional()
    .isInt({ min: 1 }).withMessage('Usage limit must be a positive integer'),
];

const updateCouponValidation = [
  body('code')
    .optional()
    .trim()
    .isLength({ min: 3, max: 20 }).withMessage('Code must be between 3 and 20 characters')
    .matches(/^[A-Z0-9_]+$/).withMessage('Code must contain only uppercase letters, numbers, and underscores'),
  body('type')
    .optional()
    .trim()
    .isIn(['percentage', 'fixed']).withMessage('Type must be either percentage or fixed'),
  body('value')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Value must be a positive number')
    .custom((value, { req }) => {
      if (req.body.type === 'percentage' && value > 100) {
        throw new Error('Percentage value cannot exceed 100');
      }
      return true;
    }),
  body('minOrderAmount')
    .optional()
    .isFloat({ min: 0 }).withMessage('Minimum order amount must be a non-negative number'),
  body('expiresAt')
    .optional()
    .isISO8601().withMessage('Expiry date must be a valid date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Expiry date must be in the future');
      }
      return true;
    }),
  body('usageLimit')
    .optional()
    .isInt({ min: 1 }).withMessage('Usage limit must be a positive integer'),
];

module.exports = {
  createCouponValidation,
  updateCouponValidation,
};
