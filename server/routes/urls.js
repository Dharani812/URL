const express = require('express');
const router = express.Router();
const urlController = require('../controllers/urlController');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all URL routes
router.use(authMiddleware);

// POST /api/urls - Create short URL
router.post('/', urlController.createUrl);

// GET /api/urls - List user's URLs
router.get('/', urlController.getUserUrls);

// DELETE /api/urls/:id - Delete URL
router.delete('/:id', urlController.deleteUrl);

// PUT /api/urls/:id - Edit destination URL
router.put('/:id', urlController.editUrl);

module.exports = router;
