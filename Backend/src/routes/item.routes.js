// BUG FIX: item.routes.js was completely empty in the original project
const express = require('express');
const itemController = require('../controllers/item.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { upload, uploadToImageKit } = require('../middlewares/upload.middleware');
const statusController = require('../controllers/status.controller');

const router = express.Router();

// Stats (no auth needed for public display, but requires auth here)
router.get('/stats', authMiddleware, itemController.getStats);

// Report items
router.post('/lost', authMiddleware, upload.single('image'), uploadToImageKit, itemController.reportLostItem);
router.post('/found', authMiddleware, upload.single('image'), uploadToImageKit, itemController.reportFoundItem);

// List items
router.get('/lost', authMiddleware, itemController.getLostItems);
router.get('/found', authMiddleware, itemController.getFoundItems);

// Matches
router.get('/matches', authMiddleware, itemController.getMatches);

// Item details
router.get('/:id', authMiddleware, itemController.getItemById);

// Resolve
router.patch('/:id/resolve', authMiddleware, itemController.resolveItem);

// Status (open / matched / returned)
router.patch('/:id/status', authMiddleware, statusController.updateItemStatus);

router.put('/:id', authMiddleware, itemController.updateItem);
router.delete('/:id', authMiddleware, itemController.deleteItem);

module.exports = router;