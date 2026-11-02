const User = require('../models/User');
const Challenge = require('../models/Challenge');
const Submission = require('../models/Submission');
const Achievement = require('../models/Achievement');
const DailyBattle = require('../models/DailyBattle');
const { calculateLevel } = require('../services/gamificationService');
const { evaluateUserSkillProfile } = require('../services/adaptiveService');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('achievements.achievementId')
      .populate('solvedChallenges.challengeId', 'title difficulty isBoss isDebugging category slug problemId');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const levelInfo = calculateLevel(user.xp);
    const lang = user.preferredLanguage || 'Python';
    const profileStats = await evaluateUserSkillProfile(user, lang);

    res.status(200).json({
      success: true,
      user: {
        ...user.toJSON(),
        autonomyIndex: user.autonomyIndex || 100,
        title: levelInfo.title,
        levelInfo,
        improvementStats: {
          ...user.improvementStats,
          ...profileStats,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user preferred primary language (Python, Java, C, C++, JavaScript)
// @route   PUT /api/users/language
// @access  Private
exports.updatePreferredLanguage = async (req, res, next) => {
  try {
    let { language } = req.body;
    if (language === 'C#') language = 'C';
    const allowed = ['Python', 'Java', 'C', 'C++', 'JavaScript'];

    if (!language || !allowed.includes(language)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid language: Python, Java, C, C++, or JavaScript',
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.preferredLanguage = language;
    if (!user.languageProgress) {
      user.languageProgress = {};
    }
    if (!user.languageProgress[language]) {
      user.languageProgress[language] = {
        completedMissions: [],
        completedChallenges: [],
        attempts: 0,
        successfulAttempts: 0,
        accuracy: 100,
        currentZone: 'foundations',
        currentLevel: 1,
      };
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: `Primary language set to ${language}`,
      preferredLanguage: user.preferredLanguage,
      languageProgress: user.languageProgress,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get progress separated by language
// @route   GET /api/users/language-progress
// @access  Private
exports.getLanguageProgress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const currentLang = user.preferredLanguage || 'Python';
    const profile = await evaluateUserSkillProfile(user, currentLang);

    res.status(200).json({
      success: true,
      preferredLanguage: currentLang,
      languageProgress: user.languageProgress || {},
      currentProfile: profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user detailed progress and statistics
// @route   GET /api/users/progress
// @access  Private
exports.getProgress = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate(
      'solvedChallenges.challengeId',
      'difficulty isBoss isDebugging category'
    );

    const totalSubmissions = await Submission.countDocuments({ userId, type: 'submit' });
    const acceptedSubmissions = await Submission.countDocuments({
      userId,
      type: 'submit',
      status: 'Accepted',
    });

    const successRate =
      totalSubmissions > 0
        ? Math.round((acceptedSubmissions / totalSubmissions) * 100)
        : 0;

    // Difficulty & category breakdown
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;
    let bossSolved = 0;
    let debuggingSolved = 0;

    (user.solvedChallenges || []).forEach((item) => {
      if (item.isBoss) bossSolved++;
      if (item.isDebugging) debuggingSolved++;
      if (item.challengeId) {
        if (item.challengeId.difficulty === 'Easy') easySolved++;
        if (item.challengeId.difficulty === 'Medium') mediumSolved++;
        if (item.challengeId.difficulty === 'Hard') hardSolved++;
      }
    });

    const totalEasy = await Challenge.countDocuments({ difficulty: 'Easy', isBoss: false, isDebugging: false });
    const totalMedium = await Challenge.countDocuments({ difficulty: 'Medium', isBoss: false, isDebugging: false });
    const totalHard = await Challenge.countDocuments({ difficulty: 'Hard', isBoss: false, isDebugging: false });
    const totalBoss = await Challenge.countDocuments({ isBoss: true });
    const totalDebugging = await Challenge.countDocuments({ isDebugging: true });

    // Recent 5 solved challenges
    const recentSolved = await Submission.find({ userId, status: 'Accepted', type: 'submit' })
      .populate('challengeId', 'title difficulty slug isBoss problemId')
      .sort({ createdAt: -1 })
      .limit(5);

    const levelInfo = calculateLevel(user.xp);
    const skillProfile = await evaluateUserSkillProfile(user, user.preferredLanguage || 'Python');

    res.status(200).json({
      success: true,
      stats: {
        totalAttempted: totalSubmissions,
        totalSolved: (user.solvedChallenges || []).length,
        successRate,
        currentXp: user.xp,
        currentLevel: levelInfo.level,
        title: levelInfo.title,
        levelInfo,
        coins: user.coins,
        streak: user.streak,
        autonomyIndex: user.autonomyIndex || 100,
        preferredLanguage: user.preferredLanguage || 'Python',
        consecutiveSolves: user.consecutiveSolves || 0,
        achievementsCount: (user.achievements || []).length,
        dailyBattlesCount: (user.dailyBattleHistory || []).filter((b) => b.passed).length,
        skillProfile,
        distribution: {
          easy: { solved: easySolved, total: totalEasy },
          medium: { solved: mediumSolved, total: totalMedium },
          hard: { solved: hardSolved, total: totalHard },
          boss: { solved: bossSolved, total: totalBoss },
          debugging: { solved: debuggingSolved, total: totalDebugging },
        },
        recentSolved,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all achievements with unlock status
// @route   GET /api/users/achievements
// @access  Private
exports.getUserAchievements = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const allAchievements = await Achievement.find().sort({ requirementValue: 1 });

    const unlockedMap = new Map();
    (user.achievements || []).forEach((a) => {
      unlockedMap.set(a.code, a.unlockedAt);
    });

    const solvedCount = (user.solvedChallenges || []).length;
    const hardCount = (user.solvedChallenges || []).filter(
      (s) => s.difficulty === 'Hard'
    ).length;
    const bossCount = (user.solvedChallenges || []).filter((s) => s.isBoss).length;
    const dailyBattleCount = (user.dailyBattleHistory || []).filter((b) => b.passed).length;

    const achievements = allAchievements.map((ach) => {
      const isUnlocked = unlockedMap.has(ach.code);
      let currentProgress = 0;

      switch (ach.requirementType) {
        case 'challenges_count':
          currentProgress = solvedCount;
          break;
        case 'streak_days':
          currentProgress = user.streak || 0;
          break;
        case 'boss_slain':
          currentProgress = bossCount;
          break;
        case 'hard_count':
          currentProgress = hardCount;
          break;
        case 'daily_battles_count':
          currentProgress = dailyBattleCount;
          break;
        case 'xp_total':
          currentProgress = user.xp || 0;
          break;
        case 'reach_level':
          currentProgress = user.level || 1;
          break;
        default:
          currentProgress = 0;
      }

      const progressPercent = Math.min(
        100,
        Math.round((currentProgress / ach.requirementValue) * 100)
      );

      return {
        _id: ach._id,
        code: ach.code,
        name: ach.name,
        description: ach.description,
        requirement: ach.requirement,
        requirementType: ach.requirementType,
        requirementValue: ach.requirementValue,
        icon: ach.icon,
        badgeColor: ach.badgeColor,
        xpReward: ach.xpReward,
        coinReward: ach.coinReward,
        isUnlocked,
        unlockedAt: isUnlocked ? unlockedMap.get(ach.code) : null,
        currentProgress: Math.min(currentProgress, ach.requirementValue),
        progressPercent,
      };
    });

    res.status(200).json({
      success: true,
      count: achievements.length,
      unlockedCount: unlockedMap.size,
      achievements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete first-time onboarding (Language & Level selection)
// @route   PUT /api/users/onboarding
// @access  Private
exports.saveOnboarding = async (req, res, next) => {
  try {
    const { language, level } = req.body;
    const progressionService = require('../services/progressionService');
    const user = await User.findById(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const selectedLang = language || 'Python';
    user.currentLanguage = selectedLang;
    user.preferredLanguage = selectedLang;

    const validLevels = ['Beginner', 'Intermediate', 'Advanced'];
    const chosenLevel = validLevels.includes(level) ? level : 'Beginner';
    user.selectedLevel = chosenLevel;
    user.onboardingCompleted = true;
    user.isFirstLogin = false;

    // Check if user already satisfies unlock requirements for this level
    const qual = progressionService.calculateQualifyingProgress(user);
    if (qual.isSatisfied) {
      user.dsaUnlocked = true;
    }

    await user.save();
    const progressionState = await progressionService.getFullProgressionState(user);

    res.status(200).json({
      success: true,
      message: 'Onboarding completed successfully',
      user: user.toJSON(),
      progression: progressionState,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user's skill level (Beginner, Intermediate, Advanced)
// @route   PUT /api/users/skill-level
// @access  Private
exports.updateSkillLevel = async (req, res, next) => {
  try {
    const { level } = req.body;
    const validLevels = ['Beginner', 'Intermediate', 'Advanced'];
    if (!validLevels.includes(level)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid skill level. Choose from Beginner, Intermediate, or Advanced.',
      });
    }

    const progressionService = require('../services/progressionService');
    const user = await User.findById(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.selectedLevel = level;
    const qual = progressionService.calculateQualifyingProgress(user);
    user.dsaUnlocked = qual.isSatisfied;

    if (!user.gatedModes) user.gatedModes = new Map();
    user.gatedModes.set('dsa', qual.isSatisfied);
    user.gatedModes.set('hardChallenges', qual.isSatisfied);

    await user.save();
    const progressionState = await progressionService.getFullProgressionState(user);

    res.status(200).json({
      success: true,
      message: `Skill level updated to ${level}`,
      progression: progressionState,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's full skill progression & DSA unlock state
// @route   GET /api/users/progression
// @access  Private
exports.getProgression = async (req, res, next) => {
  try {
    const progressionService = require('../services/progressionService');
    const user = await User.findById(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const progressionState = await progressionService.getFullProgressionState(user);

    res.status(200).json({
      success: true,
      progression: progressionState,
    });
  } catch (error) {
    next(error);
  }
};
