const aiMentorService = require('../services/aiMentorService');
const User = require('../models/User');

// @desc    Chat with AI Mentor (Socratic coding tutor)
// @route   POST /api/mentor/chat
// @access  Public / Private (optionalAuth)
exports.mentorChat = async (req, res, next) => {
  try {
    const { message, code, language, challengeTitle, challengeDescription, error, history } = req.body;

    if (!message && !code && !error) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a question, current code, or error message for your AI Mentor.',
      });
    }

    const response = await aiMentorService.chat({
      message,
      code,
      language: language || 'Python',
      challengeTitle,
      challengeDescription,
      error,
      history,
    });

    res.status(200).json({
      success: true,
      ...response,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get progressive hint (Tier 1, 2, or 3)
// @route   POST /api/mentor/hint
// @access  Public / Private
exports.getHint = async (req, res, next) => {
  try {
    const { tier = 1, code, language, challengeTitle, challengeDescription, testCases } = req.body;

    const response = await aiMentorService.getHint({
      tier: Number(tier) || 1,
      code,
      language: language || 'Python',
      challengeTitle,
      challengeDescription,
      testCases,
    });

    // If user is logged in, optionally track hints used
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { $inc: { hintsUsedCount: 1 } }).catch(() => {});
    }

    res.status(200).json({
      success: true,
      ...response,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Explain compiler or runtime error in plain language
// @route   POST /api/mentor/explain-error
// @access  Public / Private
exports.explainError = async (req, res, next) => {
  try {
    const { error, code, language, challengeTitle } = req.body;

    if (!error) {
      return res.status(400).json({
        success: false,
        message: 'No error message provided to explain.',
      });
    }

    const response = await aiMentorService.explainError({
      error,
      code,
      language: language || 'Python',
      challengeTitle,
    });

    res.status(200).json({
      success: true,
      ...response,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Analyze code complexity (time & space)
// @route   POST /api/mentor/complexity
// @access  Public / Private
exports.analyzeComplexity = async (req, res, next) => {
  try {
    const { code, language, challengeTitle } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Please provide code for complexity analysis.',
      });
    }

    const response = await aiMentorService.analyzeComplexity({
      code,
      language: language || 'Python',
      challengeTitle,
    });

    res.status(200).json({
      success: true,
      ...response,
    });
  } catch (error) {
    next(error);
  }
};
