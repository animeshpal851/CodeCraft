const mongoose = require('mongoose');

const dsaProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    language: {
      type: String,
      enum: ['Python', 'C', 'C++'],
      set: (val) => (val === 'Java' || val === 'C#' || val === 'JavaScript' ? 'C' : val),
      required: true,
    },
    isUnlocked: {
      type: Boolean,
      default: false,
    },
    unlockedAt: {
      type: Date,
      default: null,
    },
    completedTopics: {
      type: [String],
      default: [],
    },
    completedQuestions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    attemptedQuestions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    questionsSolved: {
      type: Number,
      default: 0,
    },
    questionsAttempted: {
      type: Number,
      default: 0,
    },
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

dsaProgressSchema.index({ userId: 1, language: 1 }, { unique: true });

module.exports = mongoose.model('DSAProgress', dsaProgressSchema);
