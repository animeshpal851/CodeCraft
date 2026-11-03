const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  getChallenges,
  getChallenge,
  getNextChallenge,
  getDailyChallenge,
  getChallengeStats,
  submitChallenge,
  createChallenge,
  updateChallenge,
  deleteChallenge,
} = require('../controllers/challengeController');
const { protect, requireAdmin } = require('../middleware/auth');

// Optional auth helper to check user status without blocking unauthenticated requests
const optionalAuth = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'codecraft_super_secret_jwt_key_capstone_2026_mca'
      );
      req.user = await User.findById(decoded.id);
    } catch (err) {
      // Ignore token decode error for optional auth
    }
  }
  next();
};

router.route('/')
  .get(optionalAuth, getChallenges)
  .post(protect, requireAdmin, createChallenge);

router.get('/stats', protect, getChallengeStats);
router.get('/daily/today', optionalAuth, getDailyChallenge);

router.post('/:id/submit', protect, submitChallenge);
router.post('/:id/run', optionalAuth, (req, res, next) => {
  req.body.isRunOnly = true;
  submitChallenge(req, res, next);
});

router.get('/:id/next', optionalAuth, getNextChallenge);

router.route('/:idOrSlug')
  .get(optionalAuth, getChallenge)
  .put(protect, requireAdmin, updateChallenge)
  .delete(protect, requireAdmin, deleteChallenge);

module.exports = router;
