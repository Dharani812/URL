const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/auth');

// GET /api/urls/:id/analytics - Get analytics for a specific URL
router.get('/:id/analytics', authMiddleware, analyticsController.getUrlAnalytics);

module.exports = router;
