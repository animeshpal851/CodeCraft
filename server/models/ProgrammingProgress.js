const mongoose = require('mongoose');

const programmingProgressSchema = new mongoose.Schema(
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
    currentTopic: {
      type: String,
      default: 'Variables & Data Types',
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
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    difficultyProgress: {
      easy: {
        solved: { type: Number, default: 0 },
        total: { type: Number, default: 0 },
      },
      medium: {
        solved: { type: Number, default: 0 },
        total: { type: Number, default: 0 },
      },
      hard: {
        solved: { type: Number, default: 0 },
        total: { type: Number, default: 0 },
      },
    },
  },
  {
    timestamps: true,
  }
);

programmingProgressSchema.index({ userId: 1, language: 1 }, { unique: true });

module.exports = mongoose.model('ProgrammingProgress', programmingProgressSchema);
