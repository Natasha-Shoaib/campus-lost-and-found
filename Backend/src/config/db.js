const mongoose = require('mongoose');

async function connectDB() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is not set');
    }

    // Extract database name from URI for logging
    const dbName = process.env.MONGO_URI.split('/').pop()?.split('?')[0] || 'unknown';

    await mongoose.connect(process.env.MONGO_URI, {
      retryWrites: true,
      writeConcern: { w: 'majority' },
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log('✅ MongoDB Connected Successfully');
    console.log(`   Database: ${dbName}`);
    console.log(`   Status: ${mongoose.connection.readyState === 1 ? 'Ready' : 'Connecting'}`);
    
    // Connection event listeners
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });

    return true;
  } catch (err) {
    console.error('❌ Database connection failed:', {
      message: err.message,
      code: err.code,
      details: err.message.includes('authentication') ? 'Check your credentials' : 'Check your connection string'
    });
    process.exit(1);
  }
}

module.exports = connectDB;