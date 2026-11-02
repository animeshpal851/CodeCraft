const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema(
  {
    input: {
      type: String,
      default: '',
    },
    expectedOutput: {
      type: String,
      default: '',
    },
    isHidden: {
      type: Boolean,
      default: false,
    },
    explanation: {
      type: String,
      default: '',
    },
  },
  { _id: true }
);

const sampleTestCaseSchema = new mongoose.Schema(
  {
    input: {
      type: String,
      default: '',
    },
    expectedOutput: {
      type: String,
      required: true,
    },
    explanation: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const hiddenTestCaseSchema = new mongoose.Schema(
  {
    input: {
      type: String,
      default: '',
    },
    expectedOutput: {
      type: String,
      required: true,
    },
    explanation: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const guidedWorkflowSchema = new mongoose.Schema(
  {
    problemInterpretation: {
      type: String,
      default: '',
    },
    keyConcepts: [
      {
        type: String,
      },
    ],
    constraintsBreakdown: [
      {
        constraint: String,
        implication: String,
      },
    ],
    exampleWalkthrough: [
      {
        step: Number,
        title: String,
        stateVisual: String,
        explanation: String,
      },
    ],
    approachTradeoffs: [
      {
        name: String,
        timeComplexity: String,
        spaceComplexity: String,
        pros: String,
        cons: String,
      },
    ],
    progressiveHints: [
      {
        level: Number,
        title: String,
        content: String,
      },
    ],
    pseudocodeGuide: {
      type: String,
      default: '',
    },
    complexityAnalysis: {
      time: { type: String, default: 'O(N)' },
      space: { type: String, default: 'O(1)' },
      explanation: { type: String, default: '' },
    },
    aiTakeaways: [
      {
        type: String,
      },
    ],
  },
  { _id: false }
);

const questSchema = new mongoose.Schema(
  {
    learningMode: {
      type: String,
      enum: ['level', 'daily', 'understand-then-solve'],
      default: 'level',
      required: true,
    },
    level: {
      type: Number,
      min: 1,
      max: 6,
      default: 1, // 1: Fundamentals, 2: Control Flow, 3: Functions & Arrays, 4: OOP, 5: Data Structures, 6: Algorithms
    },
    levelName: {
      type: String,
      default: 'Programming Fundamentals',
    },
    tier: {
      type: Number,
      enum: [1, 2, 3, 4, 5, 6],
      default: 1,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Easy',
    },
    title: {
      type: String,
      required: [true, 'Please provide a quest title'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
    technicalTopic: {
      type: String,
      required: [true, 'Please provide a technical topic'],
      trim: true,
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
      default: 10,
      min: 0,
    },
    dailyBonusXp: {
      type: Number,
      default: 25,
    },
    storyLore: {
      type: String,
      required: [true, 'Please provide the scenario lore'],
    },
    directSpec: {
      type: String,
      default: '',
    },
    formalSpec: {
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
      examples: [
        {
          input: String,
          output: String,
          explanation: String,
        },
      ],
    },
    guidedWorkflow: {
      type: guidedWorkflowSchema,
      default: null,
    },
    starterTemplates: {
      python: {
        type: String,
        default: '',
      },
      c: {
        type: String,
        default: '',
      },
      cpp: {
        type: String,
        default: '',
      },
    },
    testCases: [testCaseSchema],
    sampleTestCases: [sampleTestCaseSchema],
    hiddenTestCases: [hiddenTestCaseSchema],
    order: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate slug before saving
questSchema.pre('save', function (next) {
  if (this.isModified('title') || !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
  if (!this.tier && this.level) {
    this.tier = this.level;
  }

  // Synchronize sampleTestCases, hiddenTestCases, and testCases
  if ((!this.sampleTestCases || this.sampleTestCases.length === 0) && this.testCases && this.testCases.length > 0) {
    this.sampleTestCases = this.testCases
      .filter((tc) => !tc.isHidden)
      .map((tc) => ({
        input: tc.input || '',
        expectedOutput: tc.expectedOutput || '',
        explanation: tc.explanation || '',
      }));
    this.hiddenTestCases = this.testCases
      .filter((tc) => tc.isHidden)
      .map((tc) => ({
        input: tc.input || '',
        expectedOutput: tc.expectedOutput || '',
        explanation: tc.explanation || '',
      }));
  } else if (this.sampleTestCases && this.sampleTestCases.length > 0 && (!this.testCases || this.testCases.length === 0)) {
    this.testCases = [
      ...this.sampleTestCases.map((tc) => ({
        input: tc.input || '',
        expectedOutput: tc.expectedOutput || '',
        isHidden: false,
        explanation: tc.explanation || '',
      })),
      ...(this.hiddenTestCases || []).map((tc) => ({
        input: tc.input || '',
        expectedOutput: tc.expectedOutput || '',
        isHidden: true,
        explanation: tc.explanation || '',
      })),
    ];
  }
  next();
});

module.exports = mongoose.model('Quest', questSchema);
