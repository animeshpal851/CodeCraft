const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    requirement: {
      type: String,
      required: true,
    },
    requirementType: {
      type: String,
      enum: [
        'challenges_count',
        'streak_days',
        'boss_slain',
        'hard_count',
        'daily_battles_count',
        'reach_level',
        'xp_total',
      ],
      required: true,
    },
    requirementValue: {
      type: Number,
      required: true,
    },
    icon: {
      type: String,
      default: '🏆',
    },
    badgeColor: {
      type: String,
      default: 'amber',
    },
    xpReward: {
      type: Number,
      default: 50,
    },
    coinReward: {
      type: Number,
      default: 50,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Achievement', achievementSchema);
