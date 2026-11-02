const DailyChallenge = require('../models/DailyChallenge');
const Challenge = require('../models/Challenge');
const User = require('../models/User');
const { executeSubmission } = require('../services/judge0Service');
const { getOrCreateDailyChallenge, evaluateUserSkillProfile } = require('../services/adaptiveService');
const {
  calculateLevel,
  checkLevelUp,
  evaluateStreak,
  checkAchievements,
} = require('../services/gamificationService');

// @desc    Get today's personalized adaptive Daily Code Challenge
// @route   GET /api/daily-challenge/today
// @access  Private
exports.getTodayChallenge = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const requestedLanguage = req.query.language || user.preferredLanguage || 'Python';
    const dailyChallenge = await getOrCreateDailyChallenge(user, requestedLanguage);

    const doc = dailyChallenge.toObject();
    const durationSec = (dailyChallenge.durationMinutes || 30) * 60;
    let remainingSeconds = durationSec;
    let isExpired = false;

    if (dailyChallenge.startedAt) {
      const elapsed = Math.floor((Date.now() - new Date(dailyChallenge.startedAt).getTime()) / 1000);
      remainingSeconds = Math.max(0, durationSec - elapsed);
      isExpired = remainingSeconds <= 0;
    }

    if (doc.challengeId) {
      doc.challengeId.sampleTestCases = (doc.challengeId.sampleTestCases && doc.challengeId.sampleTestCases.length > 0)
        ? doc.challengeId.sampleTestCases
        : (doc.challengeId.testCases || []).filter((tc) => !tc.isHidden).map((tc, idx) => ({
            index: idx + 1,
            input: tc.input || '',
            output: tc.output || tc.expectedOutput || '',
            expectedOutput: tc.expectedOutput || tc.output || '',
            explanation: tc.explanation || '',
          }));
      delete doc.challengeId.hiddenTestCases;
      doc.challengeId.testCases = doc.challengeId.sampleTestCases;
    }

    const profile = await evaluateUserSkillProfile(user, requestedLanguage);

    res.status(200).json({
      success: true,
      dailyChallenge: doc,
      timer: {
        remainingSeconds,
        isExpired,
        hasStarted: Boolean(dailyChallenge.startedAt),
        hasCompleted: dailyChallenge.status === 'completed',
      },
      skillProfile: profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Start Daily Challenge Countdown Timer
// @route   POST /api/daily-challenge/start
// @access  Private
exports.startChallenge = async (req, res, next) => {
  try {
    const { dailyChallengeId } = req.body;
    const daily = await DailyChallenge.findById(dailyChallengeId);

    if (!daily) {
      return res.status(404).json({ success: false, message: 'Daily challenge not found' });
    }

    if (!daily.startedAt) {
      daily.startedAt = new Date();
      daily.status = 'started';
      await daily.save();
    }

    res.status(200).json({
      success: true,
      message: 'Daily challenge timer activated',
      startedAt: daily.startedAt,
      durationMinutes: daily.durationMinutes || 30,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit Daily Challenge solution
// @route   POST /api/daily-challenge/submit
// @access  Private
exports.submitChallenge = async (req, res, next) => {
  try {
    const { dailyChallengeId, language, sourceCode } = req.body;
    const userId = req.user.id;

    const daily = await DailyChallenge.findById(dailyChallengeId).populate('challengeId');
    if (!daily) {
      return res.status(404).json({ success: false, message: 'Daily challenge not found' });
    }

    const user = await User.findById(userId);
    const challenge = daily.challengeId;

    // Deep-clone test cases for immutability
    const staticTestCases = (challenge.testCases || []).map((tc) => ({
      input: tc.input,
      output: tc.output,
      isHidden: Boolean(tc.isHidden),
    }));

    const execResult = await executeSubmission(sourceCode, language, staticTestCases);
    const isAccepted = execResult.status === 'Accepted';

    let xpEarned = 0;
    let coinsEarned = 0;
    let isFirstSolve = false;
    let levelUpData = null;
    let unlockedAchievements = [];

    if (isAccepted) {
      if (!daily.rewardClaimed) {
        isFirstSolve = true;
        xpEarned = (daily.xpReward || 25) + (daily.bonusXpReward || 15);
        coinsEarned = daily.coinReward || 30;

        const oldXp = user.xp;
        user.xp += xpEarned;
        user.coins += coinsEarned;

        // Level Up check
        levelUpData = checkLevelUp(oldXp, user.xp);
        if (levelUpData.didLevelUp) {
          user.coins += levelUpData.coinBonus;
        }

        // Update streak
        evaluateStreak(user);

        // Update language progress record
        const langKey = user.preferredLanguage || 'Python';
        if (!user.languageProgress) user.languageProgress = {};
        if (!user.languageProgress[langKey]) {
          user.languageProgress[langKey] = {
            completedMissions: [],
            completedChallenges: [],
            attempts: 0,
            successfulAttempts: 0,
            accuracy: 100,
          };
        }
        user.languageProgress[langKey].successfulAttempts =
          (user.languageProgress[langKey].successfulAttempts || 0) + 1;

        daily.rewardClaimed = true;
        daily.status = 'completed';
        daily.completedAt = new Date();
        await daily.save();

        unlockedAchievements = await checkAchievements(user);
        await user.save();
      }
    }

    const levelInfo = calculateLevel(user.xp);

    res.status(200).json({
      success: true,
      submission: {
        status: execResult.status,
        passedTests: execResult.passedTests,
        totalTests: execResult.totalTests,
        results: execResult.results,
        executionTime: execResult.executionTime,
        memory: execResult.memory,
        estimatedComplexity: execResult.estimatedComplexity,
      },
      rewards: {
        isAccepted,
        isFirstSolve,
        xpEarned,
        coinsEarned,
        totalXp: user.xp,
        totalCoins: user.coins,
        levelInfo,
        streak: user.streak,
        levelUpData,
        unlockedAchievements,
      },
    });
  } catch (error) {
    next(error);
  }
};
