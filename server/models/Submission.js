const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      default: null,
      index: true,
    },
    questId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quest',
      default: null,
      index: true,
    },
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Challenge',
      default: null,
      index: true,
    },
    questionTitle: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'Python',
    },
    languageId: {
      type: Number,
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: [
        'ACCEPTED',
        'WRONG_ANSWER',
        'NO_OUTPUT',
        'TIME_LIMIT_EXCEEDED',
        'COMPILATION_ERROR',
        'RUNTIME_ERROR',
      ],
      required: true,
    },
    score: {
      type: Number,
      default: 0,
    },
    basePoints: {
      type: Number,
      default: 100,
    },
    hintLevelUsed: {
      type: Number,
      default: 0, // 0: None (100 pts), 1: Hint 1 (75 pts), 2: Hint 2 (50 pts), 3: Hint 3 (25 pts)
    },
    hintsUsed: {
      type: Boolean,
      default: false,
    },
    syntaxAttemptsCount: {
      type: Number,
      default: 0,
    },
    syntaxGuidanceExhausted: {
      type: Boolean,
      default: false,
    },
    executionTime: {
      type: String,
      default: '0.05s',
    },
    memory: {
      type: String,
      default: '1280 KB',
    },
    errorDetails: {
      type: String,
      default: '',
    },
    testResults: [
      {
        testCaseIndex: Number,
        passed: Boolean,
        input: String,
        expectedOutput: String,
        actualOutput: String,
        error: String,
        isHidden: Boolean,
      },
    ],
    passedTests: {
      type: Number,
      default: 0,
    },
    totalTests: {
      type: Number,
      default: 0,
    },
    xpEarned: {
      type: Number,
      default: 0,
    },
    coinsEarned: {
      type: Number,
      default: 0,
    },
    isFirstSolve: {
      type: Boolean,
      default: false,
    },
    alreadyCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Submission', submissionSchema);
