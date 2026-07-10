const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },
    type: {
      type: String,
      required: [true, 'Notification type is required'],
      enum: {
        values: ['order', 'payment', 'system', 'promo', 'review'],
        message: 'Type must be one of: order, payment, system, promo, review',
      },
    },
    relatedTo: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'relatedModel',
    },
    relatedModel: {
      type: String,
      enum: ['Order', 'Payment', 'Restaurant', 'User', 'Coupon'],
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ user: 1, isRead: 1 });
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });

notificationSchema.statics.markAsRead = async function (notificationIds) {
  return this.updateMany(
    { _id: { $in: notificationIds } },
    { isRead: true }
  );
};

notificationSchema.statics.markAllAsRead = async function (userId) {
  return this.updateMany({ user: userId, isRead: false }, { isRead: true });
};

module.exports = mongoose.model('Notification', notificationSchema);
