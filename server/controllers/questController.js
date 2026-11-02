const Quest = require('../models/Quest');
const User = require('../models/User');

const LEVEL_DEFINITIONS = [
  {
    level: 1,
    name: 'Programming Fundamentals',
    description: 'Variables, Data types, Input/Output, Operators',
    icon: 'Terminal',
    minXp: 0,
    requiredCompletionsToUnlockNext: 1,
  },
  {
    level: 2,
    name: 'Control Flow',
    description: 'if/else branching, while loops, for loops, nested iteration',
    icon: 'GitBranch',
    minXp: 100,
    requiredCompletionsToUnlockNext: 1,
  },
  {
    level: 3,
    name: 'Functions & Arrays',
    description: 'Function signatures, Arrays, String manipulations, In-place scans',
    icon: 'Code2',
    minXp: 200,
    requiredCompletionsToUnlockNext: 1,
  },
  {
    level: 4,
    name: 'Object-Oriented Programming',
    description: 'Classes, Objects, State Encapsulation, Methods & Polymorphism',
    icon: 'Boxes',
    minXp: 350,
    requiredCompletionsToUnlockNext: 1,
  },
  {
    level: 5,
    name: 'Data Structures',
    description: 'Stacks, Queues, Hash Maps, Linked Lists, Tree structures',
    icon: 'Layers',
    minXp: 500,
    requiredCompletionsToUnlockNext: 1,
  },
  {
    level: 6,
    name: 'Algorithms',
    description: 'Searching, Sorting, Two Pointers, Sliding Window, Dynamic Programming',
    icon: 'Cpu',
    minXp: 700,
    requiredCompletionsToUnlockNext: 1,
  },
];

// Helper to extract visible sample test cases and sanitize response
function extractSampleTestCases(doc) {
  if (doc.sampleTestCases && doc.sampleTestCases.length > 0) {
    return doc.sampleTestCases.map((tc, idx) => ({
      index: idx + 1,
      input: tc.input || '',
      expectedOutput: tc.expectedOutput || '',
      explanation: tc.explanation || '',
    }));
  }
  return (doc.testCases || [])
    .filter((tc) => !tc.isHidden)
    .map((tc, idx) => ({
      index: idx + 1,
      input: tc.input || '',
      expectedOutput: tc.expectedOutput || '',
      explanation: tc.explanation || '',
    }));
}

function sanitizeTestCases(testCases = []) {
  return testCases
    .filter((tc) => !tc.isHidden)
    .map((tc, idx) => ({
      index: idx + 1,
      input: tc.input || '',
      expectedOutput: tc.expectedOutput || '',
      explanation: tc.explanation || '',
      isHidden: false,
    }));
}

