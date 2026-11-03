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
      const Question = require('../models/Question');
      const Challenge = require('../models/Challenge');
      let fallbackDoc = null;
      if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
        fallbackDoc = await Question.findById(idOrSlug);
        if (!fallbackDoc) fallbackDoc = await Challenge.findById(idOrSlug);
      } else {
        fallbackDoc = await Question.findOne({ slug: idOrSlug });
        if (!fallbackDoc) fallbackDoc = await Challenge.findOne({ slug: idOrSlug });
      }

      if (fallbackDoc) {
        const raw = fallbackDoc.toObject ? fallbackDoc.toObject() : fallbackDoc;
        let starterTemplates = { python: '', c: '', cpp: '' };
        if (raw.starterTemplates && typeof raw.starterTemplates === 'object') {
          starterTemplates = { ...starterTemplates, ...raw.starterTemplates };
        }
        if (raw.starterCode && typeof raw.starterCode === 'object') {
          starterTemplates = { ...starterTemplates, ...raw.starterCode };
        } else if (typeof raw.starterCode === 'string') {
          starterTemplates.python = raw.starterCode;
        }

        const sampleCases = extractSampleTestCases(raw);
        delete raw.hiddenTestCases;

        const defaultGuidedWorkflow = {
          problemInterpretation: raw.problemStatement || raw.description || raw.story || raw.title,
          keyConcepts: [raw.topic || raw.category || 'Algorithmic Optimization', 'Boundary Conditions', 'Memory & Speed Constraints'],
          constraintsBreakdown: [
            {
              constraint: raw.constraints || 'Standard memory & CPU bounds (1.0s, 256MB)',
              implication: 'Algorithm must execute within sub-second thresholds without excessive heap allocation.',
            },
          ],
          exampleWalkthrough: (sampleCases.length > 0)
            ? sampleCases.slice(0, 3).map((sc, i) => ({
                step: i + 1,
                title: `Sample Case ${sc.index || i + 1}`,
                stateVisual: sc.input || 'Input',
                explanation: sc.explanation || `Given input produces expected output ${sc.expectedOutput}`,
              }))
            : [
                { step: 1, title: 'Input Reading', stateVisual: 'Reading params', explanation: 'Parse incoming input.' },
                { step: 2, title: 'Execution', stateVisual: 'Core compute', explanation: 'Process logic.' },
                { step: 3, title: 'Output', stateVisual: 'Verification', explanation: 'Return solution.' },
              ],
          approachTradeoffs: [
            {
              name: 'Brute Force Method',
              timeComplexity: 'O(N²)',
              spaceComplexity: 'O(1)',
              pros: 'Simple to understand and verify directly',
              cons: 'May exceed time limits on large datasets',
            },
            {
              name: 'Optimal Linear / Logarithmic Method',
              timeComplexity: 'O(N) or O(N log N)',
              spaceComplexity: 'O(1) or O(N)',
              pros: 'Scales reliably to 10^5 elements',
              cons: 'Requires precise invariant tracking and data structure setup',
            },
          ],
          progressiveHints: (raw.hints || []).map((h, i) => ({
            level: h.level || i + 1,
            title: h.title || `Cognitive Guidance Level ${h.level || i + 1}`,
            content: h.content || h.text || '',
          })),
          pseudocodeGuide: '// 1. Initialize variables\n// 2. Iterate or recurse with optimal state transitions\n// 3. Return computed result',
          complexityAnalysis: {
            time: 'O(N)',
            space: 'O(1)',
            explanation: 'Single-pass traversal or state minimization ensures tight bounds.',
          },
          aiTakeaways: [
            'Inspect constraints early to avoid unnecessary polynomial solutions.',
            'Handle edge cases (empty input, duplicates, minimum bounds) upfront.',
            'Maintain clean, readable code with modular helper functions.',
          ],
        };

        const guided = raw.guidedWorkflow ? { ...defaultGuidedWorkflow, ...raw.guidedWorkflow } : defaultGuidedWorkflow;
        if (!Array.isArray(guided.keyConcepts)) guided.keyConcepts = defaultGuidedWorkflow.keyConcepts;
        if (!Array.isArray(guided.constraintsBreakdown)) guided.constraintsBreakdown = defaultGuidedWorkflow.constraintsBreakdown;
        if (!Array.isArray(guided.exampleWalkthrough)) guided.exampleWalkthrough = defaultGuidedWorkflow.exampleWalkthrough;
        if (!Array.isArray(guided.approachTradeoffs)) guided.approachTradeoffs = defaultGuidedWorkflow.approachTradeoffs;
        if (!Array.isArray(guided.progressiveHints) || guided.progressiveHints.length === 0) guided.progressiveHints = defaultGuidedWorkflow.progressiveHints;
        if (!Array.isArray(guided.aiTakeaways)) guided.aiTakeaways = defaultGuidedWorkflow.aiTakeaways;
        if (!guided.complexityAnalysis) guided.complexityAnalysis = defaultGuidedWorkflow.complexityAnalysis;

        let isCompleted = false;
        if (req.user) {
          const user = await User.findById(req.user.id);
          if (user) {
            const idStr = raw._id.toString();
            isCompleted = (user.completedQuests || []).some((qid) => qid.toString() === idStr) ||
                          (user.solvedChallenges || []).some((sc) => sc.challengeId?.toString() === idStr);
          }
        }

        return res.status(200).json({
          success: true,
          quest: {
            _id: raw._id,
            title: raw.title,
            slug: raw.slug || raw.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            learningMode: raw.difficulty === 'Hard' ? 'understand-then-solve' : 'level',
            level: raw.difficulty === 'Hard' ? 6 : (raw.difficulty === 'Medium' ? 4 : 2),
            tier: raw.difficulty === 'Hard' ? 6 : (raw.difficulty === 'Medium' ? 4 : 2),
            levelName: raw.stage || (raw.isDSA ? 'Data Structures & Algorithms' : 'Level Practice'),
            technicalTopic: raw.topic || raw.category || 'DSA',
            storyLore: raw.story || raw.storyLore || raw.problemStatement || raw.description || '',
            directSpec: raw.problemStatement || raw.description || '',
            formalSpec: {
              inputFormat: raw.inputDescription || raw.formalSpec?.inputFormat || '',
              outputFormat: raw.outputDescription || raw.formalSpec?.outputFormat || '',
              constraints: raw.constraints || raw.formalSpec?.constraints || '',
              examples: raw.examples || raw.formalSpec?.examples || [],
            },
            guidedWorkflow: guided,
            starterTemplates,
            sampleTestCases: sampleCases,
            testCases: sampleCases,
            hints: raw.hints || [],
            xpReward: raw.xpReward || raw.basePoints || 100,
            coinsReward: raw.coinsReward || 25,
            isCompleted,
            isDSA: Boolean(raw.isDSA),
          },
        });
      }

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

    const defaultGuidedWorkflow = {
      problemInterpretation: doc.problemStatement || doc.description || doc.story || doc.storyLore || doc.directSpec || doc.title,
      keyConcepts: [doc.topic || doc.category || doc.technicalTopic || 'Algorithmic Optimization', 'Boundary Conditions', 'Memory & Speed Constraints'],
      constraintsBreakdown: [
        {
          constraint: doc.constraints || doc.formalSpec?.constraints || 'Standard memory & CPU bounds (1.0s, 256MB)',
          implication: 'Algorithm must execute within sub-second thresholds without excessive heap allocation.',
        },
      ],
      exampleWalkthrough: (sampleCases.length > 0)
        ? sampleCases.slice(0, 3).map((sc, i) => ({
            step: i + 1,
            title: `Sample Case ${sc.index || i + 1}`,
            stateVisual: sc.input || 'Input',
            explanation: sc.explanation || `Given input produces expected output ${sc.expectedOutput}`,
          }))
        : [
            { step: 1, title: 'Input Reading', stateVisual: 'Reading params', explanation: 'Parse incoming input.' },
            { step: 2, title: 'Execution', stateVisual: 'Core compute', explanation: 'Process logic.' },
            { step: 3, title: 'Output', stateVisual: 'Verification', explanation: 'Return solution.' },
          ],
      approachTradeoffs: [
        {
          name: 'Brute Force Method',
          timeComplexity: 'O(N²)',
          spaceComplexity: 'O(1)',
          pros: 'Simple to understand and verify directly',
          cons: 'May exceed time limits on large datasets',
        },
        {
          name: 'Optimal Linear / Logarithmic Method',
          timeComplexity: 'O(N) or O(N log N)',
          spaceComplexity: 'O(1) or O(N)',
          pros: 'Scales reliably to 10^5 elements',
          cons: 'Requires precise invariant tracking and data structure setup',
        },
      ],
      progressiveHints: (doc.hints || []).map((h, i) => ({
        level: h.level || i + 1,
        title: h.title || `Cognitive Guidance Level ${h.level || i + 1}`,
        content: h.content || h.text || '',
      })),
      pseudocodeGuide: '// 1. Initialize variables\n// 2. Iterate or recurse with optimal state transitions\n// 3. Return computed result',
      complexityAnalysis: {
        time: 'O(N)',
        space: 'O(1)',
        explanation: 'Single-pass traversal or state minimization ensures tight bounds.',
      },
      aiTakeaways: [
        'Inspect constraints early to avoid unnecessary polynomial solutions.',
        'Handle edge cases (empty input, duplicates, minimum bounds) upfront.',
        'Maintain clean, readable code with modular helper functions.',
      ],
    };

    const guided = doc.guidedWorkflow ? { ...defaultGuidedWorkflow, ...doc.guidedWorkflow } : defaultGuidedWorkflow;
    if (!Array.isArray(guided.keyConcepts)) guided.keyConcepts = defaultGuidedWorkflow.keyConcepts;
    if (!Array.isArray(guided.constraintsBreakdown)) guided.constraintsBreakdown = defaultGuidedWorkflow.constraintsBreakdown;
    if (!Array.isArray(guided.exampleWalkthrough)) guided.exampleWalkthrough = defaultGuidedWorkflow.exampleWalkthrough;
    if (!Array.isArray(guided.approachTradeoffs)) guided.approachTradeoffs = defaultGuidedWorkflow.approachTradeoffs;
    if (!Array.isArray(guided.progressiveHints) || guided.progressiveHints.length === 0) guided.progressiveHints = defaultGuidedWorkflow.progressiveHints;
    if (!Array.isArray(guided.aiTakeaways)) guided.aiTakeaways = defaultGuidedWorkflow.aiTakeaways;
    if (!guided.complexityAnalysis) guided.complexityAnalysis = defaultGuidedWorkflow.complexityAnalysis;

    const formalSpec = doc.formalSpec || {
      inputFormat: doc.inputDescription || '',
      outputFormat: doc.outputDescription || '',
      constraints: doc.constraints || '',
      examples: doc.examples || [],
    };

    let starterTemplates = { python: '', c: '', cpp: '' };
    if (doc.starterTemplates && typeof doc.starterTemplates === 'object') {
      starterTemplates = { ...starterTemplates, ...doc.starterTemplates };
    }
    if (doc.starterCode && typeof doc.starterCode === 'object') {
      starterTemplates = { ...starterTemplates, ...doc.starterCode };
    } else if (typeof doc.starterCode === 'string') {
      starterTemplates.python = doc.starterCode;
    }

    res.status(200).json({
      success: true,
      quest: {
        ...doc,
        level: questLevel,
        tier: questLevel,
        levelName,
        formalSpec,
        starterTemplates,
        guidedWorkflow: guided,
        sampleTestCases: sampleCases,
        testCases: sampleCases,
        isCompleted,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get next sequential or unsolved quest
// @route   GET /api/quests/:id/next
// @access  Public (Optional auth)
exports.getNextQuest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { mode, level, difficulty, isDSA } = req.query;

    const Question = require('../models/Question');
    const Challenge = require('../models/Challenge');

    let current = null;
    if (id && id.match(/^[0-9a-fA-F]{24}$/)) {
      current = await Quest.findById(id);
      if (!current) current = await Question.findById(id);
      if (!current) current = await Challenge.findById(id);
    } else if (id) {
      current = await Quest.findOne({ slug: id });
    }

    const currentIdStr = current ? current._id.toString() : id;
    const targetMode = mode || current?.learningMode;
    const targetLevel = level ? parseInt(level, 10) : current?.level;
    const targetIsDSA = isDSA !== undefined ? (isDSA === 'true') : Boolean(current?.isDSA);

    let solvedSet = new Set();
    if (req.user) {
      const user = await User.findById(req.user.id);
      if (user) {
        (user.completedQuests || []).forEach((qid) => solvedSet.add(qid.toString()));
        (user.solvedChallenges || []).forEach((sc) => {
          if (sc.challengeId) solvedSet.add(sc.challengeId.toString());
        });
      }
    }

    const query = {};
    if (targetMode) query.learningMode = targetMode;
    if (targetLevel) query.level = targetLevel;

    let candidates = await Quest.find(query).sort({ level: 1, order: 1, _id: 1 });

    // Fallback if looking for understand-then-solve or DSA and candidates is empty
    if ((!candidates || candidates.length === 0) && (targetMode === 'understand-then-solve' || targetIsDSA)) {
      const qQuery = { isDSA: true };
      if (targetMode === 'understand-then-solve') qQuery.difficulty = 'Hard';
      const qCandidates = await Question.find(qQuery).sort({ order: 1, _id: 1 });
      candidates = qCandidates;
    }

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
      const doc = nextDoc.toObject ? nextDoc.toObject() : { ...nextDoc };
      doc.sampleTestCases = extractSampleTestCases(doc);
      delete doc.hiddenTestCases;
      doc.testCases = doc.sampleTestCases;
      doc.isSolved = solvedSet.has(doc._id.toString());
      sanitizedNext = doc;
    }

    res.status(200).json({
      success: true,
      nextQuest: sanitizedNext,
      currentIndex: currentIndex !== -1 ? currentIndex + 1 : 1,
      totalCount,
      completedCount,
      allCompleted,
      sectionName: targetMode === 'understand-then-solve' ? 'Understand-Then-Solve' : `Level ${targetLevel || 1}`,
      hasMore: Boolean(sanitizedNext && !allCompleted),
    });
  } catch (error) {
    next(error);
  }
};
