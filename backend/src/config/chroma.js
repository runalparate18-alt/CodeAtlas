const { ChromaClient } = require('chromadb');
const env = require('./env');

let clientInstance = null;

/**
 * Lazily initialize and return the ChromaDB HTTP client.
 */
function getChromaClient() {
  if (!clientInstance) {
    clientInstance = new ChromaClient({ path: env.chromaUrl });
  }
  return clientInstance;
}

/**
 * Get or create the CodeAtlas chunks collection in ChromaDB.
 * Embeddings are supplied explicitly via Gemini, so embeddingFunction is null.
 */
async function getCodeCollection() {
  const client = getChromaClient();
  return client.getOrCreateCollection({
    name: env.chromaCollection,
    embeddingFunction: null,
    metadata: { 'hnsw:space': 'cosine' },
  });
}

module.exports = { getChromaClient, getCodeCollection };
