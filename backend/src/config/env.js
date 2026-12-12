const dotenv = require('dotenv');

dotenv.config();

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/codeatlas',
  jwtSecret: process.env.JWT_SECRET || 'dev_fallback_jwt_secret_change_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiChatModel: process.env.GEMINI_CHAT_MODEL || 'gemini-3.5-flash-lite',
  geminiEmbeddingModel: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',
  chromaUrl: process.env.CHROMA_URL || 'http://localhost:8000',
  chromaCollection: process.env.CHROMA_COLLECTION || 'codeatlas_chunks',
  zillizUri: process.env.ZILLIZ_URI || '',
  zillizToken: process.env.ZILLIZ_TOKEN || '',
  zillizCollection: process.env.ZILLIZ_COLLECTION || 'codeatlas_chunks',
  githubToken: process.env.GITHUB_TOKEN || '',
};

module.exports = env;
