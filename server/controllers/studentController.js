const Section = require('../models/Section');
const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');

/**
 * @desc    Get courses and sections the authenticated student is enrolled in
 * @route   GET /api/student/sections
 * @access  Private (Student)
 */
exports.getMyEnrolledSections = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const sections = await Section.find({
      students: studentId,
      isActive: true,
    })
      .populate('course', 'code title department description')
      .populate('instructor', 'fullName username email department');

    res.status(200).json({
      success: true,
      sections,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get assignments for the student's enrolled sections
 * @route   GET /api/student/assignments
 * @access  Private (Student)
 */
exports.getMyAssignments = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    // Find student's enrolled sections
    const enrolledSections = await Section.find({ students: studentId }).select('_id');
    const sectionIds = enrolledSections.map((s) => s._id);

    const assignments = await Assignment.find({
      section: { $in: sectionIds },
      status: 'published',
    })
      .populate('section', 'name')
      .populate('teacher', 'fullName email')
      .populate('quests', 'title xpReward')
      .populate('challenges', 'title difficulty')
      .sort({ dueDate: 1 });

    // Fetch student's existing submissions for these assignments
    const submissions = await AssignmentSubmission.find({
      student: studentId,
      assignment: { $in: assignments.map((a) => a._id) },
    });

    const submissionMap = {};
    submissions.forEach((sub) => {
      submissionMap[sub.assignment.toString()] = sub;
    });

    const enrichedAssignments = assignments.map((a) => {
      const sub = submissionMap[a._id.toString()];
      return {
        ...a.toObject(),
        mySubmission: sub || null,
        isSubmitted: Boolean(sub),
        score: sub ? sub.score : null,
        status: sub ? sub.status : 'pending',
      };
    });

    res.status(200).json({
      success: true,
      assignments: enrichedAssignments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit assignment solution
 * @route   POST /api/student/assignments/:id/submit
 * @access  Private (Student)
 */
exports.submitAssignment = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const { code, language } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide code for your assignment submission.',
      });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    // Verify student is enrolled in the section for this assignment
    const section = await Section.findOne({
      _id: assignment.section,
      students: studentId,
    });

    if (!section) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You are not enrolled in the section for this assignment.',
      });
    }

    // Upsert submission
    let submission = await AssignmentSubmission.findOne({
      assignment: assignment._id,
      student: studentId,
    });

    if (submission) {
      submission.code = code;
      submission.language = language || 'python';
      submission.status = 'resubmitted';
      submission.updatedAt = new Date();
      await submission.save();
    } else {
      submission = await AssignmentSubmission.create({
        assignment: assignment._id,
        student: studentId,
        code,
        language: language || 'python',
        status: 'submitted',
        submittedAt: new Date(),
      });
    }

    res.status(200).json({
      success: true,
      message: 'Assignment submitted successfully to your faculty instructor.',
      submission,
    });
  } catch (error) {
    next(error);
  }
};
