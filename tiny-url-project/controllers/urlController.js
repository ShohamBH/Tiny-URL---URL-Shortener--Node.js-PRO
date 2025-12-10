const shortid = require('shortid');
const Url = require('../models/Url');

// Validate URL format
const validateUrl = (urlString) => {
  try {
    new URL(urlString);
    return true;
  } catch (err) {
    return false;
  }
};

// @desc    Shorten URL with optional custom alias
// @route   POST /api/shorten
// @access  Public
exports.shortenUrl = async (req, res) => {
  try {
    const { originalUrl, customAlias } = req.body;
    console.log('Request body:', req.body);

    // Validate original URL
    if (!originalUrl) {
      return res.status(400).json({ error: 'Original URL is required' });
    }

    if (!validateUrl(originalUrl)) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // If custom alias provided, use it as shortUrl
    if (customAlias) {
      // Validate custom alias format
      if (!/^[a-zA-Z0-9_-]+$/.test(customAlias)) {
        return res.status(400).json({
          error: 'Custom alias can only contain letters, numbers, hyphens, and underscores'
        });
      }

      if (customAlias.length < 3 || customAlias.length > 50) {
        return res.status(400).json({
          error: 'Custom alias must be between 3 and 50 characters'
        });
      }

      const customAliasLower = customAlias.toLowerCase();

      // Check if custom alias is already taken
      const existingAlias = await Url.findOne({ 
        $or: [
          { customAlias: customAliasLower },
          { shortUrl: customAliasLower }
        ]
      });

      if (existingAlias) {
        // Return existing URL instead of error
        return res.json({
          originalUrl: existingAlias.originalUrl,
          shortUrl: `${process.env.BASE_URL}/${existingAlias.shortUrl}`,
          customAlias: existingAlias.customAlias || null,
          clicks: existingAlias.clicks,
          createdAt: existingAlias.createdAt,
          message: 'Custom alias already in use - returning existing URL'
        });
      }

      // Create with custom alias
      let url = await Url.findOne({ originalUrl });
      if (url) {
        return res.json({
          originalUrl: url.originalUrl,
          shortUrl: `${process.env.BASE_URL}/${url.shortUrl}`,
          customAlias: url.customAlias || null,
          clicks: url.clicks,
          createdAt: url.createdAt,
        });
      }

      url = new Url({
        originalUrl,
        shortUrl: customAliasLower,
        customAlias: customAliasLower,
      });

      await url.save();

      return res.status(201).json({
        originalUrl: url.originalUrl,
        shortUrl: `${process.env.BASE_URL}/${url.shortUrl}`,
        customAlias: url.customAlias || null,
        clicks: url.clicks,
        createdAt: url.createdAt,
        message: 'URL shortened successfully with custom alias',
      });
    }

    // Check if URL already exists (without custom alias)
    let url = await Url.findOne({ originalUrl });

    if (url) {
      return res.json({
        originalUrl: url.originalUrl,
        shortUrl: `${process.env.BASE_URL}/${url.shortUrl}`,
        customAlias: url.customAlias || null,
        clicks: url.clicks,
        createdAt: url.createdAt,
      });
    }

    // Generate automatic short URL (5 characters)
    let shortUrl = shortid.generate().substring(0, 5);
    let attempts = 0;
    
    // Make sure shortUrl is unique
    while (attempts < 10) {
      const existingUrl = await Url.findOne({ shortUrl });
      if (!existingUrl) break;
      shortUrl = shortid.generate().substring(0, 5);
      attempts++;
    }
    
    if (attempts >= 10) {
      return res.status(500).json({ error: 'Could not generate unique short URL. Please try again.' });
    }

    // Create new URL document
    url = new Url({
      originalUrl,
      shortUrl,
      customAlias: null,
    });

    await url.save();

    res.status(201).json({
      originalUrl: url.originalUrl,
      shortUrl: `${process.env.BASE_URL}/${url.shortUrl}`,
      customAlias: null,
      clicks: url.clicks,
      createdAt: url.createdAt,
      message: 'URL shortened successfully',
    });
  } catch (error) {
    console.error('❌ Error in shortenUrl:', error.message);
    console.error('Error stack:', error.stack);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: messages[0] });
    }

    // Handle duplicate key errors (E11000)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      
      // Try to fetch the existing document
      if (field === 'shortUrl') {
        const existingUrl = await Url.findOne({ shortUrl: error.keyValue.shortUrl });
        if (existingUrl) {
          return res.json({
            originalUrl: existingUrl.originalUrl,
            shortUrl: `${process.env.BASE_URL}/${existingUrl.shortUrl}`,
            customAlias: existingUrl.customAlias || null,
            clicks: existingUrl.clicks,
            createdAt: existingUrl.createdAt,
            message: 'URL already shortened - returning existing record'
          });
        }
      }
      
      return res.status(409).json({ error: `${field} already exists. Please try again.` });
    }

    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

// @desc    Redirect to original URL (by short URL or custom alias)
// @route   GET /:shortUrl
// @access  Public
exports.redirectUrl = async (req, res) => {
  try {
    const { shortUrl } = req.params;

    // Search by shortUrl or customAlias
    const url = await Url.findOne({
      $or: [
        { shortUrl: shortUrl },
        { customAlias: shortUrl.toLowerCase() }
      ]
    });

    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    // Increment click counter
    url.clicks += 1;
    await url.save();

    // Redirect to original URL
    res.redirect(url.originalUrl);
  } catch (error) {
    console.error('Error in redirectUrl:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get stats for a specific URL
// @route   GET /api/stats/:shortUrl
// @access  Public
exports.getStats = async (req, res) => {
  try {
    const { shortUrl } = req.params;

    // Search by shortUrl or customAlias
    const url = await Url.findOne({
      $or: [
        { shortUrl: shortUrl },
        { customAlias: shortUrl.toLowerCase() }
      ]
    });

    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    res.json({
      originalUrl: url.originalUrl,
      shortUrl: `${process.env.BASE_URL}/${url.shortUrl}`,
      customAlias: url.customAlias || null,
      clicks: url.clicks,
      createdAt: url.createdAt,
      updatedAt: url.updatedAt,
    });
  } catch (error) {
    console.error('Error in getStats:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get all URLs statistics
// @route   GET /api/stats
// @access  Public
exports.getAllStats = async (req, res) => {
  try {
    const urls = await Url.find({}).sort({ createdAt: -1 });

    const stats = urls.map(url => ({
      originalUrl: url.originalUrl,
      shortUrl: `${process.env.BASE_URL}/${url.shortUrl}`,
      customAlias: url.customAlias || null,
      clicks: url.clicks,
      createdAt: url.createdAt,
      updatedAt: url.updatedAt,
    }));

    res.json(stats);
  } catch (error) {
    console.error('Error in getAllStats:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
