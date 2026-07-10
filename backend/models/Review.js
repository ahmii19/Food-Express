const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    food: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      default: null,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  { timestamps: true }
);

reviewSchema.index({ food: 1 });
reviewSchema.index({ food: 1, user: 1 }, { unique: true });

reviewSchema.statics.calcAverageFoodRatings = async function (foodId) {
  const result = await this.aggregate([
    { $match: { food: foodId } },
    {
      $group: {
        _id: '$food',
        averageRating: { $avg: '$rating' },
        numRatings: { $sum: 1 },
      },
    },
  ]);

  if (result.length > 0) {
    await mongoose.model('Food').findByIdAndUpdate(foodId, {
      rating: Math.round(result[0].averageRating * 10) / 10,
      numberOfReviews: result[0].numRatings,
    });
  }
};

reviewSchema.post('save', function () {
  if (this.food) {
    this.constructor.calcAverageFoodRatings(this.food);
  }
});

reviewSchema.post('findOneAndDelete', function (doc) {
  if (doc && doc.food) {
    doc.constructor.calcAverageFoodRatings(doc.food);
  }
});

module.exports = mongoose.model('Review', reviewSchema);