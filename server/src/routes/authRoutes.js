const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const { login, register } = require('../controllers/authController');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts; try again later' },
});

router.use(authRateLimit);

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('A valid email is required')
      .normalizeEmail(),
    body('password')
      .isString()
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
  ],
  validateMiddleware,
  register,
);

router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('A valid email is required')
      .normalizeEmail(),
    body('password').isString().notEmpty().withMessage('Password is required'),
  ],
  validateMiddleware,
  login,
);

module.exports = router;
