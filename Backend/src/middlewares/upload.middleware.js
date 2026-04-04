const multer = require('multer');
const path = require('path');
const { uploadFile } = require('../services/storage.service');

// Use memory storage so we can send to ImageKit
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter,
});

// Middleware that uploads to ImageKit after multer processes the file
const uploadToImageKit = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const base64 = req.file.buffer.toString('base64');
    const ext = path.extname(req.file.originalname) || '.jpg';
    const fileName = `item-${Date.now()}${ext}`;

    const result = await uploadFile(base64, fileName);
    req.uploadedImageUrl = result.url; // ImageKit URL
    next();
  } catch (err) {
    console.error('ImageKit upload error:', err.message);
    // Don't fail the request — just proceed without image
    req.uploadedImageUrl = null;
    next();
  }
};

module.exports = { upload, uploadToImageKit };