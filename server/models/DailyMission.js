const mongoose = require('mongoose');

const dailyMissionSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    requirement: {
      type: String,
      required: true,
    },
    missionType: {
      type: String,
      enum: ['solve_any', 'earn_xp', 'solve_medium', 'maintain_streak'],
      default: 'solve_any',
    },
    targetValue: {
      type: Number,
      default: 1,
    },
    xpReward: {
      type: Number,
      default: 20,
    },
    coinReward: {
      type: Number,
      default: 10,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('DailyMission', dailyMissionSchema);
