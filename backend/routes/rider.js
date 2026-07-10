const express = require('express');
const router = express.Router();
const {
  acceptDelivery,
  rejectDelivery,
  updateDeliveryStatus,
  getMyEarnings,
  getMyDeliveries,
  updateLocation,
  getRiders,
  verifyRider,
  getAvailableDeliveries
} = require('../controllers/riderController');
const { protect, authorize } = require('../middleware/auth');

router.get('/available-orders', protect, authorize('rider'), getAvailableDeliveries);
router.post('/accept/:orderId', protect, authorize('rider'), acceptDelivery);
router.post('/reject/:orderId', protect, authorize('rider'), rejectDelivery);
router.put('/delivery-status/:orderId', protect, authorize('rider'), updateDeliveryStatus);
router.get('/earnings', protect, authorize('rider'), getMyEarnings);
router.get('/deliveries', protect, authorize('rider'), getMyDeliveries);
router.put('/location', protect, authorize('rider'), updateLocation);
router.get('/all', protect, authorize('admin'), getRiders);
router.put('/:id/verify', protect, authorize('admin'), verifyRider);

module.exports = router;
