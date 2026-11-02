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
      default: '',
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
      default: '',
    },
    explanation: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const hintSchema = new mongoose.Schema(
  {
    level: {
      type: Number,
      enum: [1, 2, 3],
      required: true,
    },
    title: {
      type: String,
      required: true, // e.g. "Conceptual Direction", "Algorithmic Approach", "Detailed Guidance & Pseudocode"
    },
    content: {
      type: String,
      required: true,
    },
    pointDeduction: {
      type: Number,
      required: true, // 25 for Level 1, 50 for Level 2, 75 for Level 3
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
    pseudocodeGuide: {
      type: String,
      default: '',
    },
    complexityAnalysis: {
      time: { type: String, default: 'O(N)' },
      space: { type: String, default: 'O(1)' },
      explanation: { type: String, default: '' },
    },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a question title'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
    problemStatement: {
      type: String,
      required: [true, 'Please provide the problem statement'],
    },
    language: {
      type: String,
      default: 'All', // 'All' or specific: 'Python', 'C', 'C++'
    },
    stage: {
      type: String,
      required: [true, 'Please specify the roadmap stage'],
      enum: [
        'Programming Fundamentals',
        'Control Flow',
        'Functions',
        'Arrays & Strings',
        'Object-Oriented Programming',
        'Intermediate Programming',
        'Advanced Programming',
        'Data Structures',
        'Algorithms',
        'Advanced DSA',
      ],
      default: 'Programming Fundamentals',
    },
    topic: {
      type: String,
      required: [true, 'Please provide a topic'],
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Easy',
    },
    order: {
      type: Number,
      default: 1,
    },
    inputDescription: {
      type: String,
      default: '',
    },
    outputDescription: {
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
    starterTemplates: {
      python: { type: String, default: '' },
      c: { type: String, default: '' },
      cpp: { type: String, default: '' },
    },
    testCases: [testCaseSchema],
    sampleTestCases: [sampleTestCaseSchema],
    hiddenTestCases: [hiddenTestCaseSchema],
    hints: [hintSchema],
    basePoints: {
      type: Number,
      default: 100,
    },
    isDSA: {
      type: Boolean,
      default: false,
    },
    // Gamified Questions Fields
    isGamified: {
      type: Boolean,
      default: false,
    },
    category: {
      type: String,
      enum: ['normal', 'gamified'],
      default: 'normal',
    },
    story: {
      type: String,
      default: '',
    },
    concept: {
      type: String,
      default: '',
    },
    xpReward: {
      type: Number,
      default: 100,
    },
    guidedWorkflow: {
      type: guidedWorkflowSchema,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate slug before saving
questionSchema.pre('save', function (next) {
  if (this.isModified('title') || !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  if (
    this.stage === 'Data Structures' ||
    this.stage === 'Algorithms' ||
    this.stage === 'Advanced DSA'
  ) {
    this.isDSA = true;
  }
  if (this.category === 'gamified' || (this.story && this.story.trim().length > 0)) {
    this.isGamified = true;
    this.category = 'gamified';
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

module.exports = mongoose.model('Question', questionSchema);
