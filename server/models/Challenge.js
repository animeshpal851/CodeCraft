const mongoose = require('mongoose');

const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    output: { type: String, required: true },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    output: { type: String, default: '' },
    expectedOutput: { type: String, default: '' },
    explanation: { type: String, default: '' },
    isHidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const sampleTestCaseSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    output: { type: String, default: '' },
    expectedOutput: { type: String, default: '' },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const hiddenTestCaseSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    output: { type: String, default: '' },
    expectedOutput: { type: String, default: '' },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const hintSchema = new mongoose.Schema(
  {
    level: { type: Number, required: true },
    text: { type: String, required: true },
    xpCost: { type: Number, default: 5 },
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    problemId: {
      type: String,
      trim: true,
      default: '',
    },
    title: {
      type: String,
      required: [true, 'Please provide a challenge title'],
      trim: true,
      unique: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
    zone: {
      type: String,
      default: 'foundations',
      enum: [
        'foundations',
        'logic_forge',
        'array_wilds',
        'string_archive',
        'search_lab',
        'data_structure_vault',
        'algorithm_citadel',
        'legendary_core',
      ],
    },
    concept: {
      type: String,
      default: 'output',
    },
    difficulty: {
      type: String,
      enum: ['Tutorial', 'Beginner', 'Easy', 'Medium', 'Intermediate', 'Advanced', 'Hard', 'Expert'],
      default: 'Beginner',
    },
    story: {
      type: String,
      default: '',
    },
    mission: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Please provide a challenge description'],
    },
    category: {
      type: String,
      default: 'Fundamentals',
      trim: true,
    },
    topics: {
      type: [String],
      default: ['Fundamentals'],
    },
    challengeType: {
      type: String,
      enum: ['quick', 'debugging', 'output_prediction', 'speed', 'daily', 'boss', 'dsa'],
      default: 'quick',
      index: true,
    },
    timeLimit: {
      type: Number,
      default: 60, // seconds
    },
    codeSnippet: {
      type: String,
      default: '',
    },
    options: {
      type: [String],
      default: [],
    },
    correctAnswer: {
      type: String,
      default: '',
    },
    explanation: {
      type: String,
      default: '',
    },
    isDaily: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDSA: {
      type: Boolean,
      default: false,
      index: true,
    },
    uiDifficultyLabel: {
      type: String,
      default: '🟢 Warm-up',
    },
    // Exactly 3 languages: Python, C, C++
    supportedLanguages: {
      type: [String],
      default: ['python', 'c', 'cpp'],
    },
    inputFormat: {
      type: String,
      default: '',
    },
    outputFormat: {
      type: String,
      default: '',
    },
    constraints: {
      type: String,
      default: '',
    },
    examples: [exampleSchema],
    testCases: [testCaseSchema],
    sampleTestCases: [sampleTestCaseSchema],
    hiddenTestCases: [hiddenTestCaseSchema],
    hints: [hintSchema],
    starterCode: {
      python: { type: String, default: '' },
      c: { type: String, default: '' },
      cpp: { type: String, default: '' },
    },
    isDebugging: {
      type: Boolean,
      default: false,
    },
    xpReward: {
      type: Number,
      required: true,
      default: 50,
      min: 0,
    },
    coinReward: {
      type: Number,
      required: true,
      default: 20,
      min: 0,
    },
    isBoss: {
      type: Boolean,
      default: false,
    },
    bossMetadata: {
      bossName: { type: String, default: '' },
      bossTitle: { type: String, default: '' },
      maxHp: { type: Number, default: 100 },
      avatar: { type: String, default: '' },
      lore: { type: String, default: '' },
    },
    order: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate slug and problemId if missing
challengeSchema.pre('save', function (next) {
  if (this.isModified('title') || !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
  if (!this.problemId) {
    this.problemId = `CC-${Math.floor(100 + Math.random() * 900)}`;
  }

  // Synchronize sampleTestCases, hiddenTestCases, and testCases
  if ((!this.sampleTestCases || this.sampleTestCases.length === 0) && this.testCases && this.testCases.length > 0) {
    this.sampleTestCases = this.testCases
      .filter((tc) => !tc.isHidden)
      .map((tc) => ({
        input: tc.input || '',
        output: tc.output || tc.expectedOutput || '',
        expectedOutput: tc.expectedOutput || tc.output || '',
        explanation: tc.explanation || '',
      }));
    this.hiddenTestCases = this.testCases
      .filter((tc) => tc.isHidden)
      .map((tc) => ({
        input: tc.input || '',
        output: tc.output || tc.expectedOutput || '',
        expectedOutput: tc.expectedOutput || tc.output || '',
        explanation: tc.explanation || '',
      }));
  } else if (this.sampleTestCases && this.sampleTestCases.length > 0 && (!this.testCases || this.testCases.length === 0)) {
    this.testCases = [
      ...this.sampleTestCases.map((tc) => ({
        input: tc.input || '',
        output: tc.output || tc.expectedOutput || '',
        expectedOutput: tc.expectedOutput || tc.output || '',
        isHidden: false,
        explanation: tc.explanation || '',
      })),
      ...(this.hiddenTestCases || []).map((tc) => ({
        input: tc.input || '',
        output: tc.output || tc.expectedOutput || '',
        expectedOutput: tc.expectedOutput || tc.output || '',
        isHidden: true,
        explanation: tc.explanation || '',
      })),
    ];
  }
  next();
});

module.exports = mongoose.model('Challenge', challengeSchema);
