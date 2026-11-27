const mongoose = require('mongoose');
const env = require('./env');

let memServer = null;

const connectDB = async () => {
  // If already connected, reuse existing mongoose connection (essential for serverless)
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let uri = env.MONGODB_URI;

  try {
    if (!uri) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('MONGODB_URI is required in production environment.');
      }
      console.log('ℹ️  No MONGODB_URI provided. Starting in-memory MongoDB server for development/testing...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memServer = await MongoMemoryServer.create();
      uri = memServer.getUri();
      console.log(`✅ In-memory MongoDB started at: ${uri}`);
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error(`❌ MongoDB connection error: ${err.message}`);
    // If external URI failed and we are in development, fallback to memory server
    if (env.NODE_ENV !== 'production' && !memServer) {
      console.log('🔄 Attempting fallback to in-memory MongoDB...');
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        memServer = await MongoMemoryServer.create();
        const fallbackUri = memServer.getUri();
        const fallbackConn = await mongoose.connect(fallbackUri);
        console.log(`✅ MongoDB Fallback Memory Server Connected: ${fallbackConn.connection.host}`);
        return fallbackConn;
      } catch (fallbackErr) {
        console.error(`❌ Fallback MongoDB connection also failed: ${fallbackErr.message}`);
        throw fallbackErr;
      }
    }
    throw err;
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (memServer) {
      await memServer.stop();
      memServer = null;
    }
    console.log('MongoDB disconnected successfully');
  } catch (err) {
    console.error('Error disconnecting MongoDB:', err);
  }
};

module.exports = { connectDB, disconnectDB };
