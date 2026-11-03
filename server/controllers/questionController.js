const Question = require('../models/Question');
const Challenge = require('../models/Challenge');
const Quest = require('../models/Quest');
const User = require('../models/User');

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
      expectedOutput: tc.expectedOutput || tc.output || '',
      explanation: tc.explanation || '',
    }));
}

function normalizeChallengeDoc(challenge) {
  const c = challenge.toObject ? challenge.toObject() : challenge;
  let starterTemplates = { python: '', c: '', cpp: '' };
  if (c.starterTemplates && typeof c.starterTemplates === 'object') {
    starterTemplates = { ...starterTemplates, ...c.starterTemplates };
  }
  if (c.starterCode && typeof c.starterCode === 'object') {
    starterTemplates = {
      python: c.starterCode.python || starterTemplates.python || '',
      c: c.starterCode.c || starterTemplates.c || '',
      cpp: c.starterCode.cpp || starterTemplates.cpp || '',
    };
  } else if (typeof c.starterCode === 'string') {
    starterTemplates.python = c.starterCode;
  }

  const sampleTestCases = (c.sampleTestCases && c.sampleTestCases.length > 0)
    ? c.sampleTestCases.map((tc, idx) => ({
        index: idx + 1,
        input: tc.input || '',
        output: tc.output || tc.expectedOutput || '',
        expectedOutput: tc.expectedOutput || tc.output || '',
        explanation: tc.explanation || '',
      }))
    : (c.testCases || []).filter(tc => !tc.isHidden).map((tc, idx) => ({
        index: idx + 1,
        input: tc.input || '',
        output: tc.output || tc.expectedOutput || '',
        expectedOutput: tc.expectedOutput || tc.output || '',
        explanation: tc.explanation || '',
      }));

  return {
    _id: c._id,
    title: c.title,
    slug: c.slug || c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    problemStatement: c.description || c.story || c.title,
    language: 'All',
    stage: c.stage || (c.isDSA ? 'Data Structures & Algorithms' : 'Programming Practice'),
    topic: c.category || c.topic || (c.topics && c.topics[0]) || 'DSA',
    difficulty: c.difficulty || 'Easy',
    order: c.order || 1,
    inputDescription: c.inputDescription || c.inputFormat || '',
    outputDescription: c.outputDescription || c.outputFormat || '',
    constraints: c.constraints || '',
    examples: c.examples || [],
    starterTemplates,
    sampleTestCases,
    testCases: sampleTestCases,
    hints: (c.hints || []).map((h, i) => ({
      level: h.level || i + 1,
      title: h.title || `Hint ${h.level || i + 1}`,
      content: h.text || h.content || '',
      pointDeduction: (h.level || i + 1) * 25,
    })),
    basePoints: c.points || c.xpReward || 100,
    xpReward: c.xpReward || 100,
    isDSA: Boolean(c.isDSA),
    isGamified: false,
    story: c.story || '',
    concept: c.concept || c.category || '',
  };
}

function normalizeQuestDoc(quest) {
  const q = quest.toObject ? quest.toObject() : quest;
  const sampleTestCases = (q.sampleTestCases && q.sampleTestCases.length > 0)
    ? q.sampleTestCases.map((tc, idx) => ({
        index: idx + 1,
        input: tc.input || '',
        expectedOutput: tc.expectedOutput || '',
        explanation: tc.explanation || '',
      }))
    : (q.testCases || []).filter(tc => !tc.isHidden).map((tc, idx) => ({
        index: idx + 1,
        input: tc.input || '',
        expectedOutput: tc.expectedOutput || '',
        explanation: tc.explanation || '',
      }));

  let starterTemplates = { python: '', c: '', cpp: '' };
  if (q.starterTemplates && typeof q.starterTemplates === 'object') {
    starterTemplates = { ...starterTemplates, ...q.starterTemplates };
  }

  return {
    _id: q._id,
    title: q.title,
    slug: q.slug || q.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    problemStatement: q.problemStatement || q.directSpec || q.storyLore || q.title,
    language: 'All',
    stage: q.stage || q.levelName || 'Programming Fundamentals',
    topic: q.topic || q.technicalTopic || 'Basics',
    difficulty: q.difficulty || 'Easy',
    order: q.order || q.level || 1,
    inputDescription: q.inputDescription || q.formalSpec?.inputFormat || '',
    outputDescription: q.outputDescription || q.formalSpec?.outputFormat || '',
    constraints: q.constraints || q.formalSpec?.constraints || '',
    examples: q.examples || q.formalSpec?.examples || [],
    starterTemplates,
    sampleTestCases,
    testCases: sampleTestCases,
    hints: q.hints || [],
    basePoints: q.basePoints || q.xpReward || 100,
    xpReward: q.xpReward || 100,
    isDSA: Boolean(q.isDSA),
    story: q.storyLore || '',
    guidedWorkflow: q.guidedWorkflow || null,
  };
}
/**
 * @desc    Get all questions with optional filters (stage, topic, difficulty, language, isDSA)
 * @route   GET /api/questions
 * @access  Public (Enhanced if authenticated)
 */
