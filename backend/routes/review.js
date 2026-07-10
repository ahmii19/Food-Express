const express = require('express');
const router = express.Router();
const {
  getFoodReviews,
  createReview,
  deleteReview
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.get('/food/:foodId', getFoodReviews);
router.post('/', protect, createReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;