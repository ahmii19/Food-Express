const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');
const User = require('../models/User');

exports.getUsers = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, role } = req.query;
  const filter = {};
  if (role) filter.role = role;

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter).select('-password -refreshToken').sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: users,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password -refreshToken').populate('favoriteFoods', 'name image').lean();
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, data: user });
});

exports.blockUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse('User not found', 404));
  if (user.role === 'admin') return next(new ErrorResponse('Cannot block an admin user', 403));
  user.isBlocked = true;
  user.refreshToken = null;
  await user.save({ validateBeforeSave: false });
  res.status(200).json({ success: true, data: user });
});

exports.unblockUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse('User not found', 404));
  user.isBlocked = false;
  await user.save({ validateBeforeSave: false });
  res.status(200).json({ success: true, data: user });
});

exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse('User not found', 404));
  if (user.role === 'admin') return next(new ErrorResponse('Cannot delete an admin user', 403));
  await user.deleteOne();
  res.status(200).json({ success: true, message: 'User deleted successfully' });
});

exports.addFavoriteFood = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const { foodId } = req.body;
  if (user.favoriteFoods.includes(foodId)) return next(new ErrorResponse('Food already in favorites', 400));
  user.favoriteFoods.push(foodId);
  await user.save();
  res.status(200).json({ success: true, data: user.favoriteFoods });
});

exports.removeFavoriteFood = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const { foodId } = req.body;
  user.favoriteFoods = user.favoriteFoods.filter((id) => id.toString() !== foodId);
  await user.save();
  res.status(200).json({ success: true, data: user.favoriteFoods });
});

exports.getFavorites = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id).populate('favoriteFoods').lean();
  res.status(200).json({ success: true, data: { foods: user.favoriteFoods || [] } });
});