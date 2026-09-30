const express = require('express');
const router = express.Router();
const {
  getTodayChallenge,
  startChallenge,
  submitChallenge,
} = require('../controllers/dailyChallengeController');
const { protect } = require('../middleware/auth');

router.get('/today', protect, getTodayChallenge);
router.post('/start', protect, startChallenge);
router.post('/submit', protect, submitChallenge);

module.exports = router;
