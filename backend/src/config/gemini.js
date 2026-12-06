const { GoogleGenAI } = require('@google/genai');
const env = require('./env');
const AppError = require('../utils/AppError');

let geminiInstance = null;

/**
 * Lazily initialize and return the Google GenAI client.
 */
function getGeminiClient() {
  if (!env.geminiApiKey) {
    throw new AppError(
      'GEMINI_API_KEY is not configured in environment variables.',
      503
    );
  }
  if (!geminiInstance) {
    geminiInstance = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return geminiInstance;
}

module.exports = { getGeminiClient };
