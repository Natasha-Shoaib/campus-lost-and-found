const express = require('express');
const messageController = require('../controllers/message.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

// All messaging routes need a logged-in user
router.post('/', authMiddleware, messageController.sendMessage);
router.get('/', authMiddleware, messageController.getInbox);
router.get('/:itemId/:otherUserId', authMiddleware, messageController.getConversation);

module.exports = router;