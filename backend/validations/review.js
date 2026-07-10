const { body } = require('express-validator');

const createReviewValidation = [
  body('rating')
    .notEmpty().withMessage('Rating is required')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 2, max: 1000 }).withMessage('Comment must be between 2 and 1000 characters'),
  body('restaurant')
    .optional()
    .trim()
    .isMongoId().withMessage('Invalid restaurant ID'),
  body('food')
    .optional()
    .trim()
    .isMongoId().withMessage('Invalid food ID')
    .custom((value, { req }) => {
      if (!req.body.restaurant && !value) {
        throw new Error('Either restaurant or food reference is required');
      }
      return true;
    }),
];

module.exports = {
  createReviewValidation,
};
