const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const authRoutes = require('./routes/auth.routes');
const itemRoutes = require('./routes/item.routes');
const messageRoutes = require('./routes/message.routes');
const adminRoutes = require('./routes/admin.routes');
const notificationRoutes = require('./routes/notification.routes');
const claimRoutes = require('./routes/claim.routes');

const app = express();

// ── Middleware ──────────────────────────────────────────────────────────────
// Dynamic CORS configuration to support multiple frontend ports
const clientUrls = process.env.CLIENT_URLS 
  ? process.env.CLIENT_URLS.split(',').map(url => url.trim())
  : [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:3000',
      process.env.CLIENT_URL
    ].filter(Boolean);

console.log('✅ CORS Origins allowed:', clientUrls);

app.use(cors({
  origin: clientUrls,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
  maxAge: 3600,
}));

// ── Security Headers ──────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('X-XSS-Protection', '1; mode=block');
  res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── Request Logging ──────────────────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  console.log(`\n[${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log('Request body:', req.body);
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const color = res.statusCode < 400 ? '✅' : res.statusCode < 500 ? '⚠️' : '❌';
    console.log(`${color} ${res.statusCode} - ${duration}ms`);
  });
  
  next();
});

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes); // BUG FIX: was '/api/auth' and 'itemRotes' (typo)
app.use('/api/messages', messageRoutes); // Add message routes
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes); // Add notification routes
app.use('/api/claims', claimRoutes); // Add claim routes
// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Lost & Found API is running' });
});

// ── 404 handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  console.warn(`🚨 404 Not Found: ${req.method} ${req.path}`);
  res.status(404).json({ 
    success: false, 
    message: 'Route not found',
    endpoint: `${req.method} ${req.path}`,
    availableEndpoints: [
      'POST /api/auth/register',
      'POST /api/auth/login',
      'POST /api/auth/logout',
      'GET /api/items/stats',
      'GET /api/items/lost',
      'POST /api/items/lost',
      'GET /api/items/found',
      'POST /api/items/found',
      'GET /api/items/matches',
      'PATCH /api/items/:id/resolve',
      'GET /api/health'
    ]
  });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : 'Hidden in production',
    path: req.path,
    method: req.method,
  });

  const statusCode = err.statusCode || err.status || 500;
  const isDevelopment = process.env.NODE_ENV === 'development';

  res.status(statusCode).json({
    success: false,
    message: isDevelopment ? err.message : 'Internal server error',
    ...(isDevelopment && { error: err.stack })
  });
});

module.exports = app;