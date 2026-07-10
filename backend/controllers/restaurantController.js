const ErrorResponse = require('../utils/ErrorResponse');
const { saveFile, saveFiles, deleteFile } = require('../utils/imageUpload');
const paginate = require('../utils/pagination');
const Restaurant = require('../models/Restaurant');
const Food = require('../models/Food');
const Order = require('../models/Order');
const Review = require('../models/Review');

const getRestaurants = async (req, res, next) => {
  try {
    const { page, limit, search, cuisine, sort, lat, lng } = req.query;
    const filter = { isApproved: true };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { cuisine: { $regex: search, $options: 'i' } },
      ];
    }

    if (cuisine) {
      filter.cuisine = { $in: cuisine.split(',').map((c) => c.trim()) };
    }

    let query = Restaurant.find(filter).populate('owner', 'name email phone');

    if (sort === 'rating') {
      query = query.sort({ rating: -1 });
    } else if (sort === 'deliveryFee') {
      query = query.sort({ deliveryFee: 1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const result = await paginate(query, page, limit);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id)
      .populate('owner', 'name email phone');

    if (!restaurant) {
      return next(new ErrorResponse('Restaurant not found', 404));
    }

    const foods = await Food.find({ restaurant: restaurant._id, availability: true })
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: { restaurant, foods } });
  } catch (error) {
    next(error);
  }
};

const getTopRated = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 6;
    const restaurants = await Restaurant.find({ isApproved: true })
      .populate('owner', 'name')
      .sort({ rating: -1 })
      .limit(limit);

    res.status(200).json({ success: true, data: restaurants });
  } catch (error) {
    next(error);
  }
};

const createRestaurant = async (req, res, next) => {
  try {
    const existing = await Restaurant.findOne({ owner: req.user._id });
    if (existing) {
      return next(new ErrorResponse('You already own a restaurant', 400));
    }

    const { name, description, cuisine, address, contactPhone, contactEmail, openingHours, deliveryFee, minOrder, estimatedTime } = req.body;

    const restaurantData = {
      owner: req.user._id,
      name,
      description,
      cuisine: typeof cuisine === 'string' ? cuisine.split(',').map((c) => c.trim()) : cuisine,
      address,
      contactPhone,
      contactEmail,
      openingHours,
      deliveryFee,
      minOrder,
      estimatedTime,
    };

    const files = req.files || {};
    if (files.logo) {
      const uploaded = await saveFile(files.logo[0]);
      restaurantData.logo = uploaded.url;
    }
    if (files.banner) {
      const uploaded = await saveFile(files.banner[0]);
      restaurantData.banner = uploaded.url;
    }

    const restaurant = await Restaurant.create(restaurantData);

    res.status(201).json({ success: true, data: restaurant });
  } catch (error) {
    next(error);
  }
};

const updateRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return next(new ErrorResponse('Restaurant not found', 404));
    }

    if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to update this restaurant', 403));
    }

    const { name, description, cuisine, address, contactPhone, contactEmail, openingHours, deliveryFee, minOrder, estimatedTime } = req.body;

    if (name !== undefined) restaurant.name = name;
    if (description !== undefined) restaurant.description = description;
    if (cuisine !== undefined) restaurant.cuisine = typeof cuisine === 'string' ? cuisine.split(',').map((c) => c.trim()) : cuisine;
    if (address !== undefined) restaurant.address = address;
    if (contactPhone !== undefined) restaurant.contactPhone = contactPhone;
    if (contactEmail !== undefined) restaurant.contactEmail = contactEmail;
    if (openingHours !== undefined) restaurant.openingHours = openingHours;
    if (deliveryFee !== undefined) restaurant.deliveryFee = deliveryFee;
    if (minOrder !== undefined) restaurant.minOrder = minOrder;
    if (estimatedTime !== undefined) restaurant.estimatedTime = estimatedTime;

    const files = req.files || {};
    if (files.logo) {
      if (restaurant.logo) await deleteFile(restaurant.logo);
      const uploaded = await saveFile(files.logo[0]);
      restaurant.logo = uploaded.url;
    }
    if (files.banner) {
      if (restaurant.banner) await deleteFile(restaurant.banner);
      const uploaded = await saveFile(files.banner[0]);
      restaurant.banner = uploaded.url;
    }

    await restaurant.save();

    res.status(200).json({ success: true, data: restaurant });
  } catch (error) {
    next(error);
  }
};

const getMyRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id })
      .populate('owner', 'name email phone');

    if (!restaurant) {
      return next(new ErrorResponse('You do not own a restaurant', 404));
    }

    const foods = await Food.find({ restaurant: restaurant._id })
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: { restaurant, foods } });
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['open', 'closed', 'busy'];

    if (!validStatuses.includes(status)) {
      return next(new ErrorResponse('Status must be open, closed, or busy', 400));
    }

    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return next(new ErrorResponse('Restaurant not found', 404));
    }

    restaurant.status = status;
    await restaurant.save();

    res.status(200).json({ success: true, data: restaurant });
  } catch (error) {
    next(error);
  }
};

const getRestaurantOrders = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return next(new ErrorResponse('Restaurant not found', 404));
    }

    const { page, limit, status } = req.query;
    const filter = { restaurant: restaurant._id };

    if (status) {
      filter.status = status;
    }

    const query = Order.find(filter)
      .populate('user', 'name phone email')
      .populate('rider', 'name phone')
      .sort({ createdAt: -1 });

    const result = await paginate(query, page, limit);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getSalesChart = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return next(new ErrorResponse('Restaurant not found', 404));
    }

    const year = parseInt(req.query.year) || new Date().getFullYear();

    const sales = await Order.aggregate([
      {
        $match: {
          restaurant: restaurant._id,
          status: { $in: ['delivered', 'completed'] },
          createdAt: {
            $gte: new Date(year, 0, 1),
            $lte: new Date(year, 11, 31, 23, 59, 59),
          },
        },
      },
      {
        $group: {
          _id: { $month: '$createdAt' },
          totalSales: { $sum: '$totalPrice' },
          totalOrders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const months = Array.from({ length: 12 }, (_, i) => {
      const monthData = sales.find((s) => s._id === i + 1);
      return {
        month: i + 1,
        totalSales: monthData ? monthData.totalSales : 0,
        totalOrders: monthData ? monthData.totalOrders : 0,
      };
    });

    res.status(200).json({ success: true, data: months });
  } catch (error) {
    next(error);
  }
};

const getPopularFoods = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return next(new ErrorResponse('Restaurant not found', 404));
    }

    const popularFoods = await Order.aggregate([
      { $match: { restaurant: restaurant._id, status: { $in: ['delivered', 'completed'] } } },
      { $unwind: '$orderItems' },
      {
        $group: {
          _id: '$orderItems.food',
          name: { $first: '$orderItems.name' },
          totalQuantity: { $sum: '$orderItems.quantity' },
          totalRevenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } },
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({ success: true, data: popularFoods });
  } catch (error) {
    next(error);
  }
};

const approveRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { isApproved: true, isActive: true },
      { new: true }
    );

    if (!restaurant) {
      return next(new ErrorResponse('Restaurant not found', 404));
    }

    res.status(200).json({ success: true, data: restaurant });
  } catch (error) {
    next(error);
  }
};

const deleteRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return next(new ErrorResponse('Restaurant not found', 404));
    }

    await Food.deleteMany({ restaurant: restaurant._id });

    await restaurant.deleteOne();

    res.status(200).json({ success: true, message: 'Restaurant deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
  deleteRestaurant,
};