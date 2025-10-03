const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // requests per window per IP — tune as needed
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { limiter };
