const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    repositoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Repository',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'Repository Conversation',
      maxlength: [200, 'Chat title cannot exceed 200 characters'],
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

chatSchema.index({ userId: 1, repositoryId: 1, lastMessageAt: -1 });

module.exports = mongoose.model('Chat', chatSchema);
