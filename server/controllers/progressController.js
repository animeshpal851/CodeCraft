const User = require('../models/User');
const Question = require('../models/Question');
const Submission = require('../models/Submission');
const ProgrammingProgress = require('../models/ProgrammingProgress');
const DSAProgress = require('../models/DSAProgress');

/**
 * @desc    Get comprehensive user progress and analytics across all 4 languages
 * @route   GET /api/progress/analytics
 * @access  Private
 */
exports.getUserProgress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const allQuestions = await Question.find({});
    const totalQuestions = allQuestions.length;
    const fundamentalsQuestions = allQuestions.filter(
      (q) => !q.isDSA && q.stage !== 'Data Structures' && q.stage !== 'Algorithms'
    );
    const dsaQuestions = allQuestions.filter((q) => q.isDSA || q.stage === 'Data Structures' || q.stage === 'Algorithms');

    const completedIds = new Set((user.completedQuests || []).map((id) => id.toString()));

    const fundamentalsSolved = fundamentalsQuestions.filter((q) =>
      completedIds.has(q._id.toString())
    ).length;

    const dsaSolved = dsaQuestions.filter((q) => completedIds.has(q._id.toString())).length;

    const fundamentalsPercentage = fundamentalsQuestions.length > 0
      ? Math.round((fundamentalsSolved / fundamentalsQuestions.length) * 100)
      : 0;

    const dsaPercentage = dsaQuestions.length > 0
      ? Math.round((dsaSolved / dsaQuestions.length) * 100)
      : 0;

    const progressionService = require('../services/progressionService');
    const progressionState = await progressionService.getFullProgressionState(user);
    const isDSAUnlocked = Boolean(user.dsaUnlocked);

    // Difficulty breakdown
    const difficultyStats = {
      Easy: {
        total: allQuestions.filter((q) => q.difficulty === 'Easy').length,
        solved: allQuestions.filter((q) => q.difficulty === 'Easy' && completedIds.has(q._id.toString())).length,
      },
      Medium: {
        total: allQuestions.filter((q) => q.difficulty === 'Medium').length,
        solved: allQuestions.filter((q) => q.difficulty === 'Medium' && completedIds.has(q._id.toString())).length,
      },
      Hard: {
        total: allQuestions.filter((q) => q.difficulty === 'Hard').length,
        solved: allQuestions.filter((q) => q.difficulty === 'Hard' && completedIds.has(q._id.toString())).length,
      },
    };

    // Submissions aggregation for independent vs hint solves
    const submissions = await Submission.find({ userId: user._id });
    const solvedSubmissions = submissions.filter((s) => s.status === 'ACCEPTED');
    const independentSolves = user.solvedIndependently || solvedSubmissions.filter((s) => !s.hintsUsed && (!s.hintLevelUsed || s.hintLevelUsed === 0)).length;
    const hintedSolves = user.solvedWithHints || solvedSubmissions.filter((s) => s.hintsUsed || s.hintLevelUsed > 0).length;

    // Separate progress per language (All 5 supported languages: Python, Java, C, C++, JavaScript)
    const languages = ['Python', 'Java', 'C', 'C++', 'JavaScript'];
    const languageBreakdown = {};

    for (const lang of languages) {
      const langSubmissions = submissions.filter(
        (s) => s.language?.toLowerCase() === lang.toLowerCase() && s.status === 'ACCEPTED'
      );
      const uniqueSolvedInLang = new Set(langSubmissions.map((s) => (s.questionId || s.questId)?.toString())).size;
      const langPoints = langSubmissions.reduce((sum, s) => sum + (s.score || 0), 0);

      languageBreakdown[lang] = {
        name: lang,
        questionsSolved: uniqueSolvedInLang,
        totalPoints: langPoints,
        percentage: totalQuestions > 0 ? Math.round((uniqueSolvedInLang / totalQuestions) * 100) : 0,
        isActive: user.currentLanguage === lang,
      };
    }

    // Calculate dynamic Problem-Solving Autonomy Index
    let autonomyIndex = 100;
    try {
      const { calculateUserAutonomy } = require('../services/autonomyService');
      autonomyIndex = await calculateUserAutonomy(user._id, user);
      if (user.autonomyIndex !== autonomyIndex) {
        user.autonomyIndex = autonomyIndex;
        await user.save();
      }
    } catch (autonomyErr) {
      console.error('[ProgressController] Error calculating autonomy index:', autonomyErr);
      autonomyIndex = user.autonomyIndex || 100;
    }

    res.status(200).json({
      success: true,
      currentLanguage: user.currentLanguage || 'Python',
      currentStage: user.currentStage || 'Programming Fundamentals',
      totalPoints: user.totalPoints || 0,
      questionsSolved: user.questionsSolved || completedIds.size,
      questionsAttempted: user.questionsAttempted || submissions.length,
      solvedIndependently: independentSolves,
      solvedWithHints: hintedSolves,
      hintsUsedCount: user.hintsUsedCount || 0,
      autonomyIndex,
      fundamentalsSolved,
      fundamentalsTotal: fundamentalsQuestions.length,
      fundamentalsPercentage,
      dsaUnlocked: isDSAUnlocked,
      dsaSolved,
      dsaTotal: dsaQuestions.length,
      dsaPercentage,
      difficultyStats,
      languageBreakdown,
      progression: progressionState,
      lastActivity: user.lastActivity || new Date(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Set user's active programming language
 * @route   PUT /api/progress/language
 * @access  Private
 */
exports.setActiveLanguage = async (req, res, next) => {
  try {
    const { language } = req.body;
    const validLanguages = ['Python', 'Java', 'C', 'C++', 'JavaScript'];

    if (!validLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid language. Choose from Python, Java, C, C++, or JavaScript.',
      });
    }

    const user = await User.findById(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.currentLanguage = language;
    if (!user.selectedLanguages.includes(language)) {
      user.selectedLanguages.push(language);
    }
    user.lastActivity = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: `Active language updated to ${language}`,
      currentLanguage: user.currentLanguage,
      selectedLanguages: user.selectedLanguages,
    });
  } catch (error) {
    next(error);
  }
};
