const DailyBattle = require('../models/DailyBattle');
const Challenge = require('../models/Challenge');
const User = require('../models/User');
const { executeSubmission } = require('../services/judge0Service');
const {
  calculateLevel,
  checkLevelUp,
  evaluateStreak,
  checkAchievements,
} = require('../services/gamificationService');

// @desc    Get today's active Daily Code Battle
// @route   GET /api/daily-battle/today
// @access  Private
exports.getTodayBattle = async (req, res, next) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    let battle = await DailyBattle.findOne({ active: true, date: todayStr })
      .populate('challengeId', 'title difficulty story mission description inputFormat outputFormat constraints examples starterCode supportedLanguages sampleTestCases testCases');

    // If no battle for today's exact date, fetch the latest active battle
    if (!battle) {
      battle = await DailyBattle.findOne({ active: true })
        .sort({ createdAt: -1 })
        .populate('challengeId', 'title difficulty story mission description inputFormat outputFormat constraints examples starterCode supportedLanguages sampleTestCases testCases');
    }

    if (!battle) {
      return res.status(404).json({
        success: false,
        message: 'No active Daily Code Battle available today',
      });
    }

    const bDoc = battle.toObject();
    if (bDoc.challengeId) {
      bDoc.challengeId.sampleTestCases = (bDoc.challengeId.sampleTestCases && bDoc.challengeId.sampleTestCases.length > 0)
        ? bDoc.challengeId.sampleTestCases
        : (bDoc.challengeId.testCases || []).filter((tc) => !tc.isHidden).map((tc, idx) => ({
            index: idx + 1,
            input: tc.input || '',
            output: tc.output || tc.expectedOutput || '',
            expectedOutput: tc.expectedOutput || tc.output || '',
            explanation: tc.explanation || '',
          }));
      delete bDoc.challengeId.hiddenTestCases;
      bDoc.challengeId.testCases = bDoc.challengeId.sampleTestCases;
    }
    const userId = req.user.id;
    const participant = bDoc.participants?.find(
      (p) => p.userId && p.userId.toString() === userId.toString()
    );

    let userStatus = {
      hasStarted: false,
      startedAt: null,
      hasSubmitted: false,
      passed: false,
      isExpired: false,
      remainingSeconds: battle.durationMinutes * 60,
    };

    if (participant) {
      userStatus.hasStarted = true;
      userStatus.startedAt = participant.startedAt;
      userStatus.hasSubmitted = Boolean(participant.submittedAt);
      userStatus.passed = Boolean(participant.passed);

      const elapsedSeconds = Math.floor(
        (Date.now() - new Date(participant.startedAt).getTime()) / 1000
      );
      const remaining = battle.durationMinutes * 60 - elapsedSeconds;
      userStatus.remainingSeconds = Math.max(0, remaining);
      userStatus.isExpired = remaining <= 0;
    }

    // Mask testCases from frontend
    delete bDoc.participants;

    res.status(200).json({
      success: true,
      battle: bDoc,
      userStatus,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Start Daily Battle Timer
// @route   POST /api/daily-battle/start
// @access  Private
exports.startBattle = async (req, res, next) => {
  try {
    const { battleId } = req.body;
    const userId = req.user.id;

    const battle = await DailyBattle.findById(battleId);
    if (!battle) {
      return res.status(404).json({ success: false, message: 'Daily battle not found' });
    }

    let participant = battle.participants.find(
      (p) => p.userId && p.userId.toString() === userId.toString()
    );

    if (!participant) {
      battle.participants.push({
        userId,
        startedAt: new Date(),
        passed: false,
      });
      await battle.save();
    }

    res.status(200).json({
      success: true,
      message: 'Daily Code Battle timer started',
      durationMinutes: battle.durationMinutes,
      startedAt: participant ? participant.startedAt : new Date(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit Daily Battle solution
// @route   POST /api/daily-battle/submit
// @access  Private
exports.submitBattle = async (req, res, next) => {
  try {
    const { battleId, language, sourceCode } = req.body;
    const userId = req.user.id;

    const battle = await DailyBattle.findById(battleId).populate('challengeId');
    if (!battle) {
      return res.status(404).json({ success: false, message: 'Daily battle not found' });
    }

    const challenge = battle.challengeId;
    const user = await User.findById(userId);

    let participant = battle.participants.find(
      (p) => p.userId && p.userId.toString() === userId.toString()
    );

    if (!participant) {
      return res.status(400).json({
        success: false,
        message: 'Please start the battle timer before submitting.',
      });
    }

    if (participant.passed) {
      return res.status(400).json({
        success: false,
        message: 'You have already completed and claimed rewards for today\'s Daily Code Battle!',
      });
    }

    // Immutable test case array
    const staticTestCases = (challenge.testCases || []).map((tc) => ({
      input: tc.input,
      output: tc.output,
      isHidden: Boolean(tc.isHidden),
    }));

    // Execute solution on all test cases
    const execResult = await executeSubmission(
      sourceCode,
      language,
      staticTestCases
    );

    const isAccepted = execResult.status === 'Accepted';
    let xpEarned = 0;
    let coinsEarned = 0;
    let bonusXp = 0;
    let levelUpData = null;
    let unlockedAchievements = [];

    if (isAccepted) {
      xpEarned = battle.xpReward || 100;
      coinsEarned = battle.coinReward || 100;
      bonusXp = battle.bonusXpReward || 25;
      const totalRewardXp = xpEarned + bonusXp;

      const oldXp = user.xp;
      user.xp += totalRewardXp;
      user.coins += coinsEarned;

      // Check level up
      levelUpData = checkLevelUp(oldXp, user.xp);
      if (levelUpData.didLevelUp) {
        user.coins += levelUpData.coinBonus;
      }

      // Update streak
      evaluateStreak(user);

      // Record in daily battle history
      user.dailyBattleHistory.push({
        battleId: battle._id,
        date: battle.date,
        passed: true,
        xpEarned: totalRewardXp,
        coinsEarned,
        solvedAt: new Date(),
      });

      // Check achievements
      unlockedAchievements = await checkAchievements(user);

      await user.save();

      // Update participant record in battle
      participant.passed = true;
      participant.submittedAt = new Date();
      participant.xpEarned = totalRewardXp;
      participant.coinsEarned = coinsEarned;
      participant.executionTime = execResult.executionTime;
      await battle.save();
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
        passed: isAccepted,
        xpEarned: isAccepted ? xpEarned + bonusXp : 0,
        baseXp: xpEarned,
        bonusXp: isAccepted ? bonusXp : 0,
        coinsEarned: isAccepted ? coinsEarned : 0,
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
