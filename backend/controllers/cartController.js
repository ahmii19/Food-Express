const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');
const Cart = require('../models/Cart');
const Food = require('../models/Food');

exports.getCart = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.food');

  if (!cart) {
    return res.status(200).json({ success: true, data: null });
  }

  res.status(200).json({ success: true, data: cart });
});

exports.addToCart = asyncHandler(async (req, res, next) => {
  const { foodId, quantity = 1 } = req.body;

  const food = await Food.findById(foodId);
  if (!food) {
    return next(new ErrorResponse('Food not found', 404));
  }

  if (!food.availability) {
    return next(new ErrorResponse('Food is not available', 400));
  }

  const finalPrice = food.discount > 0
    ? food.price - (food.price * food.discount) / 100
    : food.price;

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [],
      totalPrice: 0,
    });
  }

  const existingItemIndex = cart.items.findIndex(
    (item) => item.food.toString() === foodId
  );

  if (existingItemIndex > -1) {
    cart.items[existingItemIndex].quantity += quantity;
  } else {
    cart.items.push({
      food: food._id,
      quantity,
      price: finalPrice,
      name: food.name,
      image: food.image,
    });
  }

  await cart.save();

  await cart.populate('items.food');

  res.status(200).json({ success: true, data: cart });
});

exports.updateCartItem = asyncHandler(async (req, res, next) => {
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return next(new ErrorResponse('Cart not found', 404));
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.food.toString() === req.params.itemId
  );

  if (itemIndex === -1) {
    return next(new ErrorResponse('Item not found in cart', 404));
  }

  if (quantity <= 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    cart.items[itemIndex].quantity = quantity;
  }

  if (cart.items.length === 0) {
    await Cart.findByIdAndDelete(cart._id);
    return res.status(200).json({ success: true, data: null });
  }

  await cart.save();

  await cart.populate('items.food');

  res.status(200).json({ success: true, data: cart });
});

exports.removeCartItem = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return next(new ErrorResponse('Cart not found', 404));
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.food.toString() === req.params.itemId
  );

  if (itemIndex === -1) {
    return next(new ErrorResponse('Item not found in cart', 404));
  }

  cart.items.splice(itemIndex, 1);

  if (cart.items.length === 0) {
    await Cart.findByIdAndDelete(cart._id);
    return res.status(200).json({ success: true, data: null });
  }

  await cart.save();

  await cart.populate('items.food');

  res.status(200).json({ success: true, data: cart });
});

exports.clearCart = asyncHandler(async (req, res, next) => {
  await Cart.findOneAndDelete({ user: req.user._id });
  res.status(200).json({ success: true, data: null });
});