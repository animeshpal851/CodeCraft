const Section = require('../models/Section');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const User = require('../models/User');

/**
 * @desc    Get Teacher Dashboard metrics and active sections
 * @route   GET /api/teacher/dashboard
 * @access  Private (Teacher, Admin)
 */
exports.getTeacherDashboard = async (req, res, next) => {
  try {
    const teacherId = req.user._id;

    // Find sections where instructor is this teacher
    const sections = await Section.find({ instructor: teacherId, isActive: true })
      .populate('course', 'code title department')
      .populate('students', 'fullName username email xp level streak');

    const sectionIds = sections.map((s) => s._id);

    // Count assignments
    const assignments = await Assignment.find({ section: { $in: sectionIds } })
      .populate('section', 'name')
      .sort({ createdAt: -1 });

    const totalStudents = sections.reduce((acc, s) => acc + (s.students?.length || 0), 0);

    // Count pending submissions
    const pendingGradingCount = await AssignmentSubmission.countDocuments({
      assignment: { $in: assignments.map((a) => a._id) },
      status: 'submitted',
    });

    res.status(200).json({
      success: true,
      data: {
        teacher: {
          id: req.user._id,
          fullName: req.user.fullName,
          department: req.user.department,
          facultyId: req.user.facultyId,
          email: req.user.email,
        },
        stats: {
          sectionsCount: sections.length,
          totalStudents,
          assignmentsCount: assignments.length,
          pendingGradingCount,
        },
        sections,
        recentAssignments: assignments.slice(0, 5),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all sections assigned to this teacher
 * @route   GET /api/teacher/sections
 * @access  Private (Teacher, Admin)
 */
exports.getMySections = async (req, res, next) => {
  try {
    const sections = await Section.find({ instructor: req.user._id, isActive: true })
      .populate('course', 'code title department')
      .populate('students', 'fullName username email xp level');

    res.status(200).json({
      success: true,
      sections,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed section information and student roster
 * @route   GET /api/teacher/sections/:id
 * @access  Private (Teacher, Admin)
 */
exports.getSectionDetail = async (req, res, next) => {
  try {
    const section = await Section.findById(req.params.id)
      .populate('course', 'code title department description')
      .populate('students', 'fullName username email xp level streak coins questionsSolved');

    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }

    // Authorization check: only assigned teacher or admin can access
    const isOwner = section.instructor && section.instructor.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You are not authorized to view this section roster.',
      });
    }

    const assignments = await Assignment.find({ section: section._id })
      .populate('quests', 'title xpReward')
      .populate('challenges', 'title difficulty');

    res.status(200).json({
      success: true,
      section,
      assignments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new assignment for an authorized section
 * @route   POST /api/teacher/assignments
 * @access  Private (Teacher, Admin)
 */
exports.createAssignment = async (req, res, next) => {
  try {
    const { title, description, sectionId, questIds, challengeIds, dueDate, maxScore } = req.body;

    if (!title || !sectionId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide assignment title and section ID.',
      });
    }

    // Verify section ownership
    const section = await Section.findById(sectionId);
    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found.' });
    }

    const isOwner = section.instructor && section.instructor.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only create assignments for your assigned sections.',
      });
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: (description || '').trim(),
      section: sectionId,
      teacher: req.user._id,
      quests: questIds || [],
      challenges: challengeIds || [],
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 7 * 24 * 3600 * 1000),
      maxScore: Number(maxScore) || 100,
      status: 'published',
    });

    res.status(201).json({
      success: true,
      message: 'Assignment created and published to section roster.',
      assignment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get assignments created by teacher or for teacher's sections
 * @route   GET /api/teacher/assignments
 * @access  Private (Teacher, Admin)
 */
exports.getTeacherAssignments = async (req, res, next) => {
  try {
    const sections = await Section.find({ instructor: req.user._id }).select('_id');
    const sectionIds = sections.map((s) => s._id);

    const assignments = await Assignment.find({
      $or: [{ teacher: req.user._id }, { section: { $in: sectionIds } }],
    })
      .populate('section', 'name')
      .populate('quests', 'title xpReward')
      .populate('challenges', 'title difficulty')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      assignments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get submissions for a specific assignment
 * @route   GET /api/teacher/assignments/:id/submissions
 * @access  Private (Teacher, Admin)
 */
exports.getAssignmentSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('section');
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    // Verify teacher owns the assignment section
    const isOwner = assignment.teacher.equals(req.user._id) || (assignment.section.instructor && assignment.section.instructor.equals(req.user._id));
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You are not authorized to view submissions for this assignment.',
      });
    }

    const submissions = await AssignmentSubmission.find({ assignment: assignment._id })
      .populate('student', 'fullName username email xp level')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      assignment,
      submissions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Grade a student assignment submission
 * @route   PUT /api/teacher/submissions/:id/grade
 * @access  Private (Teacher, Admin)
 */
exports.gradeSubmission = async (req, res, next) => {
  try {
    const { score, feedback } = req.body;
    const submission = await AssignmentSubmission.findById(req.params.id)
      .populate('assignment');

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    const assignment = await Assignment.findById(submission.assignment._id).populate('section');
    const isOwner = assignment.teacher.equals(req.user._id) || (assignment.section.instructor && assignment.section.instructor.equals(req.user._id));
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You cannot grade submissions for other teachers’ sections.',
      });
    }

    submission.score = Math.min(Math.max(Number(score) || 0, 0), assignment.maxScore);
    submission.feedback = (feedback || '').trim();
    submission.status = 'graded';
    submission.gradedBy = req.user._id;
    submission.gradedAt = new Date();
    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Submission graded successfully.',
      submission,
    });
  } catch (error) {
    next(error);
  }
};
