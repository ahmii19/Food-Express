const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
    },
  },
  { _id: false }
);

const chatSchema = new mongoose.Schema(
  {
    participants: {
      type: [participantSchema],
      validate: {
        validator: function (participants) {
          return participants.length >= 2;
        },
        message: 'Chat must have at least 2 participants',
      },
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
    },
    lastMessage: {
      type: String,
      trim: true,
      maxlength: [1000, 'Last message cannot exceed 1000 characters'],
    },
    lastMessageAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

chatSchema.index({ 'participants.user': 1 });
chatSchema.index({ restaurant: 1 });
chatSchema.index({ order: 1 });
chatSchema.index({ lastMessageAt: -1 });

module.exports = mongoose.model('Chat', chatSchema);
