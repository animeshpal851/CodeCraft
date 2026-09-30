const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    passed: {
      type: Boolean,
      default: false,
    },
    score: {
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
    executionTime: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const dailyBattleSchema = new mongoose.Schema(
  {
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Challenge',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    story: {
      type: String,
      required: true,
    },
    mission: {
      type: String,
      default: '',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Boss'],
      default: 'Medium',
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    durationMinutes: {
      type: Number,
      default: 30,
    },
    xpReward: {
      type: Number,
      default: 100,
    },
    coinReward: {
      type: Number,
      default: 100,
    },
    bonusXpReward: {
      type: Number,
      default: 25,
    },
    active: {
      type: Boolean,
      default: true,
    },
    participants: [participantSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('DailyBattle', dailyBattleSchema);
