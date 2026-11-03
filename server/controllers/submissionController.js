const Quest = require('../models/Quest');
const User = require('../models/User');
const Submission = require('../models/Submission');
const { executeQuestTestHarness, getLanguageId } = require('../services/judge0Service');

const STREAK_MILESTONES = {
  3: { name: '3-Day Spark', bonusXp: 50, bonusCoins: 10 },
  7: { name: '7-Day Flame', bonusXp: 150, bonusCoins: 25 },
  14: { name: '14-Day Inferno', bonusXp: 300, bonusCoins: 50 },
  30: { name: '30-Day Supernova', bonusXp: 1000, bonusCoins: 150 },
};

function updateStreak(user, quest) {
  const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"

  if (!user.streak) {
    user.streak = { count: 0, maxStreak: 0, lastSolvedDate: null, freezes: 1, milestones: [], history: [] };
  }

  const lastDateStr = user.streak.lastSolvedDate;
  let streakIncremented = false;

  if (!lastDateStr) {
    user.streak.count = 1;
    streakIncremented = true;
  } else if (lastDateStr === today) {
    // Already solved today, keep streak
  } else {
    const last = new Date(lastDateStr);
    const curr = new Date(today);
    const diffTime = curr.getTime() - last.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      user.streak.count += 1;
      streakIncremented = true;
    } else {
      user.streak.count = 1;
      streakIncremented = true;
    }
  }

  user.streak.maxStreak = Math.max(user.streak.maxStreak || 0, user.streak.count);
  user.streak.lastSolvedDate = today;

  // Track history
  if (!user.streak.history) user.streak.history = [];
  user.streak.history.push({
    date: today,
    questId: quest._id,
    title: quest.title,
    xpEarned: quest.xpReward || 50,
  });

  // Check milestones
  let milestoneUnlocked = null;
  const currentCount = user.streak.count;
  if (!user.streak.milestones) user.streak.milestones = [];

  for (const [daysStr, reward] of Object.entries(STREAK_MILESTONES)) {
    const days = parseInt(daysStr, 10);
    if (currentCount >= days && !user.streak.milestones.includes(days)) {
      user.streak.milestones.push(days);
      user.xp = (user.xp || 0) + reward.bonusXp;
      user.coins = (user.coins || 0) + reward.bonusCoins;
      milestoneUnlocked = { days, ...reward };
    }
  }

  return { streakIncremented, milestoneUnlocked };
}

/**
 * @desc    Submit and evaluate solution against quest test cases with output diffing and anti-exploit XP logic
 * @route   POST /api/submissions/submit or POST /api/submissions/run
 * @access  Private
 */
