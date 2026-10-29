const User = require('../models/User');
const Challenge = require('../models/Challenge');
const Submission = require('../models/Submission');
const Quest = require('../models/Quest');
const DailyBattle = require('../models/DailyBattle');
const Course = require('../models/Course');
const Section = require('../models/Section');
const { validatePasswordStrength } = require('../utils/tokenUtils');

// @desc    Get admin high-level metrics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
exports.getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalCourses = await Course.countDocuments();
    const totalSections = await Section.countDocuments();
    const totalChallenges = await Challenge.countDocuments();
    const totalQuests = await Quest.countDocuments();
    const totalDailyBattles = await DailyBattle.countDocuments();
    const totalSubmissions = await Submission.countDocuments();
    const acceptedSubmissions = await Submission.countDocuments({ status: 'Accepted' });

    const totalBossChallenges = await Challenge.countDocuments({ isBoss: true });
    const totalDebuggingChallenges = await Challenge.countDocuments({ isDebugging: true });

    const successRate =
      totalSubmissions > 0
        ? Math.round((acceptedSubmissions / totalSubmissions) * 100)
        : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalStudents,
        totalTeachers,
        totalCourses,
        totalSections,
        totalChallenges,
        totalQuests,
        totalDailyBattles,
        totalSubmissions,
        acceptedSubmissions,
        successRate,
        totalBossChallenges,
        totalDebuggingChallenges,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private (Admin only)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('fullName username email role isActive isVerified isApproved department facultyId xp coins level streak createdAt')
      .sort({ createdAt: -1 });

    const formattedUsers = users.map((u) => ({
      _id: u._id,
      name: u.fullName || u.username,
      username: u.username,
      email: u.email,
      role: u.role,
      isActive: u.isActive !== false,
      isVerified: Boolean(u.isVerified),
      isApproved: Boolean(u.isApproved),
      department: u.department,
      facultyId: u.facultyId,
      xp: u.xp,
      coins: u.coins,
      level: u.level,
      streak: u.streak?.count || 0,
      createdAt: u.createdAt,
    }));

    res.status(200).json({
      success: true,
      count: formattedUsers.length,
      users: formattedUsers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status (disable/enable account & revoke access)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin only)
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = user.isActive === false ? true : false;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User account has been ${user.isActive ? 'activated' : 'deactivated and access revoked'}.`,
      user: {
        _id: user._id,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user role (student <-> admin <-> teacher)
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
exports.toggleUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (role && ['student', 'teacher', 'admin'].includes(role)) {
      user.role = role;
    } else {
      user.role = user.role === 'admin' ? 'student' : 'admin';
    }
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role updated to ${user.role}`,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all teachers
// @route   GET /api/admin/teachers
// @access  Private (Admin only)
exports.getTeachers = async (req, res, next) => {
  try {
    const teachers = await User.find({ role: 'teacher' })
      .populate('assignedSections')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: teachers.length,
      teachers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Provision a verified teacher account by Administrator
// @route   POST /api/admin/teachers/provision
// @access  Private (Admin only)
exports.provisionTeacher = async (req, res, next) => {
  try {
    const { fullName, email, password, department, facultyId } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, institutional email, and password.',
      });
    }

    const passwordCheck = validatePasswordStrength(password);
    if (!passwordCheck.valid) {
      return res.status(400).json({
        success: false,
        message: passwordCheck.message,
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A user account with this email address already exists.',
      });
    }

    // Generate clean username from email or name
    let baseUsername = cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
    let uniqueUsername = baseUsername;
    let count = 1;
    while (await User.findOne({ username: uniqueUsername })) {
      uniqueUsername = `${baseUsername}${count++}`;
    }

    const teacher = await User.create({
      fullName: fullName.trim(),
      username: uniqueUsername,
      email: cleanEmail,
      password,
      role: 'teacher',
      isApproved: true, // Pre-approved by Admin
      isVerified: true, // Pre-verified by Admin
      isActive: true,
      department: (department || 'Computer Science').trim(),
      facultyId: (facultyId || `FAC-${Date.now().toString().slice(-4)}`).trim(),
    });

    res.status(201).json({
      success: true,
      message: `Faculty account for ${teacher.fullName} provisioned successfully.`,
      teacher: teacher.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a pending teacher account
// @route   PUT /api/admin/teachers/:id/approve
// @access  Private (Admin only)
exports.approveTeacher = async (req, res, next) => {
  try {
    const teacher = await User.findById(req.params.id);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({ success: false, message: 'Teacher account not found' });
    }

    teacher.isApproved = true;
    teacher.isVerified = true;
    await teacher.save();

    res.status(200).json({
      success: true,
      message: `Teacher ${teacher.fullName || teacher.email} approved successfully.`,
      teacher: teacher.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all university courses
// @route   GET /api/admin/courses
// @access  Private (Admin only)
exports.getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find().populate('createdBy', 'fullName email').sort({ code: 1 });
    res.status(200).json({ success: true, courses });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a university course
// @route   POST /api/admin/courses
// @access  Private (Admin only)
exports.createCourse = async (req, res, next) => {
  try {
    const { code, title, description, department } = req.body;
    if (!code || !title) {
      return res.status(400).json({ success: false, message: 'Course code and title are required.' });
    }

    const existing = await Course.findOne({ code: code.toUpperCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A course with this code already exists.' });
    }

    const course = await Course.create({
      code: code.toUpperCase().trim(),
      title: title.trim(),
      description: (description || '').trim(),
      department: (department || 'Computer Science & Applications').trim(),
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Course created successfully.', course });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all sections
// @route   GET /api/admin/sections
// @access  Private (Admin only)
exports.getSections = async (req, res, next) => {
  try {
    const sections = await Section.find()
      .populate('course', 'code title department')
      .populate('instructor', 'fullName email department facultyId')
      .populate('students', 'fullName username email xp level')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, sections });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a course section
// @route   POST /api/admin/sections
// @access  Private (Admin only)
exports.createSection = async (req, res, next) => {
  try {
    const { name, courseId, instructorId, term } = req.body;
    if (!name || !courseId) {
      return res.status(400).json({ success: false, message: 'Section name and course ID are required.' });
    }

    const section = await Section.create({
      name: name.trim(),
      course: courseId,
      instructor: instructorId || null,
      term: (term || 'Academic Year 2026-2027').trim(),
      students: [],
    });

    if (instructorId) {
      await User.findByIdAndUpdate(instructorId, { $addToSet: { assignedSections: section._id } });
    }

    res.status(201).json({ success: true, message: 'Section created successfully.', section });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign teacher to section
// @route   POST /api/admin/sections/:id/assign-teacher
// @access  Private (Admin only)
exports.assignTeacherToSection = async (req, res, next) => {
  try {
    const { teacherId } = req.body;
    const section = await Section.findById(req.params.id);
    if (!section) return res.status(404).json({ success: false, message: 'Section not found' });

    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(400).json({ success: false, message: 'Target user is not a registered teacher.' });
    }

    // Remove previous instructor link if any
    if (section.instructor) {
      await User.findByIdAndUpdate(section.instructor, { $pull: { assignedSections: section._id } });
    }

    section.instructor = teacherId;
    await section.save();

    await User.findByIdAndUpdate(teacherId, { $addToSet: { assignedSections: section._id } });

    res.status(200).json({
      success: true,
      message: `Assigned teacher ${teacher.fullName} to section ${section.name}.`,
      section,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Enroll students into a section
// @route   POST /api/admin/sections/:id/enroll
// @access  Private (Admin only)
exports.enrollStudentsToSection = async (req, res, next) => {
  try {
    const { studentIds } = req.body; // Array of student user IDs
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Provide an array of student IDs to enroll.' });
    }

    const section = await Section.findById(req.params.id);
    if (!section) return res.status(404).json({ success: false, message: 'Section not found' });

    // Validate students
    const validStudents = await User.find({ _id: { $in: studentIds }, role: 'student' });
    const validIds = validStudents.map((s) => s._id);

    section.students = [...new Set([...section.students.map((id) => id.toString()), ...validIds.map((id) => id.toString())])];
    await section.save();

    // Update students enrolledSections
    await User.updateMany(
      { _id: { $in: validIds } },
      { $addToSet: { enrolledSections: section._id } }
    );

    res.status(200).json({
      success: true,
      message: `Enrolled ${validIds.length} students into section ${section.name}.`,
      section,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all submissions system-wide
// @route   GET /api/admin/submissions
// @access  Private (Admin only)
exports.getAllSubmissions = async (req, res, next) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Submission.countDocuments();
    const submissions = await Submission.find()
      .populate('userId', 'fullName username email')
      .populate('challengeId', 'title difficulty isBoss problemId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      limit: Number(limit),
      submissions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new Quest Chain
// @route   POST /api/admin/quests
// @access  Private (Admin only)
exports.createQuest = async (req, res, next) => {
  try {
    const quest = await Quest.create(req.body);
    res.status(201).json({ success: true, quest });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete Quest Chain
// @route   DELETE /api/admin/quests/:id
// @access  Private (Admin only)
exports.deleteQuest = async (req, res, next) => {
  try {
    await Quest.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Quest deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Create / Configure Daily Battle
// @route   POST /api/admin/daily-battles
// @access  Private (Admin only)
exports.createDailyBattle = async (req, res, next) => {
  try {
    const battle = await DailyBattle.create(req.body);
    res.status(201).json({ success: true, battle });
  } catch (error) {
    next(error);
  }
};
