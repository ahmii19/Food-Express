const { body } = require('express-validator');

const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[\d\s\-()]{7,15}$/).withMessage('Please provide a valid phone number'),
];

const updateAddressValidation = [
  body('label')
    .trim()
    .notEmpty().withMessage('Address label is required')
    .isIn(['home', 'work', 'other']).withMessage('Label must be home, work, or other'),
  body('street')
    .trim()
    .notEmpty().withMessage('Street is required')
    .isLength({ max: 200 }).withMessage('Street must be at most 200 characters'),
  body('city')
    .trim()
    .notEmpty().withMessage('City is required')
    .isLength({ max: 100 }).withMessage('City must be at most 100 characters'),
  body('state')
    .trim()
    .notEmpty().withMessage('State is required')
    .isLength({ max: 100 }).withMessage('State must be at most 100 characters'),
  body('zip')
    .trim()
    .notEmpty().withMessage('ZIP code is required')
    .matches(/^\d{5}(-\d{4})?$/).withMessage('Please provide a valid ZIP code'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^\+?[\d\s\-()]{7,15}$/).withMessage('Please provide a valid phone number'),
];

module.exports = {
  updateProfileValidation,
  updateAddressValidation,
};
