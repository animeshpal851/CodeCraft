const Question = require('../models/Question');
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
        isSolved = (user.completedQuests || []).some((qid) => qid.toString() === idStr);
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

    const questionDoc = question.toObject();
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

