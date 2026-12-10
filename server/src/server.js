require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const mongoose = require('mongoose');

const port = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  await new Promise((resolve, reject) => {
    const server = app.listen(port, resolve);
    server.once('error', reject);
  });
  console.log(`Server listening on port ${port}`);
}

startServer().catch(async (err) => {
  console.error('Server startup failed:', err);

  try {
    await mongoose.disconnect();
  } catch (disconnectErr) {
    console.error('Failed to disconnect MongoDB after startup error:', disconnectErr);
  }

  process.exitCode = 1;
});
