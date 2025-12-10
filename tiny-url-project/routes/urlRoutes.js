const express = require('express');
const router = express.Router();
const {
  shortenUrl,
  redirectUrl,
  getStats,
  getAllStats
} = require('../controllers/urlController');
const {
  validateUrlInput,
  sanitizeQueryParams,
  rateLimit
} = require('../middleware/validation');

// Apply rate limiting to all routes
router.use(rateLimit);

// Create short URL (with validation)
router.post('/api/shorten', validateUrlInput, shortenUrl);

// Get all URLs stats
router.get('/api/stats', getAllStats);

// Get specific URL stats (before the redirect route to avoid conflict)
router.get('/api/stats/:shortUrl', sanitizeQueryParams, getStats);

// Redirect to original URL (must be last to avoid conflicting with other routes)
router.get('/:shortUrl', sanitizeQueryParams, redirectUrl);

module.exports = router;
