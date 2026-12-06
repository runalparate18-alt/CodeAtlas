const Repository = require('../models/Repository');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const SourceReference = require('../models/SourceReference');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const ragService = require('../services/ragService');

const askQuestion = asyncHandler(async (req, res) => {
  const { repositoryId, question, chatId } = req.body;

  const repository = await Repository.findOne({
    _id: repositoryId,
    userId: req.user._id,
  });

  if (!repository) {
    throw new AppError('Repository not found.', 404);
  }

  let chat = null;
  if (chatId) {
    chat = await Chat.findOne({
      _id: chatId,
      userId: req.user._id,
      repositoryId: repository._id,
    });
    if (!chat) {
      throw new AppError('Chat session not found.', 404);
    }
  } else {
    chat = await Chat.create({
      userId: req.user._id,
      repositoryId: repository._id,
      title: question.slice(0, 120),
      lastMessageAt: new Date(),
    });
  }

  const ragResult = await ragService.answerQuestion({ repository, question });

  const userMessage = await Message.create({
    chatId: chat._id,
    userId: req.user._id,
    repositoryId: repository._id,
    role: 'user',
    content: question,
  });

  const assistantMessage = await Message.create({
    chatId: chat._id,
    userId: req.user._id,
    repositoryId: repository._id,
    role: 'assistant',
    content: ragResult.answer,
    insufficientContext: ragResult.insufficientContext,
  });

  let savedSources = [];
  if (ragResult.sources.length > 0) {
    savedSources = await SourceReference.insertMany(
      ragResult.sources.map((src) => ({
        messageId: assistantMessage._id,
        repositoryId: repository._id,
        userId: req.user._id,
        chunkId: src.chunkId,
        filePath: src.filePath,
        language: src.language,
        chunkIndex: src.chunkIndex,
        startLine: src.startLine,
        endLine: src.endLine,
        snippet: src.snippet,
        score: src.score,
      }))
    );
  }

  chat.lastMessageAt = new Date();
  await chat.save();

  res.status(200).json({
    success: true,
    data: {
      chatId: chat._id,
      userMessage,
      assistantMessage,
      sources: savedSources,
      insufficientContext: ragResult.insufficientContext,
    },
  });
});

const getRepositoryChatHistory = asyncHandler(async (req, res) => {
  const { repositoryId } = req.params;

  const repository = await Repository.findOne({
    _id: repositoryId,
    userId: req.user._id,
  });

  if (!repository) {
    throw new AppError('Repository not found.', 404);
  }

  const chats = await Chat.find({
    userId: req.user._id,
    repositoryId: repository._id,
  }).sort({ lastMessageAt: -1 });

  const messages = await Message.find({
    userId: req.user._id,
    repositoryId: repository._id,
  }).sort({ createdAt: 1 });

  const assistantMsgIds = messages
    .filter((m) => m.role === 'assistant')
    .map((m) => m._id);

  const sources = await SourceReference.find({
    userId: req.user._id,
    messageId: { $in: assistantMsgIds },
  });

  const sourcesByMessage = sources.reduce((acc, src) => {
    const key = String(src.messageId);
    if (!acc[key]) acc[key] = [];
    acc[key].push(src);
    return acc;
  }, {});

  const enrichedMessages = messages.map((msg) => ({
    ...msg.toObject(),
    sources: sourcesByMessage[String(msg._id)] || [],
  }));

  res.status(200).json({
    success: true,
    data: {
      repository,
      chats,
      messages: enrichedMessages,
    },
  });
});

const listAllUserChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({ userId: req.user._id })
    .populate('repositoryId', 'slug owner repositoryName')
    .sort({ lastMessageAt: -1 });

  res.status(200).json({
    success: true,
    data: { chats },
  });
});

module.exports = {
  askQuestion,
  getRepositoryChatHistory,
  listAllUserChats,
};
