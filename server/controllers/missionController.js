const DailyMission = require('../models/DailyMission');
const Submission = require('../models/Submission');
const User = require('../models/User');

// @desc    Get today's missions with user progress
// @route   GET /api/missions/today
// @access  Private
exports.getTodayMissions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    const missions = await DailyMission.find();

    // Calculate today's start in UTC
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todaySubmissions = await Submission.find({
      userId,
      status: 'Accepted',
      createdAt: { $gte: todayStart },
    }).populate('challengeId', 'difficulty xpReward');

    const solvedTodayCount = todaySubmissions.length;
    let earnedXpToday = todaySubmissions.reduce(
      (sum, sub) => sum + (sub.xpEarned || 0),
      0
    );
    const solvedMediumToday = todaySubmissions.filter(
      (sub) => sub.challengeId && sub.challengeId.difficulty === 'Medium'
    ).length;

    const missionsWithProgress = missions.map((m) => {
      let progress = 0;
      switch (m.missionType) {
        case 'solve_any':
          progress = solvedTodayCount;
          break;
        case 'earn_xp':
          progress = earnedXpToday;
          break;
        case 'solve_medium':
          progress = solvedMediumToday;
          break;
        case 'maintain_streak':
          progress = user.streak >= 1 ? 1 : 0;
          break;
        default:
          progress = 0;
      }

      const isCompleted = progress >= m.targetValue;
      const progressPercent = Math.min(
        100,
        Math.round((progress / m.targetValue) * 100)
      );

      return {
        _id: m._id,
        code: m.code,
        title: m.title,
        description: m.description,
        requirement: m.requirement,
        targetValue: m.targetValue,
        currentValue: Math.min(progress, m.targetValue),
        progressPercent,
        isCompleted,
        xpReward: m.xpReward,
        coinReward: m.coinReward,
      };
    });

    res.status(200).json({
      success: true,
      missions: missionsWithProgress,
      todayStats: {
        solvedToday: solvedTodayCount,
        earnedXpToday,
      },
    });
  } catch (error) {
    next(error);
  }
};
