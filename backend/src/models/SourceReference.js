const mongoose = require('mongoose');

const sourceReferenceSchema = new mongoose.Schema(
  {
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      required: true,
      index: true,
    },
    repositoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Repository',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    chunkId: {
      type: String,
      required: true,
    },
    filePath: {
      type: String,
      required: true,
      trim: true,
    },
    language: {
      type: String,
      default: 'text',
    },
    chunkIndex: {
      type: Number,
      default: 0,
    },
    startLine: {
      type: Number,
      default: null,
    },
    endLine: {
      type: Number,
      default: null,
    },
    snippet: {
      type: String,
      default: '',
    },
    score: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SourceReference', sourceReferenceSchema);
