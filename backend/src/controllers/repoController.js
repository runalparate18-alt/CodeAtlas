const Repository = require('../models/Repository');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const SourceReference = require('../models/SourceReference');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { parseGitHubUrl } = require('../utils/urlParser');
const githubService = require('../services/githubService');
const vectorService = require('../services/vectorService');
const ragService = require('../services/ragService');

const addRepository = asyncHandler(async (req, res) => {
  const parsed = parseGitHubUrl(req.body.githubUrl);
  if (!parsed) {
    throw new AppError(
      'Invalid GitHub repository URL. Expected format: https://github.com/owner/repo',
      400
    );
  }

  const existing = await Repository.findOne({
    userId: req.user._id,
    slug: parsed.slug,
  });
  if (existing) {
    throw new AppError('This repository has already been added to your workspace.', 409);
  }

  const metadata = await githubService.fetchRepoMetadata(
    parsed.owner,
    parsed.repositoryName
  );

  if (metadata.isPrivate) {
    throw new AppError('Only public GitHub repositories are supported.', 400);
  }

  const repository = await Repository.create({
    userId: req.user._id,
    githubUrl: parsed.githubUrl,
    owner: metadata.owner,
    repositoryName: metadata.repositoryName,
    slug: metadata.slug,
    description: metadata.description,
    defaultBranch: metadata.defaultBranch,
    primaryLanguage: metadata.primaryLanguage,
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Repository added successfully.',
    data: { repository },
  });
});

const listRepositories = asyncHandler(async (req, res) => {
  const repositories = await Repository.find({ userId: req.user._id }).sort({
    updatedAt: -1,
  });
  res.status(200).json({
    success: true,
    data: { repositories },
  });
});

const getRepository = asyncHandler(async (req, res) => {
  const repository = await Repository.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!repository) {
    throw new AppError('Repository not found.', 404);
  }

  res.status(200).json({
    success: true,
    data: { repository },
  });
});

const indexRepository = asyncHandler(async (req, res) => {
  const repository = await Repository.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!repository) {
    throw new AppError('Repository not found.', 404);
  }

  const updated = await ragService.indexRepository(repository);

  res.status(200).json({
    success: true,
    message: 'Repository indexed successfully.',
    data: { repository: updated },
  });
});

const deleteRepository = asyncHandler(async (req, res) => {
  const repository = await Repository.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!repository) {
    throw new AppError('Repository not found.', 404);
  }

  // Clean up vectors (best-effort if ChromaDB is reachable) and MongoDB records
  try {
    await vectorService.deleteRepositoryChunks(repository._id);
  } catch {
    // Allow deletion to proceed if vector store has no chunks yet
  }

  await Promise.all([
    SourceReference.deleteMany({ repositoryId: repository._id, userId: req.user._id }),
    Message.deleteMany({ repositoryId: repository._id, userId: req.user._id }),
    Chat.deleteMany({ repositoryId: repository._id, userId: req.user._id }),
    Repository.deleteOne({ _id: repository._id, userId: req.user._id }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Repository and associated data deleted successfully.',
  });
});

module.exports = {
  addRepository,
  listRepositories,
  getRepository,
  indexRepository,
  deleteRepository,
};
