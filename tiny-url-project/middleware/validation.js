// Middleware for input validation and security

// Sanitize and validate URL input
exports.validateUrlInput = (req, res, next) => {
  const { originalUrl, customAlias } = req.body;

  // Check if originalUrl is provided
  if (!originalUrl || typeof originalUrl !== 'string') {
    return res.status(400).json({
      error: 'originalUrl is required and must be a string'
    });
  }

  // Trim whitespace
  req.body.originalUrl = originalUrl.trim();

  // Check URL length (max 2000 characters - standard browser limit)
  if (req.body.originalUrl.length > 2000) {
    return res.status(400).json({
      error: 'URL is too long (max 2000 characters)'
    });
  }

  // Trim custom alias if provided
  if (customAlias) {
    req.body.customAlias = customAlias.trim();

    // Check custom alias length
    if (req.body.customAlias.length < 3 || req.body.customAlias.length > 50) {
      return res.status(400).json({
        error: 'Custom alias must be between 3 and 50 characters'
      });
    }
  }

  next();
};

// Protect against XSS attacks in query parameters
exports.sanitizeQueryParams = (req, res, next) => {
  const { shortUrl } = req.params;

  if (shortUrl && !/^[a-zA-Z0-9_-]+$/.test(shortUrl)) {
    return res.status(400).json({
      error: 'Invalid short URL format'
    });
  }

  next();
};

// Rate limiting helper (basic implementation)
const requestCounts = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 30; // 30 requests per minute per IP

exports.rateLimit = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();

  if (!requestCounts.has(ip)) {
    requestCounts.set(ip, []);
  }

  const timestamps = requestCounts.get(ip);
  const recentRequests = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW);

  if (recentRequests.length >= RATE_LIMIT_MAX_REQUESTS) {
    return res.status(429).json({
      error: 'Too many requests. Please try again later.'
    });
  }

  recentRequests.push(now);
  requestCounts.set(ip, recentRequests);

  // Cleanup old entries periodically
  if (requestCounts.size > 1000) {
    requestCounts.clear();
  }

  next();
};