// @desc    Get all quests with structured learning modes & unlock states
// @route   GET /api/quests
// @access  Public (Optional auth for unlock/completion status)
exports.getQuests = async (req, res, next) => {
  try {
    const { mode, level } = req.query;
    const filter = {};
    if (mode) filter.learningMode = mode;
    if (level) filter.level = parseInt(level, 10);

    const allQuests = await Quest.find(filter).sort({ level: 1, order: 1, createdAt: 1 });

    let completedSet = new Set();
    let userRecord = null;

    if (req.user) {
      userRecord = await User.findById(req.user.id);
      if (userRecord && userRecord.completedQuests) {
        userRecord.completedQuests.forEach((id) => completedSet.add(id.toString()));
      }
    }

    // Determine unlocked levels based on completions in preceding levels
    // Level 1 is always unlocked.
    // Level N is unlocked if user completed at least 1 quest in Level N-1.
    const unlockedLevels = [1];
    for (let l = 1; l < 6; l++) {
      const questsInLevel = allQuests.filter((q) => q.learningMode === 'level' && q.level === l);
      const solvedInLevel = questsInLevel.filter((q) => completedSet.has(q._id.toString())).length;
      if (solvedInLevel >= 1 || (userRecord && (userRecord.xp || 0) >= LEVEL_DEFINITIONS[l]?.minXp)) {
        unlockedLevels.push(l + 1);
      }
    }

    const formattedQuests = allQuests.map((q) => {
      const doc = q.toObject();
      const isCompleted = completedSet.has(doc._id.toString());
      const questLevel = doc.level || doc.tier || 1;
      const isUnlocked = doc.learningMode !== 'level' || unlockedLevels.includes(questLevel);

      return {
        _id: doc._id,
        learningMode: doc.learningMode || 'level',
        level: questLevel,
        tier: questLevel,
        levelName: doc.levelName || LEVEL_DEFINITIONS[questLevel - 1]?.name || 'Level ' + questLevel,
        difficulty: doc.difficulty || 'Easy',
        title: doc.title,
        slug: doc.slug,
        technicalTopic: doc.technicalTopic,
        xpReward: doc.xpReward,
        coinReward: doc.coinReward,
        dailyBonusXp: doc.dailyBonusXp || 0,
        storyLore: doc.storyLore,
        directSpec: doc.directSpec,
        formalSpec: doc.formalSpec,
        guidedWorkflow: doc.guidedWorkflow,
        starterTemplates: doc.starterTemplates,
        testCases: sanitizeTestCases(doc.testCases),
        order: doc.order,
        isCompleted,
        isUnlocked,
      };
    });

    // Structure Level categories
    const levelRoadmap = LEVEL_DEFINITIONS.map((def) => {
      const quests = formattedQuests.filter(
        (q) => q.learningMode === 'level' && q.level === def.level
      );
      const completedCount = quests.filter((q) => q.isCompleted).length;
      const isUnlocked = unlockedLevels.includes(def.level);

      return {
        ...def,
        quests,
        totalQuests: quests.length,
        completedCount,
        isCompleted: quests.length > 0 && completedCount === quests.length,
        isUnlocked,
      };
    });

    // Filter daily quests and hard understand-then-solve quests
    const dailyQuests = formattedQuests.filter((q) => q.learningMode === 'daily');
    const understandThenSolveQuests = formattedQuests.filter(
      (q) => q.learningMode === 'understand-then-solve'
    );

    res.status(200).json({
      success: true,
      count: formattedQuests.length,
      quests: formattedQuests,
      levelRoadmap,
      dailyQuests,
      understandThenSolveQuests,
      unlockedLevels,
      userStats: userRecord
        ? {
            xp: userRecord.xp,
            level: userRecord.level,
            coins: userRecord.coins,
            streak: userRecord.streak,
          }
        : null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get today's daily streak challenge
// @route   GET /api/quests/daily/today
// @access  Public (Optional auth for streak status)
exports.getDailyChallenge = async (req, res, next) => {
  try {
    let dailyQuest = await Quest.findOne({ learningMode: 'daily' }).sort({ createdAt: -1 });

    if (!dailyQuest) {
      // Fallback to any quest marked easy/medium
      dailyQuest = await Quest.findOne().sort({ level: 1 });
    }

    if (!dailyQuest) {
      return res.status(404).json({ success: false, message: 'No daily challenge available' });
    }

    const doc = dailyQuest.toObject();
    let isCompletedToday = false;
    let userStats = null;

    if (req.user) {
      const user = await User.findById(req.user.id);
      if (user) {
        const today = new Date().toISOString().split('T')[0];
        isCompletedToday = user.streak?.lastSolvedDate === today;
        userStats = {
          streakCount: user.streak?.count || 0,
          maxStreak: user.streak?.maxStreak || 0,
          lastSolvedDate: user.streak?.lastSolvedDate || null,
          freezes: user.streak?.freezes || 0,
          milestones: user.streak?.milestones || [],
          coins: user.coins || 0,
          xp: user.xp || 0,
        };
      }
    }

    res.status(200).json({
      success: true,
      quest: {
        ...doc,
        testCases: sanitizeTestCases(doc.testCases),
        isCompletedToday,
      },
      userStats,
      milestones: [
        { days: 3, label: '3-Day Spark', bonusXp: 50, icon: 'Zap' },
        { days: 7, label: '7-Day Flame', bonusXp: 150, icon: 'Flame' },
        { days: 14, label: '14-Day Inferno', bonusXp: 300, icon: 'Flame' },
        { days: 30, label: '30-Day Supernova', bonusXp: 1000, icon: 'Award' },
      ],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Use or purchase a streak freeze protection
// @route   POST /api/quests/daily/use-freeze
// @access  Private
exports.useStreakFreeze = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.streak) {
      user.streak = { count: 0, maxStreak: 0, lastSolvedDate: null, freezes: 1, milestones: [] };
    }

    if ((user.streak.freezes || 0) > 0) {
      // Use existing freeze
      user.streak.freezes -= 1;
      const today = new Date().toISOString().split('T')[0];
      user.streak.lastSolvedDate = today;
      await user.save();

      return res.status(200).json({
        success: true,
        message: 'Streak freeze activated! Your streak is protected for today.',
        freezesRemaining: user.streak.freezes,
        currentStreak: user.streak.count,
      });
    }

    // Purchase freeze with 50 coins
    if ((user.coins || 0) < 50) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient coins. You need 50 coins to purchase a Streak Shield.',
      });
    }

    user.coins -= 50;
    const today = new Date().toISOString().split('T')[0];
    user.streak.lastSolvedDate = today;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Streak Shield purchased and activated with 50 coins!',
      freezesRemaining: user.streak.freezes || 0,
      coinsRemaining: user.coins,
      currentStreak: user.streak.count,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all Hard Understand-Then-Solve challenges
// @route   GET /api/quests/understand-then-solve
// @access  Public
exports.getUnderstandThenSolveQuests = async (req, res, next) => {
  try {
    const quests = await Quest.find({ learningMode: 'understand-then-solve' }).sort({ order: 1 });

    let completedSet = new Set();
    if (req.user) {
      const user = await User.findById(req.user.id);
      if (user && user.completedQuests) {
        user.completedQuests.forEach((id) => completedSet.add(id.toString()));
      }
    }

    const formatted = quests.map((q) => {
      const doc = q.toObject();
      return {
        ...doc,
        testCases: sanitizeTestCases(doc.testCases),
        isCompleted: completedSet.has(doc._id.toString()),
      };
    });

    res.status(200).json({
      success: true,
      count: formatted.length,
      quests: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single quest by ID or slug
// @route   GET /api/quests/:idOrSlug
// @access  Public (Optional auth for completion)
exports.getQuest = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let quest;

    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      quest = await Quest.findById(idOrSlug);
    } else {
      quest = await Quest.findOne({ slug: idOrSlug });
    }

    if (!quest) {
      return res.status(404).json({
        success: false,
        message: 'Quest not found',
      });
    }

    const doc = quest.toObject();
    let isCompleted = false;

    if (req.user) {
      const user = await User.findById(req.user.id);
      if (user && user.completedQuests) {
        isCompleted = user.completedQuests.some(
          (id) => id.toString() === doc._id.toString()
        );
      }
    }

    const questLevel = doc.level || doc.tier || 1;
    const levelName = doc.levelName || LEVEL_DEFINITIONS[questLevel - 1]?.name || 'Level ' + questLevel;
    const sampleCases = extractSampleTestCases(doc);
    delete doc.hiddenTestCases;

    res.status(200).json({
      success: true,
      quest: {
        ...doc,
        level: questLevel,
        tier: questLevel,
        levelName,
        sampleTestCases: sampleCases,
        testCases: sampleCases,
        isCompleted,
      },
    });
  } catch (error) {
    next(error);
  }
};
