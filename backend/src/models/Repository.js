const mongoose = require('mongoose');

const repositorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    githubUrl: {
      type: String,
      required: [true, 'GitHub URL is required'],
      trim: true,
    },
    owner: {
      type: String,
      required: true,
      trim: true,
    },
    repositoryName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    defaultBranch: {
      type: String,
      default: 'main',
    },
    primaryLanguage: {
      type: String,
      default: 'Unknown',
    },
    status: {
      type: String,
      enum: ['pending', 'indexing', 'completed', 'failed'],
      default: 'pending',
      index: true,
    },
    totalFiles: {
      type: Number,
      default: 0,
      min: 0,
    },
    indexedFiles: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalChunks: {
      type: Number,
      default: 0,
      min: 0,
    },
    errorMessage: {
      type: String,
      default: '',
    },
    lastIndexedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate repository URLs per user while allowing different users to index the same public repo
repositorySchema.index({ userId: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model('Repository', repositorySchema);
