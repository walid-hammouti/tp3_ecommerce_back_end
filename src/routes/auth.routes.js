const express = require('express');
const { register, login } = require('../controllers/auth.controller');
const { validateRegistration, validateLogin } = require('../middleware/validate');
const { loginLimiter } = require('../middleware/rateLimiters');

const router = express.Router();
router.post('/register', validateRegistration, register);
router.post('/login', loginLimiter, validateLogin, login);
module.exports = router;
