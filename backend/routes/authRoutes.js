const express = require('express');
const { rateLimit } = require('express-rate-limit');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const {
  registerValidation,
  loginValidation,
  createUserValidation
} = require('../middleware/validators');
const {
  register,
  login,
  me,
  createUser
} = require('../controllers/authController');

const router = express.Router();

// Stricter limit for login/register to slow down password guessing
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { message: 'Too many attempts, please try again later.' }
});

router.post('/register', authLimiter, registerValidation, register);
router.post('/login', authLimiter, loginValidation, login);
router.get('/me', auth, me);
router.post(
  '/users',
  auth,
  authorize('admin'),
  createUserValidation,
  createUser
);

module.exports = router;