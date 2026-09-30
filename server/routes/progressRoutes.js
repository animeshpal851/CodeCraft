const express = require('express');
const router = express.Router();
const { getUserProgress, setActiveLanguage } = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

router.get('/analytics', protect, getUserProgress);
router.put('/language', protect, setActiveLanguage);

module.exports = router;
