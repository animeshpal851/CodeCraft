const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllUsers,
  toggleUserRole,
  getAllSubmissions,
  createQuest,
  deleteQuest,
  createDailyBattle,
} = require('../controllers/adminController');
const {
  createChallenge,
  updateChallenge,
  deleteChallenge,
} = require('../controllers/challengeController');
const { protect, requireAdmin } = require('../middleware/auth');

router.use(protect);
router.use(requireAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.put('/users/:id/role', toggleUserRole);
router.get('/submissions', getAllSubmissions);

// Challenges admin endpoints
router.post('/challenges', createChallenge);
router.put('/challenges/:id', updateChallenge);
router.delete('/challenges/:id', deleteChallenge);

// Quests admin endpoints
router.post('/quests', createQuest);
router.delete('/quests/:id', deleteQuest);

// Daily Battles admin endpoints
router.post('/daily-battles', createDailyBattle);

module.exports = router;
