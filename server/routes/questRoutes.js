const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const {
  getQuests,
  getQuest,
  getNextQuest,
  getDailyChallenge,
  useStreakFreeze,
  getUnderstandThenSolveQuests,
} = require('../controllers/questController');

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
    } catch (err) {}
  }
  next();
};

router.get('/', optionalAuth, getQuests);
router.get('/daily/today', optionalAuth, getDailyChallenge);
router.post('/daily/use-freeze', protect, useStreakFreeze);
router.get('/understand-then-solve', optionalAuth, getUnderstandThenSolveQuests);
router.get('/:idOrSlug/next', optionalAuth, getNextQuest);
router.get('/:idOrSlug', optionalAuth, getQuest);

module.exports = router;
