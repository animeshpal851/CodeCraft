const express = require('express');
const router = express.Router();
const {
  getTodayBattle,
  startBattle,
  submitBattle,
} = require('../controllers/dailyBattleController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/today', getTodayBattle);
router.post('/start', startBattle);
router.post('/submit', submitBattle);

module.exports = router;
