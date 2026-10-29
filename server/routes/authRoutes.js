const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  getMe,
  completeFirstLogin,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiter');

// Public registration (Students only)
router.post('/register', authLimiter, register);
router.post('/signup', authLimiter, register); // Standard signup alias

// Authentication & Session
router.post('/login', authLimiter, login);
router.post('/logout', logout);

// Password recovery & Email verification
router.post('/forgot-password', passwordResetLimiter, forgotPassword);
router.post('/reset-password', passwordResetLimiter, resetPassword);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', authLimiter, resendVerification);

// Protected user profile & state
router.get('/me', protect, getMe);
router.post('/complete-first-login', protect, completeFirstLogin);

module.exports = router;
