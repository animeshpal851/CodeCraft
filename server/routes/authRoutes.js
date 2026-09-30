const express = require('express');
const router = express.Router();
const { register, login, getMe, completeFirstLogin } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/complete-first-login', protect, completeFirstLogin);

module.exports = router;
