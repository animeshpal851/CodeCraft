const express = require('express');
const router = express.Router();
const { getTodayMissions } = require('../controllers/missionController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/today', getTodayMissions);

module.exports = router;
