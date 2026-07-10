const { body } = require('express-validator');

const createFoodValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Food name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  body('category')
    .trim()
    .notEmpty().withMessage('Category is required')
    .isMongoId().withMessage('Invalid category ID'),
  body('restaurant')
    .trim()
    .notEmpty().withMessage('Restaurant is required')
    .isMongoId().withMessage('Invalid restaurant ID'),
  body('ingredients')
    .optional()
    .isArray({ min: 1 }).withMessage('Ingredients must be a non-empty array'),
  body('ingredients.*')
    .trim()
    .notEmpty().withMessage('Each ingredient must be a non-empty string'),
  body('preparationTime')
    .optional()
    .isInt({ min: 1 }).withMessage('Preparation time must be a positive integer (minutes)'),
];

const updateFoodValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  body('category')
    .optional()
    .trim()
    .isMongoId().withMessage('Invalid category ID'),
  body('restaurant')
    .optional()
    .trim()
    .isMongoId().withMessage('Invalid restaurant ID'),
  body('ingredients')
    .optional()
    .isArray({ min: 1 }).withMessage('Ingredients must be a non-empty array'),
  body('ingredients.*')
    .optional()
    .trim()
    .notEmpty().withMessage('Each ingredient must be a non-empty string'),
  body('preparationTime')
    .optional()
    .isInt({ min: 1 }).withMessage('Preparation time must be a positive integer (minutes)'),
];

module.exports = {
  createFoodValidation,
  updateFoodValidation,
};
