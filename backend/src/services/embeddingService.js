const env = require('../config/env');
const { getGeminiClient } = require('../config/gemini');
const AppError = require('../utils/AppError');

/**
 * Generate an embedding vector for a single query string.
 */
async function embedQuery(text) {
  const vectors = await embedTexts([text]);
  return vectors[0];
}

/**
 * Generate embedding vectors for an array of text chunks using Gemini.
 */
async function embedTexts(texts) {
  if (!Array.isArray(texts) || texts.length === 0) {
    return [];
  }

  const ai = getGeminiClient();
  const vectors = [];

  try {
    for (const content of texts) {
      const response = await ai.models.embedContent({
        model: env.geminiEmbeddingModel,
        contents: content,
      });

      const values =
        response?.embedding?.values ||
        response?.embeddings?.[0]?.values ||
        null;

      if (!Array.isArray(values) || values.length === 0) {
        throw new Error('Empty embedding vector returned from Gemini API.');
      }

      vectors.push(values);
    }
    return vectors;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Embedding generation failed: ${error.message}`, 502);
  }
}

module.exports = { embedQuery, embedTexts };
