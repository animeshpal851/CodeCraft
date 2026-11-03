const Challenge = require('../models/Challenge');
const User = require('../models/User');
const Submission = require('../models/Submission');
const { executeQuestTestHarness, getLanguageId, runSingleTestCase } = require('../services/judge0Service');

// @desc    Get all challenges with filtering & search
// @route   GET /api/challenges
// @access  Public (Optional auth for solved status)
exports.getChallenges = async (req, res, next) => {
  try {
    const {
      challengeType,
      type,
      difficulty,
      language,
      isBoss,
      isDaily,
      isDSA,
      category,
      search,
      status, // 'solved' or 'unsolved'
    } = req.query;

    const query = {};
    const finalType = challengeType || type;
    if (finalType && finalType !== 'all' && finalType !== 'All') {
      query.challengeType = finalType;
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    if (isBoss !== undefined && isBoss !== '') {
      query.isBoss = isBoss === 'true';
    }

    if (isDaily !== undefined && isDaily !== '') {
      query.isDaily = isDaily === 'true';
    }

    if (isDSA !== undefined && isDSA !== '') {
      query.isDSA = isDSA === 'true';
    }

    if (category) {
      query.category = category;
    }

    if (language) {
      query.supportedLanguages = language.toLowerCase();
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { story: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    let challenges = await Challenge.find(query)
      .select('-testCases') // Exclude raw test cases from list view
      .sort({ isBoss: -1, order: 1, createdAt: -1 });

    // If user is authenticated, attach solved state
    let solvedIds = new Set();
    if (req.user) {
      const user = await User.findById(req.user.id).select('solvedChallenges');
      if (user && user.solvedChallenges) {
        solvedIds = new Set(user.solvedChallenges.map((s) => s.challengeId.toString()));
      }
    }

    let formattedChallenges = challenges.map((c) => {
      const doc = c.toObject();
      doc.isSolved = solvedIds.has(c._id.toString());
      if (doc.challengeType === 'output_prediction' && !doc.isSolved) {
        delete doc.correctAnswer;
        delete doc.explanation;
      }
      return doc;
    });

    if (status === 'solved') {
      formattedChallenges = formattedChallenges.filter((c) => c.isSolved);
    } else if (status === 'unsolved') {
      formattedChallenges = formattedChallenges.filter((c) => !c.isSolved);
    }

    res.status(200).json({
      success: true,
      count: formattedChallenges.length,
      challenges: formattedChallenges,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single challenge by ID or slug
// @route   GET /api/challenges/:idOrSlug
// @access  Public (Optional auth for solved status)
exports.getChallenge = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let challenge;

    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      challenge = await Challenge.findById(idOrSlug);
    } else {
      challenge = await Challenge.findOne({ slug: idOrSlug });
    }

    if (!challenge) {
      const Question = require('../models/Question');
      const Quest = require('../models/Quest');
      let q = null;
      if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
        q = await Question.findById(idOrSlug);
        if (!q) q = await Quest.findById(idOrSlug);
      } else {
        q = await Question.findOne({ slug: idOrSlug });
        if (!q) q = await Quest.findOne({ slug: idOrSlug });
      }

      if (q) {
        const raw = q.toObject ? q.toObject() : q;
        let starterTemplates = { python: '', c: '', cpp: '' };
        if (raw.starterTemplates && typeof raw.starterTemplates === 'object') {
          starterTemplates = { ...starterTemplates, ...raw.starterTemplates };
        }
        if (raw.starterCode && typeof raw.starterCode === 'object') {
          starterTemplates = { ...starterTemplates, ...raw.starterCode };
        } else if (typeof raw.starterCode === 'string') {
          starterTemplates.python = raw.starterCode;
        }

        const sampleCases = (raw.sampleTestCases && raw.sampleTestCases.length > 0)
          ? raw.sampleTestCases.map((tc, idx) => ({
              index: idx + 1,
              input: tc.input || '',
              output: tc.output || tc.expectedOutput || '',
              expectedOutput: tc.expectedOutput || tc.output || '',
              explanation: tc.explanation || '',
            }))
          : (raw.testCases || []).filter(tc => !tc.isHidden).map((tc, idx) => ({
              index: idx + 1,
              input: tc.input || '',
              output: tc.output || tc.expectedOutput || '',
              expectedOutput: tc.expectedOutput || tc.output || '',
              explanation: tc.explanation || '',
            }));

        return res.status(200).json({
          success: true,
          challenge: {
            _id: raw._id,
            title: raw.title,
            slug: raw.slug || raw.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: raw.problemStatement || raw.description || raw.story || raw.directSpec || raw.storyLore || '',
            story: raw.story || raw.storyLore || '',
            category: raw.topic || raw.category || 'DSA',
            difficulty: raw.difficulty || 'Easy',
            points: raw.basePoints || raw.points || raw.xpReward || 100,
            xpReward: raw.xpReward || 100,
            starterTemplates,
            starterCode: starterTemplates,
            sampleTestCases: sampleCases,
            testCases: sampleCases,
            hints: (raw.hints || []).map((h, i) => ({
              level: h.level || i + 1,
              text: h.text || h.content || '',
              xpCost: (h.level || i + 1) * 5,
            })),
            isDSA: Boolean(raw.isDSA),
            isSolved: false,
          },
        });
      }

      return res.status(404).json({
        success: false,
        message: 'Challenge not found',
      });
    }

    const doc = challenge.toObject();

    // Extract visible sample test cases with clean expected output & explanation
    doc.sampleTestCases = (doc.sampleTestCases && doc.sampleTestCases.length > 0)
      ? doc.sampleTestCases.map((tc, idx) => ({
          index: idx + 1,
          input: tc.input || '',
          output: tc.output || tc.expectedOutput || '',
          expectedOutput: tc.expectedOutput || tc.output || '',
          explanation: tc.explanation || '',
        }))
      : (doc.testCases || [])
          .filter((tc) => !tc.isHidden)
          .map((tc, idx) => ({
            index: idx + 1,
            input: tc.input || '',
            output: tc.output || tc.expectedOutput || '',
            expectedOutput: tc.expectedOutput || tc.output || '',
            explanation: tc.explanation || '',
          }));

    delete doc.hiddenTestCases;
    doc.testCases = doc.sampleTestCases;

    // Attach solved status if user is logged in
    if (req.user) {
      const user = await User.findById(req.user.id).select('solvedChallenges');
      const isSolved = user?.solvedChallenges?.some(
        (s) => s.challengeId.toString() === challenge._id.toString()
      );
      doc.isSolved = Boolean(isSolved);
    } else {
      doc.isSolved = false;
    }

    // For output prediction challenges, hide answer and explanation before solving
    if (doc.challengeType === 'output_prediction' && !doc.isSolved) {
      delete doc.correctAnswer;
      delete doc.explanation;
    }

    res.status(200).json({
      success: true,
      challenge: doc,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new challenge
// @route   POST /api/challenges
// @access  Private (Admin only)
exports.createChallenge = async (req, res, next) => {
  try {
    const {
      title,
      description,
      story,
      objective,
      difficulty,
      category,
      supportedLanguages,
      inputFormat,
      outputFormat,
      constraints,
      examples,
      testCases,
      starterCode,
      xpReward,
      coinReward,
      isBoss,
      bossMetadata,
    } = req.body;

    if (!title || !description || !difficulty) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and difficulty are required',
      });
    }

    if (!testCases || testCases.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one test case is required',
      });
    }

    const challenge = await Challenge.create({
      title,
      description,
      story: story || '',
      objective: objective || '',
      difficulty,
      category: category || 'General',
      supportedLanguages: supportedLanguages || ['python', 'c', 'cpp'],
      inputFormat: inputFormat || '',
      outputFormat: outputFormat || '',
      constraints: constraints || '',
      examples: examples || [],
      testCases: testCases || [],
      starterCode: starterCode || {},
      xpReward: Number(xpReward) || (difficulty === 'Easy' ? 10 : difficulty === 'Medium' ? 25 : 50),
      coinReward: Number(coinReward) || (difficulty === 'Easy' ? 20 : difficulty === 'Medium' ? 40 : 70),
      isBoss: Boolean(isBoss),
      bossMetadata: bossMetadata || {},
    });

    res.status(201).json({
      success: true,
      message: 'Challenge created successfully',
      challenge,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update challenge
// @route   PUT /api/challenges/:id
// @access  Private (Admin only)
exports.updateChallenge = async (req, res, next) => {
  try {
    let challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found',
      });
    }

    challenge = await Challenge.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Challenge updated successfully',
      challenge,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete challenge
// @route   DELETE /api/challenges/:id
// @access  Private (Admin only)
exports.deleteChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found',
      });
    }

    await Challenge.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Challenge deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get today's daily challenge
// @route   GET /api/challenges/daily/today
// @access  Public (Enhanced if authenticated)
exports.getDailyChallenge = async (req, res, next) => {
  try {
    let dailyChallenge = await Challenge.findOne({ isDaily: true });
    if (!dailyChallenge) {
      dailyChallenge = await Challenge.findOne({ challengeType: 'daily' });
    }
    if (!dailyChallenge) {
      dailyChallenge = await Challenge.findOne().sort({ createdAt: -1 });
    }

    if (!dailyChallenge) {
      return res.status(404).json({ success: false, message: 'No daily challenge available' });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    let isCompletedToday = false;
    let streakCount = 0;

    if (req.user) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) {
        isCompletedToday = user.lastDailyChallengeDate === todayStr;
        streakCount = user.streak?.count || 0;
      }
    }

    res.status(200).json({
      success: true,
      challenge: dailyChallenge,
      isCompletedToday,
      streak: streakCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get aggregate challenge stats for current user
// @route   GET /api/challenges/stats
// @access  Private
exports.getChallengeStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id || req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const types = ['quick', 'debugging', 'output_prediction', 'speed', 'daily', 'boss', 'dsa'];
    const availableCounts = {};
    for (const t of types) {
      availableCounts[t] = await Challenge.countDocuments({ challengeType: t });
    }
    const totalAvailable = await Challenge.countDocuments();

    const stats = user.challengeStats || {
      completedCount: 0,
      quickCount: 0,
      debuggingCount: 0,
      outputPredictionCount: 0,
      speedCount: 0,
      dailyCount: 0,
      bossCount: 0,
      dsaCount: 0,
      totalChallengeXp: 0,
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const isDailyCompletedToday = user.lastDailyChallengeDate === todayStr;

    res.status(200).json({
      success: true,
      stats: {
        completedCount: stats.completedCount || 0,
        totalAvailable,
        quickCount: stats.quickCount || 0,
        quickTotal: availableCounts.quick || 0,
        debuggingCount: stats.debuggingCount || 0,
        debuggingTotal: availableCounts.debugging || 0,
        outputPredictionCount: stats.outputPredictionCount || 0,
        outputPredictionTotal: availableCounts.output_prediction || 0,
        speedCount: stats.speedCount || 0,
        speedTotal: availableCounts.speed || 0,
        dailyCount: stats.dailyCount || 0,
        dailyTotal: availableCounts.daily || 0,
        bossCount: stats.bossCount || 0,
        bossTotal: availableCounts.boss || 0,
        dsaCount: stats.dsaCount || 0,
        dsaTotal: availableCounts.dsa || 0,
        totalChallengeXp: stats.totalChallengeXp || 0,
        isDailyCompletedToday,
        streak: user.streak?.count || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit solution for a challenge (Code or Output Prediction)
// @route   POST /api/challenges/:id/submit
// @access  Private
exports.submitChallenge = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { code, sourceCode, languageId, language, predictedOutput, selectedOption } = req.body;
    const finalCode = sourceCode || code;
    const isRunOnly = Boolean(req.body.isRunOnly);

    let challenge = null;
    if (id && id.match(/^[0-9a-fA-F]{24}$/)) {
      challenge = await Challenge.findById(id);
    } else if (id) {
      challenge = await Challenge.findOne({ slug: id });
    }

    if (!challenge) {
      const Question = require('../models/Question');
      const Quest = require('../models/Quest');
      if (id && id.match(/^[0-9a-fA-F]{24}$/)) {
        challenge = await Question.findById(id);
        if (!challenge) challenge = await Quest.findById(id);
      } else if (id) {
        challenge = await Question.findOne({ slug: id });
        if (!challenge) challenge = await Quest.findOne({ slug: id });
      }
    }

    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge not found' });
    }

    let user = null;
    if (req.user) {
      user = await User.findById(req.user.id || req.user._id);
    }

    if (!isRunOnly && !user) {
      return res.status(401).json({ success: false, message: 'Authentication required to submit challenge solution' });
    }

    const todayStr = new Date().toISOString().split('T')[0];

    // CASE 1: OUTPUT PREDICTION CHALLENGE
    if (challenge.challengeType === 'output_prediction') {
      const userPrediction = (predictedOutput !== undefined ? predictedOutput : selectedOption || '').trim();
      const expectedAnswer = (challenge.correctAnswer || '').trim();
      const isCorrect = userPrediction.toLowerCase() === expectedAnswer.toLowerCase();

      if (!isCorrect) {
        try {
          await Submission.create({
            userId: user._id,
            challengeId: challenge._id,
            questionTitle: challenge.title,
            language: 'Python',
            languageId: 71,
            code: userPrediction || '[No prediction provided]',
            status: 'WRONG_ANSWER',
            score: 0,
            isFirstSolve: false,
          });
        } catch (subErr) {
          console.error('[Submission] Error saving failed prediction:', subErr);
        }

        let updatedAutonomy = user.autonomyIndex || 100;
        try {
          const { updateUserAutonomy } = require('../services/autonomyService');
          updatedAutonomy = await updateUserAutonomy(user._id);
          user.autonomyIndex = updatedAutonomy;
        } catch (autonomyErr) {
          console.error('[Autonomy] Error updating autonomy:', autonomyErr);
        }

        return res.status(200).json({
          success: false,
          isCorrect: false,
          gamifiedMessage: 'Incorrect output. Review the execution trace and try again.',
          userPrediction,
          correctAnswer: expectedAnswer,
          explanation: challenge.explanation || 'Check iteration values and operator evaluation order.',
          xpEarned: 0,
          autonomyIndex: updatedAutonomy,
        });
      }

      // Check if already solved
      const alreadySolved = (user.solvedChallenges || []).some(
        (s) => s.challengeId.toString() === challenge._id.toString()
      );

      let xpAwarded = 0;
      if (!alreadySolved) {
        xpAwarded = challenge.xpReward || 50;
        user.xp = (user.xp || 0) + xpAwarded;
        user.totalPoints = (user.totalPoints || 0) + xpAwarded;
        user.coins = (user.coins || 0) + (challenge.coinReward || 15);

        if (!user.challengeStats) {
          user.challengeStats = { completedCount: 0, quickCount: 0, debuggingCount: 0, outputPredictionCount: 0, speedCount: 0, dailyCount: 0, bossCount: 0, dsaCount: 0, totalChallengeXp: 0 };
        }
        user.challengeStats.completedCount = (user.challengeStats.completedCount || 0) + 1;
        user.challengeStats.outputPredictionCount = (user.challengeStats.outputPredictionCount || 0) + 1;
        user.challengeStats.totalChallengeXp = (user.challengeStats.totalChallengeXp || 0) + xpAwarded;

        user.solvedChallenges.push({
          challengeId: challenge._id,
          challengeType: 'output_prediction',
          score: 100,
          xpEarned: xpAwarded,
        });
        await user.save();
      }

      // Record accepted submission
      try {
        await Submission.create({
          userId: user._id,
          challengeId: challenge._id,
          questionTitle: challenge.title,
          language: 'Python',
          languageId: 71,
          code: userPrediction,
          status: 'ACCEPTED',
          score: 100,
          xpEarned: xpAwarded,
          isFirstSolve: !alreadySolved,
        });
      } catch (subErr) {
        console.error('[Submission] Error saving prediction submission:', subErr);
      }

      let updatedAutonomy = user.autonomyIndex || 100;
      try {
        const { updateUserAutonomy } = require('../services/autonomyService');
        updatedAutonomy = await updateUserAutonomy(user._id);
        user.autonomyIndex = updatedAutonomy;
      } catch (autonomyErr) {
        console.error('[Autonomy] Error updating autonomy:', autonomyErr);
      }

      return res.status(200).json({
        success: true,
        isCorrect: true,
        gamifiedMessage: 'Correct prediction! Logic verified.',
        userPrediction,
        correctAnswer: expectedAnswer,
        explanation: challenge.explanation,
        xpAwarded,
        alreadySolved,
        autonomyIndex: updatedAutonomy,
      });
    }

    // CASE 2: CODE EXECUTION CHALLENGES (quick, debugging, speed, daily, boss, dsa)
    if (!finalCode) {
      return res.status(400).json({ success: false, message: 'Source code is required' });
    }

    const numLanguageId = getLanguageId(languageId || language || 'python');

    // 2.1 Handle Custom Input Run
    if (req.body.customInput !== undefined && req.body.customInput !== null && String(req.body.customInput).trim().length > 0) {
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

    // 2.2 Handle Run Visible Sample Test Cases Only (No XP Awarded)
    if (isRunOnly) {
      const rawSampleCases = (challenge.sampleTestCases && challenge.sampleTestCases.length > 0)
        ? challenge.sampleTestCases
        : (challenge.testCases || []).filter((tc) => !tc.isHidden);

      const sampleCases = rawSampleCases.map((tc, idx) => {
        const item = tc.toObject ? tc.toObject() : { ...tc };
        const exp = (item.expectedOutput !== undefined && item.expectedOutput !== null && String(item.expectedOutput).trim().length > 0)
          ? String(item.expectedOutput).trim()
          : ((item.output !== undefined && item.output !== null) ? String(item.output).trim() : '');
        return {
          ...item,
          testCaseIndex: idx + 1,
          expectedOutput: exp,
          output: exp,
          isHidden: false,
        };
      });

      const harnessResult = await executeQuestTestHarness(
        finalCode,
        numLanguageId,
        sampleCases
      );

      return res.status(200).json({
        success: harnessResult.success,
        isRunOnly: true,
        status: harnessResult.status,
        gamifiedMessage: harnessResult.success
          ? 'All visible sample test cases passed!'
          : 'Sample test cases failed. Compare actual output against expected output.',
        testResults: harnessResult.testResults,
        passedTests: harnessResult.passedTests,
        totalTests: sampleCases.length,
        executionTime: harnessResult.executionTime,
        error: harnessResult.error,
      });
    }

    // 2.3 Full Evaluation Submission (Visible + Hidden Test Cases)
    const rawAllCases = (challenge.testCases && challenge.testCases.length > 0)
      ? challenge.testCases
      : (challenge.sampleTestCases || []);

    const testCasesToRun = rawAllCases.map((tc, idx) => {
      const item = tc.toObject ? tc.toObject() : { ...tc };
      const exp = (item.expectedOutput !== undefined && item.expectedOutput !== null && String(item.expectedOutput).trim().length > 0)
        ? String(item.expectedOutput).trim()
        : ((item.output !== undefined && item.output !== null) ? String(item.output).trim() : '');
      return {
        ...item,
        testCaseIndex: idx + 1,
        expectedOutput: exp,
        output: exp,
        isHidden: Boolean(item.isHidden),
      };
    });

    const harnessResult = await executeQuestTestHarness(
      finalCode,
      numLanguageId,
      testCasesToRun
    );

    if (!harnessResult.success) {
      let failMessage = 'Test cases failed. Review your logic and boundary conditions.';
      if (challenge.challengeType === 'debugging') {
        failMessage = 'The bug persists. Verify your loop boundaries and indexing.';
      }

      // Record failed submission
      try {
        await Submission.create({
          userId: user._id,
          challengeId: challenge._id,
          questionTitle: challenge.title,
          language: typeof language === 'string' ? language : 'Python',
          languageId: numLanguageId,
          code: finalCode,
          status: harnessResult.status || 'WRONG_ANSWER',
          score: 0,
          passedTests: harnessResult.passedTests || 0,
          totalTests: testCasesToRun.length,
          hintLevelUsed: Number(req.body.hintLevelUsed) || 0,
          hintsUsed: Boolean(req.body.hintLevelUsed && Number(req.body.hintLevelUsed) > 0),
          isFirstSolve: false,
        });
      } catch (subErr) {
        console.error('[Submission] Error saving failed challenge submission:', subErr);
      }

      let updatedAutonomy = user.autonomyIndex || 100;
      try {
        const { updateUserAutonomy } = require('../services/autonomyService');
        updatedAutonomy = await updateUserAutonomy(user._id);
        user.autonomyIndex = updatedAutonomy;
      } catch (autonomyErr) {
        console.error('[Autonomy] Error updating autonomy:', autonomyErr);
      }

      return res.status(200).json({
        success: false,
        status: harnessResult.status || 'WRONG_ANSWER',
        gamifiedMessage: failMessage,
        error: harnessResult.error || 'Failed test cases',
        testResults: harnessResult.testResults || [],
        passedTests: harnessResult.passedTests || 0,
        totalTests: testCasesToRun.length,
        xpEarned: 0,
        autonomyIndex: updatedAutonomy,
      });
    }

    // Passed successfully!
    let winMessage = 'Quick challenge completed successfully! All test cases passed.';
    if (challenge.challengeType === 'debugging') {
      winMessage = 'Bug resolved successfully! Clean logic restored.';
    } else if (challenge.challengeType === 'boss') {
      winMessage = 'Capstone challenge mastered! Excellent problem-solving.';
    } else if (challenge.challengeType === 'speed') {
      winMessage = 'Timed challenge completed on schedule! All test cases passed.';
    } else if (challenge.challengeType === 'daily') {
      winMessage = 'Daily challenge completed successfully!';
    } else if (challenge.isDSA || challenge.challengeType === 'dsa') {
      winMessage = 'DSA challenge completed successfully! All test cases passed.';
    }

    const isDaily = challenge.isDaily || challenge.challengeType === 'daily';
    const isDSAChallenge = challenge.isDSA || challenge.challengeType === 'dsa';
    const alreadyCompletedToday = isDaily && user.lastDailyChallengeDate === todayStr;

    const alreadySolved = (user.solvedChallenges || []).some(
      (s) => s.challengeId.toString() === challenge._id.toString()
    );

    let xpAwarded = 0;
    let coinsAwarded = 0;

    if (!alreadySolved || (isDaily && !alreadyCompletedToday)) {
      xpAwarded = challenge.xpReward || 50;
      coinsAwarded = challenge.coinReward || 20;

      user.xp = (user.xp || 0) + xpAwarded;
      user.totalPoints = (user.totalPoints || 0) + xpAwarded;
      user.coins = (user.coins || 0) + coinsAwarded;

      if (isDaily) {
        user.lastDailyChallengeDate = todayStr;
      }

      if (!user.challengeStats) {
        user.challengeStats = { completedCount: 0, quickCount: 0, debuggingCount: 0, outputPredictionCount: 0, speedCount: 0, dailyCount: 0, bossCount: 0, dsaCount: 0, totalChallengeXp: 0 };
      }

      user.challengeStats.completedCount = (user.challengeStats.completedCount || 0) + 1;
      user.challengeStats.totalChallengeXp = (user.challengeStats.totalChallengeXp || 0) + xpAwarded;

      const typeKey = `${challenge.challengeType}Count`;
      if (user.challengeStats[typeKey] !== undefined) {
        user.challengeStats[typeKey] = (user.challengeStats[typeKey] || 0) + 1;
      }
      if (isDSAChallenge && challenge.challengeType !== 'dsa') {
        user.challengeStats.dsaCount = (user.challengeStats.dsaCount || 0) + 1;
      }

      if (!alreadySolved) {
        user.solvedChallenges.push({
          challengeId: challenge._id,
          challengeType: challenge.challengeType,
          score: 100,
          xpEarned: xpAwarded,
        });
        if (isDSAChallenge) {
          user.questionsSolved = (user.questionsSolved || 0) + 1;
        }
      }

      // Update streak
      if (!user.streak) {
        user.streak = { count: 1, maxStreak: 1, lastSolvedDate: todayStr };
      } else {
        if (user.streak.lastSolvedDate !== todayStr) {
          user.streak.count = (user.streak.count || 0) + 1;
          user.streak.maxStreak = Math.max(user.streak.maxStreak || 0, user.streak.count);
          user.streak.lastSolvedDate = todayStr;
        }
      }

      await user.save();
    }

    // Record submission
    try {
      await Submission.create({
        userId: user._id,
        challengeId: challenge._id,
        questionTitle: challenge.title,
        language: typeof language === 'string' ? language : 'Python',
        languageId: numLanguageId,
        code: finalCode,
        status: 'ACCEPTED',
        score: 100,
        passedTests: testCasesToRun.length,
        totalTests: testCasesToRun.length,
        hintLevelUsed: Number(req.body.hintLevelUsed) || 0,
        hintsUsed: Boolean(req.body.hintLevelUsed && Number(req.body.hintLevelUsed) > 0),
        xpEarned: xpAwarded,
        coinsEarned: coinsAwarded,
        isFirstSolve: !alreadySolved,
      });
    } catch (subErr) {
      console.error('[Submission] Error saving challenge submission:', subErr);
    }

    let updatedAutonomy = user.autonomyIndex || 100;
    try {
      const { updateUserAutonomy } = require('../services/autonomyService');
      updatedAutonomy = await updateUserAutonomy(user._id);
      user.autonomyIndex = updatedAutonomy;
    } catch (autonomyErr) {
      console.error('[Autonomy] Error updating autonomy:', autonomyErr);
    }

    return res.status(200).json({
      success: true,
      status: 'ACCEPTED',
      gamifiedMessage: winMessage,
      testResults: harnessResult.testResults,
      passedTests: testCasesToRun.length,
      totalTests: testCasesToRun.length,
      xpAwarded,
      coinsAwarded,
      streak: user.streak?.count || 1,
      alreadySolved,
      autonomyIndex: user.autonomyIndex || updatedAutonomy,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get next sequential or unsolved challenge
// @route   GET /api/challenges/:id/next
// @access  Public (Optional auth)
exports.getNextChallenge = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { challengeType, category, difficulty, isDSA } = req.query;

    let current = null;
    if (id && id.match(/^[0-9a-fA-F]{24}$/)) {
      current = await Challenge.findById(id);
    } else if (id) {
      current = await Challenge.findOne({ slug: id });
    }

    const currentIdStr = current ? current._id.toString() : id;
    const targetType = challengeType || current?.challengeType;
    const targetCategory = category || current?.category;
    const targetDifficulty = difficulty || (req.query.difficulty ? current?.difficulty : null);
    const targetIsDSA = isDSA !== undefined ? (isDSA === 'true') : Boolean(current?.isDSA);

    let solvedSet = new Set();
    if (req.user) {
      const user = await User.findById(req.user.id).select('solvedChallenges');
      if (user?.solvedChallenges) {
        solvedSet = new Set(user.solvedChallenges.map((s) => s.challengeId?.toString()));
      }
    }

    const query = {};
    if (targetType && targetType !== 'all') query.challengeType = targetType;
    if (targetCategory && targetCategory !== 'all') query.category = targetCategory;
    if (targetDifficulty && targetDifficulty !== 'all') query.difficulty = targetDifficulty;
    if (targetIsDSA) query.isDSA = true;

    let candidates = await Challenge.find(query).sort({ order: 1, _id: 1 });

    const totalCount = candidates.length;
    const completedCount = candidates.filter((c) => solvedSet.has(c._id.toString())).length;
    const currentIndex = candidates.findIndex((c) => c._id.toString() === currentIdStr);

    let nextDoc = null;
    let allCompleted = false;

    if (totalCount > 0) {
      // 1. Next unsolved after currentIndex
      for (let i = currentIndex + 1; i < candidates.length; i++) {
        if (!solvedSet.has(candidates[i]._id.toString())) {
          nextDoc = candidates[i];
          break;
        }
      }

      // 2. Wrap around
      if (!nextDoc) {
        for (let i = 0; i <= currentIndex; i++) {
          if (candidates[i]._id.toString() !== currentIdStr && !solvedSet.has(candidates[i]._id.toString())) {
            nextDoc = candidates[i];
            break;
          }
        }
      }

      // 3. If all completed
      if (!nextDoc) {
        allCompleted = true;
        const nextIdx = (currentIndex + 1) % totalCount;
        if (totalCount > 1 && candidates[nextIdx]._id.toString() !== currentIdStr) {
          nextDoc = candidates[nextIdx];
        }
      }
    }

    let sanitizedNext = null;
    if (nextDoc) {
      const doc = nextDoc.toObject();
      doc.sampleTestCases = (doc.sampleTestCases && doc.sampleTestCases.length > 0)
        ? doc.sampleTestCases
        : (doc.testCases || []).filter((tc) => !tc.isHidden);
      delete doc.hiddenTestCases;
      doc.testCases = doc.sampleTestCases;
      doc.isSolved = solvedSet.has(doc._id.toString());
      sanitizedNext = doc;
    }

    res.status(200).json({
      success: true,
      nextChallenge: sanitizedNext,
      currentIndex: currentIndex !== -1 ? currentIndex + 1 : 1,
      totalCount,
      completedCount,
      allCompleted,
      sectionName: targetCategory || targetType || (targetIsDSA ? 'DSA Challenges' : 'Challenges'),
      hasMore: Boolean(sanitizedNext && !allCompleted),
    });
  } catch (error) {
    next(error);
  }
};
