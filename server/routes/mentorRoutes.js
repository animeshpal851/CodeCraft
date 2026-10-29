const express = require('express');
const router = express.Router();
const {
  mentorChat,
  getHint,
  explainError,
  analyzeComplexity,
} = require('../controllers/mentorController');
const { optionalAuth } = require('../middleware/auth');

router.use(optionalAuth);

// AI Mentor routes
router.post('/chat', mentorChat);
router.post('/hint', getHint);
router.post('/explain-error', explainError);
router.post('/complexity', analyzeComplexity);

module.exports = router;