exports.getQuestions = async (req, res, next) => {
  try {
    const { stage, topic, difficulty, language, isDSA, search, category, isGamified } = req.query;
    const query = {};

    if (stage) query.stage = stage;
    if (topic) query.topic = topic;
    if (difficulty) query.difficulty = difficulty;
    if (isDSA !== undefined) query.isDSA = isDSA === 'true';
    if (category && category !== 'all' && category !== 'All') {
      query.category = category.toLowerCase();
    }
    if (isGamified !== undefined) {
      query.isGamified = isGamified === 'true';
    }
    if (language && language !== 'All') {
      query.$or = [{ language: 'All' }, { language }];
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { topic: { $regex: search, $options: 'i' } },
        { problemStatement: { $regex: search, $options: 'i' } },
      ];
    }

    const questions = await Question.find(query).sort({ order: 1, createdAt: 1 });

    // If user is authenticated, attach solve status
    let completedQuestionIds = new Set();
    if (req.user) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) {
        (user.completedQuests || []).forEach((id) => completedQuestionIds.add(id.toString()));
        if (user.languageProgress) {
          for (const langData of user.languageProgress.values()) {
            (langData.completedQuestions || []).forEach((id) => completedQuestionIds.add(id.toString()));
          }
        }
      }
    }

    const enhancedQuestions = questions.map((q) => {
      const doc = q.toObject();
      doc.sampleTestCases = extractSampleTestCases(doc);
      delete doc.hiddenTestCases;
      doc.testCases = doc.sampleTestCases;
      return {
        ...doc,
        isSolved: completedQuestionIds.has(q._id.toString()),
      };
    });

    res.status(200).json({
      success: true,
      count: enhancedQuestions.length,
      questions: enhancedQuestions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single question by ID or slug
 * @route   GET /api/questions/:id
 * @access  Public
 */
exports.getQuestionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let question;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      question = await Question.findById(id);
    } else {
      question = await Question.findOne({ slug: id });
    }

    if (!question) {
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        const c = await Challenge.findById(id);
        if (c) question = normalizeChallengeDoc(c);
      } else {
        const c = await Challenge.findOne({ slug: id });
        if (c) question = normalizeChallengeDoc(c);
      }
    }

    if (!question) {
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        const qu = await Quest.findById(id);
        if (qu) question = normalizeQuestDoc(qu);
      } else {
        const qu = await Quest.findOne({ slug: id });
        if (qu) question = normalizeQuestDoc(qu);
      }
    }

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    let isSolved = false;
    if (req.user) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) {
        const idStr = question._id.toString();
        isSolved = (user.completedQuests || []).some((qid) => qid.toString() === idStr) ||
                   (user.solvedChallenges || []).some((sc) => sc.challengeId?.toString() === idStr);
        if (!isSolved && user.languageProgress) {
          for (const langData of user.languageProgress.values()) {
            if ((langData.completedQuestions || []).some((qid) => qid.toString() === idStr)) {
              isSolved = true;
              break;
            }
          }
        }
      }
    }

    const questionDoc = question.toObject ? question.toObject() : { ...question };
    questionDoc.sampleTestCases = extractSampleTestCases(questionDoc);
    delete questionDoc.hiddenTestCases;
    questionDoc.testCases = questionDoc.sampleTestCases;

    res.status(200).json({
      success: true,
      question: {
        ...questionDoc,
        isSolved,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get questions grouped by difficulty for a specific topic
 * @route   GET /api/questions/topic/:topicName
 * @access  Public
 */
exports.getQuestionsByTopic = async (req, res, next) => {
  try {
    const { topicName } = req.params;
    const questions = await Question.find({ topic: { $regex: new RegExp(`^${topicName}$`, 'i') } }).sort({ order: 1 });

    let completedSet = new Set();
    if (req.user) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) {
        (user.completedQuests || []).forEach((id) => completedSet.add(id.toString()));
        if (user.languageProgress) {
          for (const langData of user.languageProgress.values()) {
            (langData.completedQuestions || []).forEach((id) => completedSet.add(id.toString()));
          }
        }
      }
    }

    const grouped = {
      Easy: [],
      Medium: [],
      Hard: [],
    };

    questions.forEach((q) => {
      const obj = q.toObject();
      obj.sampleTestCases = extractSampleTestCases(obj);
      delete obj.hiddenTestCases;
      obj.testCases = obj.sampleTestCases;
      obj.isSolved = completedSet.has(q._id.toString());
      if (grouped[q.difficulty]) {
        grouped[q.difficulty].push(obj);
      } else {
        grouped.Easy.push(obj);
      }
    });

    res.status(200).json({
      success: true,
      topic: topicName,
      grouped,
      total: questions.length,
      solvedCount: questions.filter((q) => completedSet.has(q._id.toString())).length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create question (Admin)
 * @route   POST /api/questions
 * @access  Private/Admin
 */
exports.createQuestion = async (req, res, next) => {
  try {
    const question = await Question.create(req.body);
    res.status(201).json({
      success: true,
      question,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update question (Admin)
 * @route   PUT /api/questions/:id
 * @access  Private/Admin
 */
exports.updateQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.status(200).json({ success: true, question });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get next sequential or unsolved question in the current topic/stage/mode
 * @route   GET /api/questions/:id/next
 * @access  Public (Optional auth for solved status)
 */
exports.getNextQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { stage, topic, difficulty, isDSA, mode } = req.query;

    let currentItem = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      currentItem = await Question.findById(id);
      if (!currentItem) currentItem = await Challenge.findById(id);
      if (!currentItem) currentItem = await Quest.findById(id);
    } else {
      currentItem = await Question.findOne({ slug: id });
      if (!currentItem) currentItem = await Challenge.findOne({ slug: id });
      if (!currentItem) currentItem = await Quest.findOne({ slug: id });
    }

    const currentIdStr = currentItem ? currentItem._id.toString() : id;
    const targetTopic = topic || currentItem?.topic || currentItem?.category;
    const targetStage = stage || currentItem?.stage;
    const targetDifficulty = difficulty || (req.query.difficulty ? currentItem?.difficulty : null);
    const targetIsDSA = isDSA !== undefined ? (isDSA === 'true') : Boolean(currentItem?.isDSA);

    // Collect user solved IDs
    const solvedSet = new Set();
    if (req.user) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) {
        (user.completedQuests || []).forEach((qid) => solvedSet.add(qid.toString()));
        (user.solvedChallenges || []).forEach((sc) => {
          if (sc.challengeId) solvedSet.add(sc.challengeId.toString());
        });
        if (user.languageProgress) {
          for (const langData of user.languageProgress.values()) {
            (langData.completedQuestions || []).forEach((qid) => solvedSet.add(qid.toString()));
          }
        }
      }
    }

    // Build question query
    const query = {};
    if (targetIsDSA) {
      query.isDSA = true;
    }
    if (targetTopic && !targetIsDSA) {
      query.topic = { $regex: new RegExp(`^${targetTopic}$`, 'i') };
    }
    if (targetDifficulty) {
      query.difficulty = targetDifficulty;
    }
    if (targetStage && !targetIsDSA && !targetTopic) {
      query.stage = targetStage;
    }

    let candidates = await Question.find(query).sort({ order: 1, _id: 1 });

    // If no questions in Question collection and isDSA, fallback to Challenge
    if ((!candidates || candidates.length === 0) && targetIsDSA) {
      const chalQuery = { isDSA: true };
      if (targetDifficulty) chalQuery.difficulty = targetDifficulty;
      const chals = await Challenge.find(chalQuery).sort({ order: 1, _id: 1 });
      candidates = chals.map(normalizeChallengeDoc);
    }

    const totalCount = candidates.length;
    const completedCount = candidates.filter((c) => solvedSet.has(c._id.toString())).length;
    const currentIndex = candidates.findIndex((c) => c._id.toString() === currentIdStr);

    let nextDoc = null;
    let allCompleted = false;

    if (totalCount > 0) {
      // 1. Look for next unsolved item AFTER current index
      for (let i = currentIndex + 1; i < candidates.length; i++) {
        if (!solvedSet.has(candidates[i]._id.toString())) {
          nextDoc = candidates[i];
          break;
        }
      }

      // 2. Wrap around from start to current index to find any remaining unsolved item
      if (!nextDoc) {
        for (let i = 0; i <= currentIndex; i++) {
          if (candidates[i]._id.toString() !== currentIdStr && !solvedSet.has(candidates[i]._id.toString())) {
            nextDoc = candidates[i];
            break;
          }
        }
      }

      // 3. If all items in this section are solved
      if (!nextDoc) {
        allCompleted = true;
        // Next sequential item for continuous practice
        const nextIdx = (currentIndex + 1) % totalCount;
        if (totalCount > 1 && candidates[nextIdx]._id.toString() !== currentIdStr) {
          nextDoc = candidates[nextIdx];
        } else if (totalCount === 1) {
          nextDoc = null;
        }
      }
    }

    let sanitizedNext = null;
    if (nextDoc) {
      const raw = nextDoc.toObject ? nextDoc.toObject() : { ...nextDoc };
      raw.sampleTestCases = extractSampleTestCases(raw);
      delete raw.hiddenTestCases;
      raw.testCases = raw.sampleTestCases;
      raw.isSolved = solvedSet.has(raw._id.toString());
      sanitizedNext = raw;
    }

    res.status(200).json({
      success: true,
      nextQuestion: sanitizedNext,
      currentIndex: currentIndex !== -1 ? currentIndex + 1 : 1,
      totalCount,
      completedCount,
      allCompleted,
      sectionName: targetTopic || targetStage || (targetIsDSA ? 'Data Structures & Algorithms' : 'Practice'),
      hasMore: Boolean(sanitizedNext && !allCompleted),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete question (Admin)
 * @route   DELETE /api/questions/:id
 * @access  Private/Admin
 */
exports.deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.status(200).json({ success: true, message: 'Question deleted successfully' });
  } catch (error) {
    next(error);
  }
};

