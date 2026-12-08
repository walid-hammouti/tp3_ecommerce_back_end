const rateLimit = require('express-rate-limit');

const limitHandler = (_req, res) => res.status(429).json({ success: false, message: 'Too many requests. Please try again later.', errors: [] });
const baseOptions = { windowMs: 15 * 60 * 1000, standardHeaders: true, legacyHeaders: false, handler: limitHandler };

const apiLimiter = rateLimit({ ...baseOptions, limit: 100 });
const loginLimiter = rateLimit({ ...baseOptions, limit: 5, message: 'Too many login attempts. Please try again later.' });

module.exports = { apiLimiter, loginLimiter };
