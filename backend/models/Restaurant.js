const mongoose = require('mongoose');

const openingHoursSchema = new mongoose.Schema(
  {
    open: {
      type: String,
      required: [true, 'Opening time is required'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Use HH:MM format'],
    },
    close: {
      type: String,
      required: [true, 'Closing time is required'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Use HH:MM format'],
    },
  },
  { _id: false }
);

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    zip: { type: String, required: true, trim: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false }
);

const restaurantSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
    },
    name: {
      type: String,
      required: [true, 'Restaurant name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    cuisine: {
      type: [String],
      default: [],
      validate: {
        validator: function (cuisines) {
          return cuisines.length > 0;
        },
        message: 'At least one cuisine type is required',
      },
    },
    logo: {
      type: String,
      default: '',
    },
    banner: {
      type: String,
      default: '',
    },
    address: {
      type: addressSchema,
      required: [true, 'Address is required'],
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    openingHours: {
      type: openingHoursSchema,
      required: [true, 'Opening hours are required'],
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: [0, 'Delivery fee cannot be negative'],
    },
    minOrder: {
      type: Number,
      default: 0,
      min: [0, 'Minimum order cannot be negative'],
    },
    estimatedTime: {
      type: String,
      default: '30-45 min',
      trim: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5'],
    },
    totalRatings: {
      type: Number,
      default: 0,
      min: [0, 'Total ratings cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: false,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'closed', 'busy'],
        message: 'Status must be open, closed, or busy',
      },
      default: 'open',
    },
    menu: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

restaurantSchema.index({ name: 'text', cuisine: 'text' });
restaurantSchema.index({ 'address.lat': 1, 'address.lng': 1 });
restaurantSchema.index({ owner: 1 });
restaurantSchema.index({ cuisine: 1 });
restaurantSchema.index({ isActive: 1, isApproved: 1 });
restaurantSchema.index({ status: 1 });
restaurantSchema.index({ rating: -1 });

restaurantSchema.index({
  'address.lng': 1,
  'address.lat': 1,
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
