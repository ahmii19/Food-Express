const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');
const Review = require('../models/Review');
const Food = require('../models/Food');

exports.getFoodReviews = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [reviews, total] = await Promise.all([
    Review.find({ food: req.params.foodId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Review.countDocuments({ food: req.params.foodId }),
  ]);

  res.status(200).json({ success: true, data: reviews, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } });
});

exports.createReview = asyncHandler(async (req, res, next) => {
  const { food, rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) return next(new ErrorResponse('Rating must be between 1 and 5', 400));
  if (!food) return next(new ErrorResponse('Food ID is required', 400));

  const foodDoc = await Food.findById(food);
  if (!foodDoc) return next(new ErrorResponse('Food not found', 404));

  const existingReview = await Review.findOne({ user: req.user._id, food });
  if (existingReview) return next(new ErrorResponse('You have already reviewed this item', 400));

  const review = await Review.create({ user: req.user._id, food, rating, comment });
  const populated = await Review.findById(review._id).populate('user', 'name avatar').populate('food', 'name').lean();
  res.status(201).json({ success: true, data: populated });
});

exports.deleteReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new ErrorResponse('Review not found', 404));
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to delete this review', 403));
  }
  await review.deleteOne();
  res.status(200).json({ success: true, message: 'Review deleted successfully' });
});
