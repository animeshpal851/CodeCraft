const express = require('express');
const router = express.Router();
const {
  getRoadmapOverview,
  getRoadmap,
  getTopicDetails,
  submitQuickCheck,
  submitTryIt,
  submitTopicChallenge,
  completeTopic,
} = require('../controllers/roadmapController');
const { optionalAuth, protect } = require('../middleware/auth');

router.get('/overview', optionalAuth, getRoadmapOverview);
router.get('/:language?', optionalAuth, getRoadmap);
router.get('/topic/:topicId', optionalAuth, getTopicDetails);
router.post('/topic/:topicId/quick-check', optionalAuth, submitQuickCheck);
router.post('/topic/:topicId/try-it', optionalAuth, submitTryIt);
router.post('/topic/:topicId/challenge', optionalAuth, submitTopicChallenge);
router.post('/topic/:topicId/complete', protect, completeTopic);

module.exports = router;
