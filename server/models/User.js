const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Please provide a username'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot be more than 30 characters'],
    },
    fullName: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['user', 'student', 'admin'],
      default: 'user',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      default: null,
    },
    emailVerificationExpires: {
      type: Date,
      default: null,
    },
    resetPasswordToken: {
      type: String,
      default: null,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
    },
    // First-Login / Returning-User Tracking Fields
    isFirstLogin: {
      type: Boolean,
      default: true,
    },
    firstLoginAt: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    loginCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Educational & Language Progress Fields (Supported: Python, Java, C, C++, JavaScript)
    selectedLanguages: {
      type: [String],
      default: ['Python', 'Java', 'C', 'C++', 'JavaScript'],
    },
    currentLanguage: {
      type: String,
      enum: ['Python', 'Java', 'C', 'C++', 'JavaScript', 'C#'],
      default: 'Python',
      set: (val) => (val === 'C#' ? 'C' : val), // Safely migrate any legacy C# value to C
    },
    selectedLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    completedQuickChecks: {
      type: [String],
      default: [],
    },
    completedTryIt: {
      type: [String],
      default: [],
    },
    currentStage: {
      type: String,
      default: 'Programming Fundamentals',
    },
    totalPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    questionsSolved: {
      type: Number,
      default: 0,
      min: 0,
    },
    questionsAttempted: {
      type: Number,
      default: 0,
      min: 0,
    },
    solvedIndependently: {
      type: Number,
      default: 0,
      min: 0,
    },
    solvedWithHints: {
      type: Number,
      default: 0,
      min: 0,
    },
    hintsUsedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    autonomyIndex: {
      type: Number,
      default: 100,
      min: 1,
      max: 100,
    },
    dsaUnlocked: {
      type: Boolean,
      default: false,
    },
    unlockedDsaLanguages: {
      type: [String],
      default: [],
    },
    gatedModes: {
      type: Map,
      of: Boolean,
      default: () => ({
        dsa: false,
        hardChallenges: false,
      }),
    },
    completedQuestions: [
      {
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
        difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
        language: { type: String },
        solvedAt: { type: Date, default: Date.now },
      },
    ],
    languageProgress: {
      type: Map,
      of: new mongoose.Schema({
        completedTopics: [String],
        completedQuestions: [mongoose.Schema.Types.ObjectId],
        currentTopic: { type: String, default: 'Variables' },
        totalPoints: { type: Number, default: 0 },
        completionPercentage: { type: Number, default: 0 },
        roadmapCompleted: { type: Boolean, default: false },
        completedAt: { type: Date, default: null },
      }, { _id: false }),
      default: () => ({
        Python: { completedTopics: [], completedQuestions: [], currentTopic: 'Variables', totalPoints: 0, completionPercentage: 0, roadmapCompleted: false },
        Java: { completedTopics: [], completedQuestions: [], currentTopic: 'Variables', totalPoints: 0, completionPercentage: 0, roadmapCompleted: false },
        'C++': { completedTopics: [], completedQuestions: [], currentTopic: 'Variables', totalPoints: 0, completionPercentage: 0, roadmapCompleted: false },
        C: { completedTopics: [], completedQuestions: [], currentTopic: 'Variables', totalPoints: 0, completionPercentage: 0, roadmapCompleted: false },
        JavaScript: { completedTopics: [], completedQuestions: [], currentTopic: 'Variables', totalPoints: 0, completionPercentage: 0, roadmapCompleted: false },
      }),
    },
    lastActivity: {
      type: Date,
      default: Date.now,
    },
    xp: {
      type: Number,
      default: 0,
      min: 0,
    },
    level: {
      type: Number,
      default: 1,
      min: 1,
    },
    coins: {
      type: Number,
      default: 0,
      min: 0,
    },
    streak: {
      count: {
        type: Number,
        default: 0,
        min: 0,
      },
      maxStreak: {
        type: Number,
        default: 0,
        min: 0,
      },
      lastSolvedDate: {
        type: String,
        default: null, // Stored as "YYYY-MM-DD"
      },
      freezes: {
        type: Number,
        default: 1,
        min: 0,
      },
      milestones: {
        type: [Number],
        default: [], // e.g. [3, 7, 14, 30]
      },
      history: [
        {
          date: String,
          questId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quest' },
          title: String,
          xpEarned: Number,
        },
      ],
    },
    unlockedLevels: {
      type: [Number],
      default: [1],
    },
    completedQuests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quest',
      },
    ],
    // Challenge Mode Progress Tracking
    challengeStats: {
      completedCount: { type: Number, default: 0 },
      quickCount: { type: Number, default: 0 },
      debuggingCount: { type: Number, default: 0 },
      outputPredictionCount: { type: Number, default: 0 },
      speedCount: { type: Number, default: 0 },
      dailyCount: { type: Number, default: 0 },
      bossCount: { type: Number, default: 0 },
      dsaCount: { type: Number, default: 0 },
      totalChallengeXp: { type: Number, default: 0 },
    },
    solvedChallenges: [
      {
        challengeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Challenge' },
        challengeType: { type: String, default: 'quick' },
        score: { type: Number, default: 0 },
        xpEarned: { type: Number, default: 0 },
        solvedAt: { type: Date, default: Date.now },
      },
    ],
    lastDailyChallengeDate: {
      type: String,
      default: null, // "YYYY-MM-DD"
    },
    preferences: {
      theme: {
        type: String,
        enum: ['light', 'dark'],
        default: 'dark',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Update level based on XP thresholds
userSchema.methods.updateLevelFromXp = function () {
  const currentXp = this.xp || 0;
  if (currentXp >= 1200) {
    this.level = 4;
  } else if (currentXp >= 600) {
    this.level = 3;
  } else if (currentXp >= 250) {
    this.level = 2;
  } else {
    this.level = 1;
  }
};

userSchema.methods.getLevelTitle = function () {
  const lvl = this.level || 1;
  const titles = {
    1: 'Code Rookie',
    2: 'Logic Grinder',
    3: 'Problem Solver',
    4: 'Code Artisan',
  };
  return titles[lvl] || 'Code Rookie';
};

userSchema.methods.recordActivity = function () {
  const today = new Date().toISOString().split('T')[0];
  if (!this.streak) {
    this.streak = { count: 0, maxStreak: 0, lastSolvedDate: null, freezes: 1, milestones: [], history: [] };
  }
  if (this.streak.lastSolvedDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (this.streak.lastSolvedDate === yesterday) {
      this.streak.count = (this.streak.count || 0) + 1;
    } else {
      this.streak.count = 1;
    }
    if (this.streak.count > (this.streak.maxStreak || 0)) {
      this.streak.maxStreak = this.streak.count;
    }
    this.streak.lastSolvedDate = today;
  }
  this.lastActivity = new Date();
};

// Hash password before saving & update level
userSchema.pre('save', async function (next) {
  if (this.isModified('xp')) {
    this.updateLevelFromXp();
  }
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Exclude sensitive fields in JSON responses & attach levelTitle
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  delete obj.emailVerificationToken;
  delete obj.emailVerificationExpires;
  obj.levelTitle = this.getLevelTitle ? this.getLevelTitle() : 'Code Rookie';
  return obj;
};

module.exports = mongoose.model('User', userSchema);