exports.submitSolution = async (req, res, next) => {
  try {
    const Question = require('../models/Question');
    const { questId, questionId, sourceCode, code, languageId, isRunOnly, hintLevelUsed = 0, language } = req.body;
    const finalCode = sourceCode || code;
    const targetId = questionId || questId;
    const numLanguageId = getLanguageId(languageId || language);

    if (!targetId || !finalCode) {
      return res.status(400).json({
        success: false,
        message: 'Please provide questionId (or questId) and sourceCode',
      });
    }

    let problem = null;
    let isQuestionModel = false;
    let isChallengeModel = false;
    try {
      problem = await Question.findById(targetId);
      if (problem) isQuestionModel = true;
    } catch (e) {}

    if (!problem) {
      try {
        const Challenge = require('../models/Challenge');
        problem = await Challenge.findById(targetId);
        if (problem) isChallengeModel = true;
      } catch (e) {}
    }

    if (!problem) {
      problem = await Quest.findById(targetId);
    }

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Programming question not found',
      });
    }

    const user = await User.findById(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Determine allowed guided syntax-error attempts based on challenge difficulty:
    // Beginner: 1 guided attempt
    // Intermediate: 2 guided attempts
    // Advanced: 3 guided attempts
    const rawDiff = String(problem.difficulty || problem.uiDifficultyLabel || 'Beginner').toLowerCase();
    let allowedSyntaxAttempts = 1;
    if (rawDiff.includes('medium') || rawDiff.includes('intermediate') || problem.level === 2) {
      allowedSyntaxAttempts = 2;
    } else if (rawDiff.includes('hard') || rawDiff.includes('advanced') || rawDiff.includes('expert') || problem.level >= 3) {
      allowedSyntaxAttempts = 3;
    }

    let syntaxAttemptsCount = Number(req.body.syntaxAttemptsCount) || 0;
    let syntaxGuidanceExhausted = Boolean(req.body.syntaxGuidanceExhausted) || (syntaxAttemptsCount >= allowedSyntaxAttempts);
    let isSyntaxError = false;
    let guidedSyntaxHelp = false;
    let displayError = null;

    // Handle Custom Input Run
    if (req.body.customInput !== undefined && req.body.customInput !== null && String(req.body.customInput).trim().length > 0 && isRunOnly) {
      const { runSingleTestCase } = require('../services/judge0Service');
      const customRes = await runSingleTestCase(finalCode, numLanguageId, String(req.body.customInput), '');
      return res.status(200).json({
        success: !customRes.error && customRes.status !== 'RUNTIME_ERROR' && customRes.status !== 'COMPILATION_ERROR',
        isCustom: true,
        input: req.body.customInput,
        actualOutput: customRes.actualOutput,
        error: customRes.error,
        executionTime: customRes.executionTime,
        status: customRes.status || 'EXECUTED',
      });
    }

    // Determine test cases to run
    const rawCases = isRunOnly
      ? (problem.sampleTestCases && problem.sampleTestCases.length > 0
          ? problem.sampleTestCases
          : (problem.testCases || []).filter((tc) => !tc.isHidden))
      : (problem.testCases && problem.testCases.length > 0 ? problem.testCases : problem.sampleTestCases || []);

    const testCasesToRun = rawCases.map((tc, idx) => {
      const item = tc.toObject ? tc.toObject() : { ...tc };
      const exp = (item.expectedOutput !== undefined && item.expectedOutput !== null && String(item.expectedOutput).trim().length > 0)
        ? String(item.expectedOutput).trim()
        : ((item.output !== undefined && item.output !== null) ? String(item.output).trim() : '');
      return {
        ...item,
        testCaseIndex: idx + 1,
        expectedOutput: exp,
        output: exp,
        isHidden: isRunOnly ? false : Boolean(item.isHidden),
      };
    });

    // Execute through local sandbox / Judge0
    let harnessResult;
    try {
      harnessResult = await executeQuestTestHarness(
        finalCode,
        numLanguageId,
        testCasesToRun
      );
    } catch (evalErr) {
      return res.status(200).json({
        success: false,
        status: 'RUNTIME_ERROR',
        testResults: [],
        passedTests: 0,
        totalTests: testCasesToRun.length,
        executionTime: '0.00s',
        error: evalErr.message || 'Execution failed',
        pointsAwarded: 0,
        score: 0,
        xpAwarded: 0,
        coinsAwarded: 0,
        alreadyCompleted: false,
        isFirstSolve: false,
        isSyntaxError: false,
        guidedSyntaxHelp: false,
        syntaxAttemptsCount,
        allowedSyntaxAttempts,
        syntaxGuidanceExhausted,
      });
    }

    // Process syntax-error guidance when execution fails
    if (!harnessResult.success) {
      const failedTc = (harnessResult.testResults || []).find((tc) => !tc.passed) || (harnessResult.testResults || [])[0];
      const rawError = (failedTc?.error || harnessResult.error || '').trim();

      isSyntaxError = /SyntaxError|IndentationError/i.test(rawError);

      if (isSyntaxError) {
        syntaxAttemptsCount += 1;

        // Extract line number if present in error message
        const lineMatch = rawError.match(/Line\s*(\d+)/i) || rawError.match(/line\s*(\d+)/i);
        const errorLine = lineMatch ? lineMatch[1] : null;

        if (syntaxAttemptsCount <= allowedSyntaxAttempts) {
          // Guided attempt: point student to line without revealing exact correction
          guidedSyntaxHelp = true;
          syntaxGuidanceExhausted = false;
          displayError = errorLine
            ? `Check line ${errorLine}. There may be a syntax mistake on this line.`
            : 'Check your code syntax. There may be a syntax mistake in your code.';
        } else {
          // Guided attempts exhausted: reveal full syntax error trace
          guidedSyntaxHelp = false;
          syntaxGuidanceExhausted = true;
          displayError = rawError;
        }

        if (failedTc) {
          failedTc.error = displayError;
        }
      } else {
        displayError = rawError;
      }
    }

    // Check if user already solved this question previously
    const alreadyCompleted = (user.completedQuests || []).some(
      (id) => id.toString() === problem._id.toString()
    );

    let pointsAwarded = 0;
    let xpAwarded = 0;
    let coinsAwarded = 0;
    let isFirstSolve = false;
    let isLevelUp = false;
    let unlockedNewLevel = null;
    let streakMilestone = null;
    const oldLevel = user.level || 1;

    // Calculate points based on progressive hints:
    // No Hint = 100 pts, Hint 1 = 75 pts, Hint 2 = 50 pts, Hint 3 = 25 pts
    const basePoints = problem.basePoints || 100;
    const parsedHintLevel = Number(hintLevelUsed) || 0;
    if (harnessResult.success) {
      if (parsedHintLevel === 1) pointsAwarded = Math.round(basePoints * 0.75);
      else if (parsedHintLevel === 2) pointsAwarded = Math.round(basePoints * 0.50);
      else if (parsedHintLevel === 3) pointsAwarded = Math.round(basePoints * 0.25);
      else pointsAwarded = basePoints;

      // Integrate syntax guidance: if fixed ONLY after exhausting allowed attempts, apply 20% reward reduction
      if (syntaxGuidanceExhausted) {
        pointsAwarded = Math.round(pointsAwarded * 0.8);
      }
    }

    const resolvedLangName = (typeof languageId === 'string' && isNaN(languageId))
      ? languageId
      : (language || 'Python');

    const progressionService = require('../services/progressionService');
    let progressionResult = null;

    if (harnessResult.success && !isRunOnly) {
      if (!alreadyCompleted) {
        isFirstSolve = true;
        xpAwarded = problem.xpReward || 50;
        coinsAwarded = problem.coinReward || 10;

        if (problem.learningMode === 'daily') {
          xpAwarded += problem.dailyBonusXp || 25;
        }

        user.xp = (user.xp || 0) + xpAwarded;
        user.coins = (user.coins || 0) + coinsAwarded;
        user.totalPoints = (user.totalPoints || 0) + pointsAwarded;
        user.questionsSolved = (user.questionsSolved || 0) + 1;

        if (parsedHintLevel === 0) {
          user.solvedIndependently = (user.solvedIndependently || 0) + 1;
        } else {
          user.solvedWithHints = (user.solvedWithHints || 0) + 1;
          user.hintsUsedCount = (user.hintsUsedCount || 0) + 1;
        }

        user.completedQuests.push(problem._id);

        // Record genuine verified completion in skill progression system
        progressionResult = await progressionService.recordQuestionCompletion(
          user,
          problem,
          resolvedLangName
        );

        // Level-up formula
        const newLevel = Math.floor(user.xp / 100) + 1;
        if (newLevel > oldLevel) {
          isLevelUp = true;
          user.level = newLevel;
        }

        // Streak update
        const streakResult = updateStreak(user, problem);
        if (streakResult?.milestoneUnlocked) {
          streakMilestone = streakResult.milestoneUnlocked;
        }

        // Check if next level roadmap tier is unlocked
        const questLevel = problem.level || problem.tier || 1;
        if (!user.unlockedLevels) user.unlockedLevels = [1];
        if (questLevel < 6 && !user.unlockedLevels.includes(questLevel + 1)) {
          user.unlockedLevels.push(questLevel + 1);
          unlockedNewLevel = questLevel + 1;
        }

        user.lastActivity = new Date();
        await user.save();
      } else {
        pointsAwarded = 0;
        xpAwarded = 0;
        coinsAwarded = 0;
        isFirstSolve = false;
      }
    }

    if (!isRunOnly) {
      user.questionsAttempted = (user.questionsAttempted || 0) + 1;
      await user.save();
    }

    // Save Submission record to DB for audit trail and history
    let submission = null;
    let updatedAutonomy = user.autonomyIndex || 100;

    if (!isRunOnly) {
      const resolvedLangName = (typeof languageId === 'string' && isNaN(languageId))
        ? languageId
        : (language || 'Python');

      submission = await Submission.create({
        userId: user._id,
        questionId: isQuestionModel ? problem._id : null,
        challengeId: isChallengeModel ? problem._id : null,
        questId: (!isQuestionModel && !isChallengeModel) ? problem._id : null,
        questionTitle: problem.title,
        language: resolvedLangName,
        code: finalCode,
        languageId: numLanguageId,
        status: harnessResult.status,
        score: harnessResult.success ? pointsAwarded : 0,
        basePoints,
        hintLevelUsed: parsedHintLevel,
        hintsUsed: parsedHintLevel > 0,
        syntaxAttemptsCount,
        syntaxGuidanceExhausted,
        executionTime: harnessResult.executionTime,
        testResults: harnessResult.testResults,
        passedTests: harnessResult.passedTests,
        totalTests: problem.testCases?.length || harnessResult.totalTests,
        xpEarned: xpAwarded,
        coinsEarned: coinsAwarded,
        isFirstSolve,
        alreadyCompleted,
      });

      // Update and persist user's Autonomy Index dynamically
      try {
        const { updateUserAutonomy } = require('../services/autonomyService');
        updatedAutonomy = await updateUserAutonomy(user._id);
        user.autonomyIndex = updatedAutonomy;
      } catch (autonomyErr) {
        console.error('[Autonomy] Error updating autonomy index:', autonomyErr);
      }
    }

    res.status(200).json({
      success: harnessResult.success,
      status: harnessResult.status,
      testResults: harnessResult.testResults,
      passedTests: harnessResult.passedTests,
      totalTests: testCasesToRun.length,
      executionTime: harnessResult.executionTime,
      error: displayError,
      isSyntaxError,
      guidedSyntaxHelp,
      syntaxAttemptsCount,
      allowedSyntaxAttempts,
      syntaxGuidanceExhausted,
      pointsAwarded,
      score: pointsAwarded,
      hintLevelUsed: parsedHintLevel,
      hintsUsed: parsedHintLevel > 0,
      totalPoints: user.totalPoints || 0,
      questionsSolved: user.questionsSolved || 0,
      autonomyIndex: user.autonomyIndex || updatedAutonomy,
      dsaUnlocked: user.dsaUnlocked || false,
      xpAwarded,
      coinsAwarded,
      alreadyCompleted,
      isFirstSolve,
      currentLevel: user.level || 1,
      isLevelUp,
      unlockedNewLevel,
      streakMilestone,
      currentStreak: user.streak?.count || 0,
      maxStreak: user.streak?.maxStreak || 0,
      totalXp: user.xp || 0,
      totalCoins: user.coins || 0,
      submissionId: submission ? submission._id : null,
      progression: progressionResult?.qualifyingProgress || progressionService.calculateQualifyingProgress(user),
      newlyUnlockedDSA: Boolean(progressionResult?.newlyUnlockedDSA),
    });
  } catch (error) {
    next(error);
  }
};

// Aliases for route flexibility and backwards compatibility
exports.runSubmission = exports.submitSolution;

exports.runCode = (req, res, next) => {
  req.body.isRunOnly = true;
  exports.submitSolution(req, res, next);
};

exports.submitCode = (req, res, next) => {
  req.body.isRunOnly = false;
  exports.submitSolution(req, res, next);
};

// @desc    Get user submissions
// @route   GET /api/submissions
// @access  Private
exports.getSubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ userId: req.user.id })
      .populate('questId', 'title difficulty xpReward coinReward slug level levelName learningMode')
      .sort({ createdAt: -1 })
      .limit(30);

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserSubmissions = exports.getSubmissions;

exports.getSubmissionById = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id).populate('questId');
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }
    res.status(200).json({ success: true, submission });
  } catch (error) {
    next(error);
  }
};
