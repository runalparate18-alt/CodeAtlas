const mongoose = require('mongoose');
const env = require('./env');

/**
 * Connect to MongoDB using Mongoose with resilient Atlas-compatible options.
 */
async function connectDB(uri = env.mongoUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const conn = await mongoose.connect(uri, {
    family: 4,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
  });
  return conn.connection;
}

module.exports = { connectDB };
