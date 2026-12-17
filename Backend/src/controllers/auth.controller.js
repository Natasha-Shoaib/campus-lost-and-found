// BUG FIX: Original used `User` (undefined) — should be `userModel` from the import
const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');

// Registration can be limited to university emails: set ALLOWED_EMAIL_DOMAIN in .env
// (for example lgu.edu.pk). Leave it blank to allow any email, which is handy for testing.
function isAllowedEmail(email) {
  const allowed = (process.env.ALLOWED_EMAIL_DOMAIN || '').trim().toLowerCase().replace(/^@/, '');
  if (!allowed) return true;

  const domain = String(email).trim().toLowerCase().split('@').pop();
  return domain === allowed || domain.endsWith('.' + allowed);
}
// POST /api/auth/register
async function registerUser(req, res) {
  try {
    const { collegeId, name, email, password, department } = req.body;

    if (!collegeId || !name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    
    if (!isAllowedEmail(email)) {
      return res.status(400).json({
        success: false,
        message: `Please register with your university email (@${process.env.ALLOWED_EMAIL_DOMAIN.trim().replace(/^@/, '')}).`,
      });
    }

    // BUG FIX: was `User.findOne(...)` — corrected to `userModel.findOne(...)`
    const existingUser = await userModel.findOne({
      $or: [
        { collegeId: collegeId.toUpperCase() },
        { email: email.toLowerCase() },
      ],
    });

    if (existingUser) {
      const field = existingUser.collegeId === collegeId.toUpperCase() ? 'College ID' : 'Email';
      return res.status(409).json({ success: false, message: `${field} already registered.` });
    }

    // BUG FIX: was `new User(...)` — corrected to `new userModel(...)`
    const user = new userModel({ collegeId, name, email, password, department });
    await user.save();

    console.log('✅ User registered successfully:', {
      collegeId: user.collegeId,
      email: user.email,
      name: user.name,
      userId: user._id
    });

    const token = jwt.sign(
      { userId: user._id, collegeId: user.collegeId },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        id: user._id,
        collegeId: user.collegeId,
        name: user.name,
        email: user.email,
        department: user.department,
       role: user.role,
      },
    });
  } catch (err) {
    console.error('❌ Register error:', {
      message: err.message,
      code: err.code,
      field: err.keyPattern,
      details: err
    });

    // Handle duplicate key errors
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      const fieldName = field === 'collegeId' ? 'College ID' : field === 'email' ? 'Email' : field;
      return res.status(409).json({ 
        success: false, 
        message: `${fieldName} is already registered.`,
        field 
      });
    }

    // Handle validation errors
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ 
        success: false, 
        message: 'Validation error',
        errors 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Server error during registration.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
}

// POST /api/auth/login
async function loginUser(req, res) {
  try {
    const { collegeId, password } = req.body;

    if (!collegeId || !password) {
      return res.status(400).json({ success: false, message: 'College ID and password are required.' });
    }

    // BUG FIX: was `User.findOne(...)` — corrected to `userModel.findOne(...)`
    const user = await userModel.findOne({ collegeId: collegeId.toUpperCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid College ID or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid College ID or password.' });
    }
    if (user.blocked) {
  return res.status(403).json({ success: false, message: 'Your account has been blocked.' });
}

    console.log('✅ User logged in successfully:', {
      collegeId: user.collegeId,
      email: user.email,
      userId: user._id
    });

    const token = jwt.sign(
      { userId: user._id, collegeId: user.collegeId },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );
    
    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        collegeId: user.collegeId,
        name: user.name,
        email: user.email,
        department: user.department,
       role: user.role,
      },
    });
  } catch (err) {
    console.error('❌ Login error:', {
      message: err.message,
      code: err.code,
      details: err
    });
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
}

// POST /api/auth/logout
async function logoutUser(req, res) {
  try {
    res.clearCookie('token');
    console.log('✅ User logged out:', req.user?.collegeId || 'Unknown');
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('❌ Logout error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

module.exports = { registerUser, loginUser, logoutUser };
