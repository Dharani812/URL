const express = require('express');
const router = express.Router();
const Url = require('../models/Url');
const Click = require('../models/Click');
const requestIp = require('request-ip');

// GET /:shortCode - Public redirect link
router.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;

    // Search URL by shortCode OR custom alias
    const url = await Url.findOne({
      $or: [{ shortCode }, { alias: shortCode }]
    });

    if (!url) {
      return res.status(404).json({ message: 'Short URL not found' });
    }

    // Check expiration if set
    if (url.expiresAt && new Date(url.expiresAt) < new Date()) {
      return res.status(410).json({ message: 'This short link has expired' });
    }

    // Extract IP Address using request-ip
    const ip = requestIp.getClientIp(req) || '127.0.0.1';
    
    // Simple Country check for loopback, fallback to Unknown
    let country = 'Unknown';
    if (ip === '::1' || ip === '127.0.0.1' || ip.startsWith('127.0.0.1')) {
      country = 'Localhost (Dev)';
    }

    // Extract User Agent
    const userAgent = req.headers['user-agent'] || 'Unknown';

    // Record the Click
    const click = new Click({
      urlId: url._id,
      ip,
      userAgent,
      country,
    });

    // Save click and increment click count asynchronously
    await Promise.all([
      click.save(),
      Url.findByIdAndUpdate(url._id, { $inc: { clickCount: 1 } })
    ]);

    // Perform the 302 redirect
    res.redirect(302, url.originalUrl);
  } catch (error) {
    console.error('Redirect Error:', error);
    res.status(500).json({ message: 'Server error processing redirection' });
  }
});

module.exports = router;
