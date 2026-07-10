const Food = require('../models/Food');
const Category = require('../models/Category');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');
const { emitNewFood } = require('../sockets/socketHandler');

exports.getFoods = asyncHandler(async (req, res, next) => {
  const {
    category,
    search,
    minPrice,
    maxPrice,
    sort,
    page = 1,
    limit = 12,
  } = req.query;

  const query = {};

  if (category) {
    query.category = category;
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  else if (sort === 'price_desc') sortOption = { price: -1 };
  else if (sort === 'rating') sortOption = { rating: -1 };
  else if (sort === 'name') sortOption = { name: 1 };

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [foods, total] = await Promise.all([
    Food.find(query)
      .populate('category', 'name image')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Food.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: foods,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

exports.getFood = asyncHandler(async (req, res, next) => {
  const food = await Food.findById(req.params.id)
    .populate('category', 'name image')
    .lean();

  if (!food) {
    return next(new ErrorResponse('Food not found', 404));
  }

  res.json({ success: true, data: food });
});

exports.createFood = asyncHandler(async (req, res, next) => {
  const { name, description, price, discount, category, ingredients, preparationTime, calories } = req.body;

  const categoryDoc = await Category.findById(category);
  if (!categoryDoc) {
    return next(new ErrorResponse('Category not found', 404));
  }

  const image = req.file ? '/uploads/' + req.file.filename : (req.body.image || '');

  const food = await Food.create({
    name,
    description,
    price,
    discount,
    category,
    image,
    ingredients,
    preparationTime,
    calories,
  });

  const populatedFood = await Food.findById(food._id)
    .populate('category', 'name image')
    .lean();

  emitNewFood(populatedFood);

  res.status(201).json({ success: true, data: populatedFood });
});

exports.updateFood = asyncHandler(async (req, res, next) => {
  if (req.file) {
    req.body.image = '/uploads/' + req.file.filename;
  }
  let food = await Food.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('category', 'name image');

  if (!food) {
    return next(new ErrorResponse('Food not found', 404));
  }

  res.json({ success: true, data: food });
});

exports.deleteFood = asyncHandler(async (req, res, next) => {
  const food = await Food.findByIdAndDelete(req.params.id);

  if (!food) {
    return next(new ErrorResponse('Food not found', 404));
  }

  res.json({ success: true, message: 'Food deleted successfully' });
});

exports.getPopularFoods = asyncHandler(async (req, res, next) => {
  const foods = await Food.find({ isPopular: true, availability: true })
    .populate('category', 'name image')
    .sort({ rating: -1 })
    .limit(8)
    .lean();

  res.json({ success: true, data: foods });
});

exports.getRecommendedFoods = asyncHandler(async (req, res, next) => {
  const foods = await Food.find({ isRecommended: true, availability: true })
    .populate('category', 'name image')
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();

  res.json({ success: true, data: foods });
});

exports.getFoodsByCategory = asyncHandler(async (req, res, next) => {
  const foods = await Food.find({ category: req.params.categoryId, availability: true })
    .populate('category', 'name image')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: foods });
});