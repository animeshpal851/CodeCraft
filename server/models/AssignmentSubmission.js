const mongoose = require('mongoose');

const assignmentSubmissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    code: {
      type: String,
      required: [true, 'Submission code is required'],
    },
    language: {
      type: String,
      default: 'python',
    },
    testResults: {
      type: Array,
      default: [],
    },
    passed: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['submitted', 'graded', 'resubmitted'],
      default: 'submitted',
    },
    score: {
      type: Number,
      default: 0,
    },
    feedback: {
      type: String,
      default: '',
      trim: true,
    },
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    gradedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure one active submission per student per assignment, with timestamps
assignmentSubmissionSchema.index({ assignment: 1, student: 1 });

module.exports = mongoose.model('AssignmentSubmission', assignmentSubmissionSchema);
