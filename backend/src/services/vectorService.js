const env = require('../config/env');
const { getZillizClient } = require('../config/zilliz');
const AppError = require('../utils/AppError');

const OUTPUT_FIELDS = [
  'chunkId',
  'repositoryId',
  'filePath',
  'language',
  'chunkIndex',
  'startLine',
  'endLine',
  'text',
];

function sanitizeFilterValue(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Upsert code chunk vectors and metadata into Zilliz Cloud (Milvus).
 */
async function upsertChunks(chunks, embeddings) {
  if (!chunks.length) return;

  try {
    const client = getZillizClient();
    const data = chunks.map((chunk, idx) => {
      const meta = chunk.metadata || {};
      return {
        chunkId: String(chunk.chunkId),
        vector: embeddings[idx],
        text: String(chunk.text || ''),
        repositoryId: String(meta.repositoryId || ''),
        filePath: String(meta.filePath || ''),
        language: String(meta.language || 'text'),
        chunkIndex: Number(meta.chunkIndex ?? 0),
        startLine: Number(meta.startLine ?? 0),
        endLine: Number(meta.endLine ?? 0),
      };
    });

    await client.upsert({
      collection_name: env.zillizCollection,
      data,
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Zilliz upsert failed: ${error.message}`, 502);
  }
}

/**
 * Query top-k similar code chunks strictly scoped to a repositoryId.
 */
async function queryRepositoryChunks({ repositoryId, queryEmbedding, topK = 5 }) {
  try {
    const client = getZillizClient();
    const safeRepoId = sanitizeFilterValue(repositoryId);

    const response = await client.search({
      collection_name: env.zillizCollection,
      data: [queryEmbedding],
      limit: topK,
      filter: `repositoryId == "${safeRepoId}"`,
      output_fields: OUTPUT_FIELDS,
    });

    const hits = Array.isArray(response?.results) ? response.results : [];
    return hits.map((hit) => ({
      text: hit.text || '',
      metadata: {
        chunkId: hit.chunkId,
        repositoryId: hit.repositoryId,
        filePath: hit.filePath,
        language: hit.language,
        chunkIndex: hit.chunkIndex,
        startLine: hit.startLine || null,
        endLine: hit.endLine || null,
      },
      score: typeof hit.score === 'number' ? Number(hit.score.toFixed(4)) : null,
    }));
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Vector retrieval failed: ${error.message}`, 502);
  }
}

/**
 * Delete all vector chunks belonging to a repositoryId.
 */
async function deleteRepositoryChunks(repositoryId) {
  try {
    const client = getZillizClient();
    const safeRepoId = sanitizeFilterValue(repositoryId);

    await client.delete({
      collection_name: env.zillizCollection,
      filter: `repositoryId == "${safeRepoId}"`,
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Failed to delete repository vectors: ${error.message}`, 502);
  }
}

module.exports = {
  upsertChunks,
  queryRepositoryChunks,
  deleteRepositoryChunks,
};
