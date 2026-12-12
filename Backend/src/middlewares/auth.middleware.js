const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');

async function authMiddleware(req, res, next) {
  try {
    // Support both Authorization header (Bearer token) and cookie
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      console.warn(`⚠️ 401 Unauthorized: No token provided for ${req.method} ${req.path}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. No token provided.',
        code: 'NO_TOKEN'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    const user = await userModel.findById(decoded.userId).select('-password');

    if (!user) {
      console.warn(`⚠️ 401 User not found: ID=${decoded.userId}`);
      return res.status(401).json({ 
        success: false, 
        message: 'User not found.',
        code: 'USER_NOT_FOUND'
      });
    }
        if (user.blocked) {
      console.warn(`⚠️ 403 Blocked user: ${user.collegeId}`);
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked.',
        code: 'USER_BLOCKED'
      });
    }

    req.user = user;
    req.userId = decoded.userId;
    console.log(`✅ Auth verified for user: ${user.collegeId}`);
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      console.warn(`⚠️ 401 Token expired for ${req.method} ${req.path}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired. Please log in again.',
        code: 'TOKEN_EXPIRED'
      });
    }
    if (err.name === 'JsonWebTokenError') {
      console.warn(`⚠️ 401 Invalid token: ${err.message}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token.',
        code: 'INVALID_TOKEN'
      });
    }
    console.error(`❌ Auth middleware error: ${err.message}`);
    return res.status(500).json({ 
      success: false, 
      message: 'Authentication error',
      code: 'AUTH_ERROR'
    });
  }
}

function isAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required.',
      code: 'NOT_ADMIN'
    });
  }
  next();
}

module.exports = authMiddleware;
module.exports.isAdmin = isAdmin;