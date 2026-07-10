const express = require('express');
const router = express.Router();
const {
  getRestaurants,
  getRestaurant,
  getTopRated,
  createRestaurant,
  updateRestaurant,
  getMyRestaurant,
  updateStatus,
  getRestaurantOrders,
  getSalesChart,
  getPopularFoods,
  approveRestaurant,
  deleteRestaurant
} = require('../controllers/restaurantController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getRestaurants);
router.get('/top-rated', getTopRated);
router.get('/my-restaurant', protect, authorize('restaurant'), getMyRestaurant);
router.get('/:id', getRestaurant);
router.post('/', protect, authorize('restaurant'), upload.fields([{ name: 'logo' }, { name: 'banner' }]), createRestaurant);
router.put('/:id', protect, authorize('restaurant'), upload.fields([{ name: 'logo' }, { name: 'banner' }]), updateRestaurant);
router.put('/:id/status', protect, authorize('restaurant'), updateStatus);
router.get('/:id/orders', protect, authorize('restaurant'), getRestaurantOrders);
router.get('/:id/sales', protect, authorize('restaurant'), getSalesChart);
router.get('/:id/popular-foods', protect, authorize('restaurant'), getPopularFoods);
router.put('/:id/approve', protect, authorize('admin'), approveRestaurant);
router.delete('/:id', protect, authorize('admin'), deleteRestaurant);

module.exports = router;
