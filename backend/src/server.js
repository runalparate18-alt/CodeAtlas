const env = require('./config/env');
const { connectDB } = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    app.listen(env.port, () => {
      console.log(`CodeAtlas API listening on http://localhost:${env.port}`);
      console.log(`Swagger docs available at http://localhost:${env.port}/api/docs`);
    });
  } catch (error) {
    console.error('Failed to start CodeAtlas backend:', error.message);
    process.exit(1);
  }
}

startServer();
