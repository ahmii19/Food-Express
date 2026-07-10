const express = require('express');
const router = express.Router();
const {
  getPaymentHistory,
  getAllPayments
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/history', protect, getPaymentHistory);
router.get('/all', protect, authorize('admin'), getAllPayments);

module.exports = router;
