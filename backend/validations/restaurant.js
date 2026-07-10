const { body } = require('express-validator');

const nameChain = () =>
  body('name')
    .trim()
    .notEmpty().withMessage('Restaurant name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters');

const descriptionChain = () =>
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters');

const cuisineChain = () =>
  body('cuisine')
    .trim()
    .notEmpty().withMessage('Cuisine type is required')
    .isLength({ max: 100 }).withMessage('Cuisine must be at most 100 characters');

const addressFields = () => [
  body('address.street')
    .trim()
    .notEmpty().withMessage('Street address is required')
    .isLength({ max: 200 }).withMessage('Street must be at most 200 characters'),
  body('address.city')
    .trim()
    .notEmpty().withMessage('City is required')
    .isLength({ max: 100 }).withMessage('City must be at most 100 characters'),
  body('address.state')
    .trim()
    .notEmpty().withMessage('State is required')
    .isLength({ max: 100 }).withMessage('State must be at most 100 characters'),
  body('address.zip')
    .trim()
    .notEmpty().withMessage('ZIP code is required')
    .matches(/^\d{5}(-\d{4})?$/).withMessage('Please provide a valid ZIP code'),
];

const contactPhoneChain = () =>
  body('contactPhone')
    .trim()
    .notEmpty().withMessage('Contact phone is required')
    .matches(/^\+?[\d\s\-()]{7,15}$/).withMessage('Please provide a valid phone number');

const contactEmailChain = () =>
  body('contactEmail')
    .trim()
    .notEmpty().withMessage('Contact email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail();

const openingHoursChain = () =>
  body('openingHours')
    .notEmpty().withMessage('Opening hours are required')
    .isObject().withMessage('Opening hours must be an object');

const createRestaurantValidation = [
  nameChain(),
  descriptionChain(),
  cuisineChain(),
  ...addressFields(),
  contactPhoneChain(),
  contactEmailChain(),
  openingHoursChain(),
];

const updateRestaurantValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
  body('cuisine')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Cuisine must be at most 100 characters'),
  body('address.street')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Street must be at most 200 characters'),
  body('address.city')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('City must be at most 100 characters'),
  body('address.state')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('State must be at most 100 characters'),
  body('address.zip')
    .optional()
    .trim()
    .matches(/^\d{5}(-\d{4})?$/).withMessage('Please provide a valid ZIP code'),
  body('contactPhone')
    .optional()
    .trim()
    .matches(/^\+?[\d\s\-()]{7,15}$/).withMessage('Please provide a valid phone number'),
  body('contactEmail')
    .optional()
    .trim()
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('openingHours')
    .optional()
    .isObject().withMessage('Opening hours must be an object'),
];

const updateStatusValidation = [
  body('status')
    .trim()
    .notEmpty().withMessage('Status is required')
    .isIn(['active', 'inactive', 'closed', 'suspended']).withMessage('Status must be one of: active, inactive, closed, suspended'),
];

module.exports = {
  createRestaurantValidation,
  updateRestaurantValidation,
  updateStatusValidation,
};
