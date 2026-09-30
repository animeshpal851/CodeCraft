const express = require('express');
const router = express.Router();
const {
  getProfile,
  getProgress,
  getUserAchievements,
  updatePreferredLanguage,
  getLanguageProgress,
  saveOnboarding,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/profile', getProfile);
router.get('/progress', getProgress);
router.get('/achievements', getUserAchievements);
router.put('/language', updatePreferredLanguage);
router.put('/onboarding', saveOnboarding);
router.get('/language-progress', getLanguageProgress);

module.exports = router;
