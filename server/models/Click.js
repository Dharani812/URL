const mongoose = require('mongoose');

const ClickSchema = new mongoose.Schema({
  urlId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Url',
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  ip: {
    type: String,
    required: true,
  },
  userAgent: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    default: 'Unknown',
  },
});

module.exports = mongoose.model('Click', ClickSchema);
