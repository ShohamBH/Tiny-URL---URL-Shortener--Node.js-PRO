const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: [true, 'Original URL is required'],
    validate: {
      validator: function(v) {
        try {
          new URL(v);
          return true;
        } catch (err) {
          return false;
        }
      },
      message: 'Invalid URL format'
    }
  },
  shortUrl: {
    type: String,
    required: [true, 'Short URL is required'],
    unique: true,
    sparse: true,
    lowercase: true,
  },
  customAlias: {
    type: String,
    sparse: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        if (!v) return true; // Optional field
        return /^[a-zA-Z0-9_-]+$/.test(v);
      },
      message: 'Custom alias can only contain letters, numbers, hyphens, and underscores'
    }
  },
  clicks: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Url', urlSchema);
