const ErrorResponse = require('../utils/ErrorResponse');
const { saveFile, deleteFile } = require('../utils/imageUpload');
const Category = require('../models/Category');

const getCategories = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.active === 'true') {
      filter.isActive = true;
    }

    const categories = await Category.find(filter).sort({ name: 1 });

    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

const getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new ErrorResponse('Category not found', 404));
    }

    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const existing = await Category.findOne({ name: name?.toLowerCase() });
    if (existing) {
      return next(new ErrorResponse('Category already exists', 400));
    }

    const categoryData = { name, description };

    if (req.file) {
      const uploaded = await saveFile(req.file);
      categoryData.image = uploaded.url;
    }

    const category = await Category.create(categoryData);

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new ErrorResponse('Category not found', 404));
    }

    const { name, description, isActive } = req.body;

    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;
    if (isActive !== undefined) category.isActive = isActive;

    if (req.file) {
      if (category.image) {
        await deleteFile(category.image);
      }
      const uploaded = await saveFile(req.file);
      category.image = uploaded.url;
    }

    await category.save();

    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new ErrorResponse('Category not found', 404));
    }

    const Food = require('../models/Food');
    const foodCount = await Food.countDocuments({ category: category._id });
    if (foodCount > 0) {
      return next(new ErrorResponse(
        `Cannot delete category with ${foodCount} food items. Remove or reassign them first.`,
        400
      ));
    }

    if (category.image) {
      await deleteFile(category.image);
    }

    await category.deleteOne();

    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};