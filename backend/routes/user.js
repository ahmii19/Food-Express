const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  blockUser,
  unblockUser,
  deleteUser,
  addFavoriteFood,
  removeFavoriteFood,
  getFavorites
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), getUsers);
router.get('/favorites', protect, getFavorites);
router.get('/:id', protect, authorize('admin'), getUser);
router.post('/favorites/food/:foodId', protect, addFavoriteFood);
router.delete('/favorites/food/:foodId', protect, removeFavoriteFood);
router.put('/:id/block', protect, authorize('admin'), blockUser);
router.put('/:id/unblock', protect, authorize('admin'), unblockUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;