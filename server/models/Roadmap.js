const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema(
  {
    topicId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    learningObjectives: [
      {
        type: String,
      },
    ],
    conceptExplanation: {
      type: String,
      default: '',
    },
    syntaxSnippets: {
      python: { type: String, default: '' },
      java: { type: String, default: '' },
      cpp: { type: String, default: '' },
      c: { type: String, default: '' },
      csharp: { type: String, default: '' },
    },
    exampleCode: {
      type: String,
      default: '',
    },
    exampleOutput: {
      type: String,
      default: '',
    },
    quickCheck: {
      question: { type: String, default: '' },
      options: [{ type: String }],
      correctAnswer: { type: Number, default: 0 },
      explanation: { type: String, default: '' },
      xpReward: { type: Number, default: 10 },
    },
    tryItYourself: {
      title: { type: String, default: '' },
      instructions: { type: String, default: '' },
      starterCode: { type: String, default: '' },
      expectedOutput: { type: String, default: '' },
      xpReward: { type: Number, default: 20 },
    },
    challenge: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      hints: [
        {
          level: { type: Number },
          text: { type: String },
        },
      ],
      starterCode: { type: String, default: '' },
      expectedOutput: { type: String, default: '' },
      xpReward: { type: Number, default: 100 },
    },
    order: {
      type: Number,
      default: 1,
    },
    prerequisites: [
      {
        type: String,
      },
    ],
    questionCount: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const stageSchema = new mongoose.Schema(
  {
    stageId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    order: {
      type: Number,
      default: 1,
    },
    isDSA: {
      type: Boolean,
      default: false,
    },
    unlockCriteria: {
      type: String,
      default: 'Complete previous stage topics',
    },
    topics: [topicSchema],
  },
  { _id: false }
);

const roadmapSchema = new mongoose.Schema(
  {
    language: {
      type: String,
      required: true,
      enum: ['Python', 'Java', 'C++', 'C', 'C#'],
      unique: true,
    },
    stages: [stageSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Roadmap', roadmapSchema);
