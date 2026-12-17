const express = require('express');
const claimController = require('../controllers/claim.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

// Every claim route needs a logged-in user
router.post('/', authMiddleware, claimController.createClaim);
router.get('/mine', authMiddleware, claimController.getMyClaims);
router.get('/received', authMiddleware, claimController.getReceivedClaims);
router.patch('/:id', authMiddleware, claimController.reviewClaim);

module.exports = router;