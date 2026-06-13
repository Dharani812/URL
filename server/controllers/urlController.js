const Url = require('../models/Url');
const Click = require('../models/Click');
const { nanoid } = require('nanoid');

// Helper to validate and format URL
const parseAndValidateUrl = (urlStr) => {
  let formattedUrl = urlStr.trim();
  
  // If no protocol is provided, default to http:// for localhost/127.0.0.1, and https:// for others
  if (!/^https?:\/\//i.test(formattedUrl)) {
    const isLocal = /^localhost/i.test(formattedUrl) || /^127\.0\.0\.1/i.test(formattedUrl);
    formattedUrl = (isLocal ? 'http://' : 'https://') + formattedUrl;
  }

  try {
    const parsed = new URL(formattedUrl);
    // Simple verification that hostname is valid (contains a dot OR is localhost)
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return { isValid: false };
    }
    return { isValid: true, url: formattedUrl };
  } catch (err) {
    return { isValid: false };
  }
};

exports.createUrl = async (req, res) => {
  try {
    const { originalUrl, alias, expiresAt } = req.body;
    const userId = req.user.id;

    if (!originalUrl) {
      return res.status(400).json({ message: 'Original URL is required' });
    }

    // Validate and format URL
    const { isValid, url } = parseAndValidateUrl(originalUrl);
    if (!isValid) {
      return res.status(400).json({ message: 'Please provide a valid destination URL (e.g. google.com or https://google.com)' });
    }

    let shortCode;

    // Handle custom alias if provided
    if (alias && alias.trim().length > 0) {
      const trimmedAlias = alias.trim();
      
      // Validate alias character format (alphanumeric, dash, underscore)
      const aliasRegex = /^[a-zA-Z0-9-_]+$/;
      if (!aliasRegex.test(trimmedAlias)) {
        return res.status(400).json({ message: 'Custom alias can only contain letters, numbers, hyphens, and underscores' });
      }

      if (trimmedAlias.length < 3 || trimmedAlias.length > 30) {
        return res.status(400).json({ message: 'Custom alias must be between 3 and 30 characters long' });
      }

      // Check if alias is already used as another alias OR shortCode
      const aliasConflict = await Url.findOne({
        $or: [{ alias: trimmedAlias }, { shortCode: trimmedAlias }]
      });
      if (aliasConflict) {
        return res.status(400).json({ message: 'This custom alias or short code is already taken' });
      }

      shortCode = trimmedAlias;
    } else {
      // Generate unique 6-character shortCode
      let attempts = 0;
      const maxAttempts = 5;
      while (attempts < maxAttempts) {
        const candidate = nanoid(6);
        const exists = await Url.findOne({
          $or: [{ shortCode: candidate }, { alias: candidate }]
        });
        if (!exists) {
          shortCode = candidate;
          break;
        }
        attempts++;
      }
      
      if (!shortCode) {
        return res.status(500).json({ message: 'Failed to generate a unique short code. Please try again.' });
      }
    }

    // Validate optional expiry date
    let expirationDate = null;
    if (expiresAt) {
      const parsedExpiry = new Date(expiresAt);
      if (isNaN(parsedExpiry.getTime())) {
        return res.status(400).json({ message: 'Invalid expiry date format' });
      }
      if (parsedExpiry <= new Date()) {
        return res.status(400).json({ message: 'Expiry date must be in the future' });
      }
      expirationDate = parsedExpiry;
    }

    const newUrl = new Url({
      shortCode,
      originalUrl: url,
      alias: alias ? alias.trim() : undefined,
      userId,
      expiresAt: expirationDate,
    });

    await newUrl.save();
    res.status(201).json(newUrl);
  } catch (error) {
    console.error('Create URL Error:', error);
    res.status(500).json({ message: 'Server error while shortening URL' });
  }
};

exports.getUserUrls = async (req, res) => {
  try {
    const userId = req.user.id;
    const urls = await Url.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json(urls);
  } catch (error) {
    console.error('Get User URLs Error:', error);
    res.status(500).json({ message: 'Server error while fetching URLs' });
  }
};

exports.deleteUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const url = await Url.findById(id);
    if (!url) {
      return res.status(404).json({ message: 'Short URL not found' });
    }

    // Check ownership
    if (url.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to delete this URL' });
    }

    // Delete the URL record
    await Url.findByIdAndDelete(id);

    // Delete all associated clicks
    await Click.deleteMany({ urlId: id });

    res.status(200).json({ message: 'URL and associated analytics deleted successfully' });
  } catch (error) {
    console.error('Delete URL Error:', error);
    res.status(500).json({ message: 'Server error while deleting URL' });
  }
};

exports.editUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const { originalUrl } = req.body;
    const userId = req.user.id;

    if (!originalUrl) {
      return res.status(400).json({ message: 'Destination URL is required' });
    }

    // Validate and format URL
    const { isValid, url } = parseAndValidateUrl(originalUrl);
    if (!isValid) {
      return res.status(400).json({ message: 'Please provide a valid destination URL' });
    }

    const existingUrl = await Url.findById(id);
    if (!existingUrl) {
      return res.status(404).json({ message: 'Short URL not found' });
    }

    // Check ownership
    if (existingUrl.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to edit this URL' });
    }

    existingUrl.originalUrl = url;
    await existingUrl.save();

    res.status(200).json(existingUrl);
  } catch (error) {
    console.error('Edit URL Error:', error);
    res.status(500).json({ message: 'Server error while updating URL' });
  }
};
