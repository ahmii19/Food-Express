const express = require('express');
const router = express.Router();
const {
  getFoods,
  getFood,
  getPopularFoods,
  getRecommendedFoods,
  createFood,
  updateFood,
  deleteFood,
  getFoodsByCategory
} = require('../controllers/foodController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getFoods);
router.get('/popular', getPopularFoods);
router.get('/recommended', getRecommendedFoods);
router.get('/category/:categoryId', getFoodsByCategory);
router.get('/:id', getFood);
router.post('/', protect, authorize('admin'), upload.single('image'), createFood);
router.put('/:id', protect, authorize('admin'), upload.single('image'), updateFood);
router.delete('/:id', protect, authorize('admin'), deleteFood);

module.exports = router;