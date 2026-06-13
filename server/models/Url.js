const mongoose = require('mongoose');

const UrlSchema = new mongoose.Schema({
  shortCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  originalUrl: {
    type: String,
    required: [true, 'Original URL is required'],
    trim: true,
  },
  alias: {
    type: String,
    unique: true,
    sparse: true, // Allows multiple null/undefined values while enforcing uniqueness for actual values
    trim: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
  },
  clickCount: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model('Url', UrlSchema);
