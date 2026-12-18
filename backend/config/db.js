const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('[DB] MONGODB_URI is not set. Please configure backend/.env');
    return false;
  }

  try {
    await mongoose.connect(uri, {
      autoIndex: true,
    });
    console.log(`[DB] Connected to MongoDB Atlas (${mongoose.connection.name})`);
    return true;
  } catch (error) {
    console.error('[DB] MongoDB connection error:', error.message);
    return false;
  }
}

module.exports = connectDB;

