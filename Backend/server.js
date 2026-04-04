require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

console.log('\n╔══════════════════════════════════════════════════════════════╗');
console.log('║          LOST & FOUND - Backend Starting                    ║');
console.log('╚══════════════════════════════════════════════════════════════╝\n');

console.log('📋 Configuration:');
console.log(`   Environment: ${NODE_ENV}`);
console.log(`   Port: ${PORT}`);
console.log(`   Node Version: ${process.version}`);
console.log(`   Database: ${process.env.MONGO_URI ? 'Configured ✅' : 'Missing ❌'}`);
console.log(`   JWT Secret: ${process.env.JWT_SECRET ? 'Configured ✅' : 'Missing ❌'}`);
console.log(`   ImageKit: ${process.env.PUBLIC_KEY ? 'Configured ✅' : 'Missing ❌'}\n`);

// Connect to database and start server
connectDB()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`✅ Server is running on http://localhost:${PORT}`);
      console.log('\n📍 Available Endpoints:');
      console.log('   POST   /api/auth/register');
      console.log('   POST   /api/auth/login');
      console.log('   POST   /api/auth/logout');
      console.log('   GET    /api/items/stats');
      console.log('   GET    /api/items/lost');
      console.log('   POST   /api/items/lost (with file upload)');
      console.log('   GET    /api/items/found');
      console.log('   POST   /api/items/found (with file upload)');
      console.log('   GET    /api/items/matches');
      console.log('   PATCH  /api/items/:id/resolve');
      console.log('   GET    /api/health\n');
      console.log('💡 Frontend connect to: http://localhost:5173 or http://localhost:5174');
      console.log('⚠️  CORS enabled for: localhost:5173, localhost:5174, localhost:3000\n');
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('\n⚠️  SIGTERM signal received: closing HTTP server');
      server.close(() => {
        console.log('✅ HTTP server closed');
        process.exit(0);
      });
    });
  })
  .catch((err) => {
    console.error('\n❌ Critical Error: Failed to start server');
    console.error(err);
    process.exit(1);
  });
