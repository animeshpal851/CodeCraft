const mongoose = require('mongoose');

const dailyChallengeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Challenge',
      required: true,
    },
    language: {
      type: String,
      enum: ['Python', 'C', 'C++'],
      set: (val) => (val === 'C#' || val === 'Java' || val === 'JavaScript' || val === 'java' || val === 'javascript' ? 'C' : val),
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Tutorial', 'Beginner', 'Easy', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Beginner',
    },
    concept: {
      type: String,
      default: 'general',
    },
    status: {
      type: String,
      enum: ['pending', 'started', 'completed'],
      default: 'pending',
    },
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    durationMinutes: {
      type: Number,
      default: 30,
    },
    xpReward: {
      type: Number,
      default: 25,
    },
    coinReward: {
      type: Number,
      default: 30,
    },
    bonusXpReward: {
      type: Number,
      default: 15,
    },
    rewardClaimed: {
      type: Boolean,
      default: false,
    },
    accuracy: {
      type: Number,
      default: 100,
    },
    improvementPercentage: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Unique index: One personalized daily challenge per user per language per date
dailyChallengeSchema.index({ userId: 1, date: 1, language: 1 }, { unique: true });

module.exports = mongoose.model('DailyChallenge', dailyChallengeSchema);
