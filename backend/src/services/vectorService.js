const { getCodeCollection } = require('../config/chroma');
const AppError = require('../utils/AppError');

/**
 * Store chunk texts, embeddings, and metadata in ChromaDB.
 */
async function upsertChunks(chunks, embeddings) {
  if (!chunks.length) return;

  try {
    const collection = await getCodeCollection();
    await collection.upsert({
      ids: chunks.map((c) => c.chunkId),
      embeddings,
      documents: chunks.map((c) => c.text),
      metadatas: chunks.map((c) => c.metadata),
    });
  } catch (error) {
    throw new AppError(`ChromaDB upsert failed: ${error.message}`, 502);
  }
}

/**
 * Query top-k similar code chunks strictly scoped to a repositoryId.
 */
async function queryRepositoryChunks({ repositoryId, queryEmbedding, topK = 5 }) {
  try {
    const collection = await getCodeCollection();
    const results = await collection.query({
      queryEmbeddings: [queryEmbedding],
      nResults: topK,
      where: { repositoryId: String(repositoryId) },
    });

    const docs = results.documents?.[0] || [];
    const metas = results.metadatas?.[0] || [];
    const distances = results.distances?.[0] || [];

    return docs.map((text, idx) => ({
      text,
      metadata: metas[idx] || {},
      score: typeof distances[idx] === 'number' ? Number((1 - distances[idx]).toFixed(4)) : null,
    }));
  } catch (error) {
    throw new AppError(`Vector retrieval failed: ${error.message}`, 502);
  }
}

/**
 * Delete all vector chunks belonging to a repositoryId.
 */
async function deleteRepositoryChunks(repositoryId) {
  try {
    const collection = await getCodeCollection();
    await collection.delete({
      where: { repositoryId: String(repositoryId) },
    });
  } catch (error) {
    throw new AppError(`Failed to delete repository vectors: ${error.message}`, 502);
  }
}

module.exports = {
  upsertChunks,
  queryRepositoryChunks,
  deleteRepositoryChunks,
};
