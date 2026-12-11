const env = require('../config/env');
const { getGeminiClient } = require('../config/gemini');
const Repository = require('../models/Repository');
const AppError = require('../utils/AppError');
const githubService = require('./githubService');
const codeProcessor = require('./codeProcessor');
const embeddingService = require('./embeddingService');
const vectorService = require('./vectorService');

const EMBED_BATCH_SIZE = 5;

/**
 * Fetch, filter, chunk, embed, and store a repository in ChromaDB.
 */
async function indexRepository(repository) {
  const isResume = repository.status === 'failed';
  repository.status = 'indexing';
  repository.errorMessage = '';
  await repository.save();

  try {
    const tree = await githubService.fetchRepoTree(
      repository.owner,
      repository.repositoryName,
      repository.defaultBranch
    );

    const eligibleFiles = codeProcessor.filterSupportedFiles(tree);
    repository.totalFiles = eligibleFiles.length;
    repository.indexedFiles = 0;
    await repository.save();

    if (eligibleFiles.length === 0) {
      throw new AppError('No supported source files found in repository.', 400);
    }

    const allChunks = [];
    let processedFiles = 0;

    for (const fileItem of eligibleFiles) {
      const content = await githubService.fetchFileContent(
        repository.owner,
        repository.repositoryName,
        fileItem.path,
        repository.defaultBranch
      );

      const fileChunks = codeProcessor.chunkFileContent({
        repositoryId: repository._id,
        filePath: fileItem.path,
        content,
      });

      allChunks.push(...fileChunks);
      processedFiles += 1;
    }

    // Only clear prior vectors on a fresh index; on failed resume, deterministic chunkIds upsert idempotently
    if (!isResume) {
      await vectorService.deleteRepositoryChunks(repository._id);
    }

    let storedChunks = 0;
    for (let i = 0; i < allChunks.length; i += EMBED_BATCH_SIZE) {
      const batch = allChunks.slice(i, i + EMBED_BATCH_SIZE);
      const vectors = await embeddingService.embedTexts(batch.map((c) => c.text));
      await vectorService.upsertChunks(batch, vectors);
      storedChunks += batch.length;
      repository.totalChunks = storedChunks;
      await repository.save();
    }

    repository.status = 'completed';
    repository.indexedFiles = processedFiles;
    repository.totalChunks = storedChunks;
    repository.lastIndexedAt = new Date();
    await repository.save();

    return repository;
  } catch (error) {
    repository.status = 'failed';
    repository.errorMessage = error.message || 'Repository indexing failed.';
    await repository.save();
    throw error;
  }
}

/**
 * Answer a natural-language question using RAG (embed -> retrieve -> Gemini).
 */
async function answerQuestion({ repository, question }) {
  if (repository.status !== 'completed') {
    throw new AppError(
      'Repository must finish indexing before asking questions.',
      400
    );
  }

  const queryVector = await embeddingService.embedQuery(question);
  const retrievedChunks = await vectorService.queryRepositoryChunks({
    repositoryId: repository._id,
    queryEmbedding: queryVector,
    topK: 5,
  });

  if (!retrievedChunks || retrievedChunks.length === 0) {
    return {
      answer:
        'I could not find relevant code chunks in this repository to answer that question reliably.',
      insufficientContext: true,
      sources: [],
    };
  }

  const contextBlock = retrievedChunks
    .map((chunk, idx) => {
      const meta = chunk.metadata || {};
      const linesLabel =
        meta.startLine && meta.endLine ? ` (L${meta.startLine}-${meta.endLine})` : '';
      return `--- Source ${idx + 1}: ${meta.filePath || 'unknown'}${linesLabel} ---\n${chunk.text}`;
    })
    .join('\n\n');

  const prompt = [
    `You are CodeAtlas, an AI assistant answering questions strictly from the repository "${repository.slug}".`,
    'Rules:',
    '1. Answer ONLY using the provided code context below.',
    '2. Cite exact file paths and symbols you observed in the context.',
    '3. If the provided context does not contain enough information, clearly state that the retrieved context is insufficient instead of guessing.',
    '',
    'Code Context:',
    contextBlock,
    '',
    `User Question: ${question}`,
  ].join('\n');

  const ai = getGeminiClient();
  let answerText = '';

  try {
    const response = await ai.models.generateContent({
      model: env.geminiChatModel,
      contents: prompt,
    });
    answerText = response?.text?.trim() || '';
  } catch (error) {
    throw new AppError(`Gemini answer generation failed: ${error.message}`, 502);
  }

  if (!answerText) {
    throw new AppError('Gemini returned an empty response.', 502);
  }

  const sources = retrievedChunks.map((chunk) => ({
    chunkId: chunk.metadata?.chunkId || `${repository._id}:chunk`,
    filePath: chunk.metadata?.filePath || 'unknown',
    language: chunk.metadata?.language || 'text',
    chunkIndex: chunk.metadata?.chunkIndex ?? 0,
    startLine: chunk.metadata?.startLine ?? null,
    endLine: chunk.metadata?.endLine ?? null,
    snippet: chunk.text,
    score: chunk.score,
  }));

  return {
    answer: answerText,
    insufficientContext: false,
    sources,
  };
}

module.exports = {
  indexRepository,
  answerQuestion,
};
