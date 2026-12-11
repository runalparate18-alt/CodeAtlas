const env = require('../config/env');
const { getGeminiClient } = require('../config/gemini');
const AppError = require('../utils/AppError');

const DEFAULT_BATCH_SIZE = Number(process.env.EMBED_BATCH_SIZE) || 5;
const DEFAULT_BATCH_DELAY_MS = Number(process.env.EMBED_BATCH_DELAY_MS) || 1200;
const DEFAULT_MAX_RETRIES = Number(process.env.EMBED_MAX_RETRIES) || 4;
const DEFAULT_BASE_RETRY_DELAY_MS = Number(process.env.EMBED_BASE_RETRY_DELAY_MS) || 2000;

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(error) {
  return (
    error?.status ||
    error?.statusCode ||
    error?.error?.code ||
    error?.response?.status ||
    null
  );
}

function isRetryableError(error) {
  const status = getErrorStatus(error);
  if (status === 429 || status === 503) return true;
  const msg = String(error?.message || '');
  return /429|RESOURCE_EXHAUSTED|503|UNAVAILABLE/i.test(msg);
}

/**
 * Extract retryDelay in milliseconds from Gemini API error details or message.
 */
function parseRetryDelayMs(error) {
  const msg = String(error?.message || '');
  const jsonMatch = msg.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (jsonMatch) {
    return Math.ceil(Number(jsonMatch[1]) * 1000);
  }
  const textMatch = msg.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
  if (textMatch) {
    return Math.ceil(Number(textMatch[1]) * 1000);
  }
  return null;
}

/**
 * Generate an embedding vector for a single query string.
 */
async function embedQuery(text, options = {}) {
  const vectors = await embedTexts([text], { ...options, batchDelayMs: 0 });
  return vectors[0];
}

/**
 * Embed a single text with exponential backoff and retryDelay support.
 */
async function embedSingleWithRetry(ai, content, options = {}) {
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const baseRetryDelayMs = options.baseRetryDelayMs ?? DEFAULT_BASE_RETRY_DELAY_MS;
  const sleep = options.sleep || defaultSleep;

  let attempt = 0;
  while (true) {
    try {
      const response = await ai.models.embedContent({
        model: env.geminiEmbeddingModel,
        contents: content,
      });

      const values =
        response?.embedding?.values ||
        response?.embeddings?.[0]?.values ||
        null;

      if (!Array.isArray(values) || values.length === 0) {
        throw new AppError('Empty embedding vector returned from Gemini API.', 502);
      }

      return values;
    } catch (error) {
      if (error instanceof AppError && error.statusCode !== 429 && error.statusCode !== 503) {
        throw error;
      }

      const retryable = isRetryableError(error);
      if (!retryable || attempt >= maxRetries) {
        const status = getErrorStatus(error);
        if (status === 429 || /RESOURCE_EXHAUSTED|429/i.test(String(error?.message || ''))) {
          throw new AppError(
            'Gemini embedding rate limit exceeded (HTTP 429). Please wait a minute and retry indexing.',
            429
          );
        }
        throw new AppError(`Embedding generation failed: ${error.message}`, 502);
      }

      const apiDelayMs = parseRetryDelayMs(error);
      const backoffMs = baseRetryDelayMs * Math.pow(2, attempt);
      const waitMs = Math.max(apiDelayMs || 0, backoffMs);

      attempt += 1;
      await sleep(waitMs);
    }
  }
}

/**
 * Generate embedding vectors for an array of text chunks using rate-limit-aware batching.
 */
async function embedTexts(texts, options = {}) {
  if (!Array.isArray(texts) || texts.length === 0) {
    return [];
  }

  const batchSize = Math.max(1, options.batchSize ?? DEFAULT_BATCH_SIZE);
  const batchDelayMs = Math.max(0, options.batchDelayMs ?? DEFAULT_BATCH_DELAY_MS);
  const sleep = options.sleep || defaultSleep;
  const ai = getGeminiClient();
  const vectors = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    for (const content of batch) {
      const vec = await embedSingleWithRetry(ai, content, options);
      vectors.push(vec);
    }

    const hasMoreBatches = i + batchSize < texts.length;
    if (hasMoreBatches && batchDelayMs > 0) {
      await sleep(batchDelayMs);
    }
  }

  return vectors;
}

module.exports = {
  embedQuery,
  embedTexts,
  isRetryableError,
  parseRetryDelayMs,
};
