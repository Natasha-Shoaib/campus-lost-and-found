const express = require('express');
const adminController = require('../controllers/admin.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/auth.middleware');

const router = express.Router();

// Every admin route needs a logged-in user who is an admin
router.use(authMiddleware, isAdmin);

router.get('/stats', adminController.getStats);
router.get('/items', adminController.getItems);
router.delete('/items/:id', adminController.deleteItem);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/block', adminController.setBlocked);

module.exports = router;