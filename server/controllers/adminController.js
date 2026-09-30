const User = require('../models/User');
const Challenge = require('../models/Challenge');
const Submission = require('../models/Submission');
const Quest = require('../models/Quest');
const DailyBattle = require('../models/DailyBattle');

// @desc    Get admin high-level metrics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
exports.getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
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
      .select('name email role xp coins level title streak solvedChallenges achievements createdAt')
      .sort({ createdAt: -1 });

    const formattedUsers = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      xp: u.xp,
      coins: u.coins,
      level: u.level,
      title: u.title,
      streak: u.streak,
      solvedCount: (u.solvedChallenges || []).length,
      achievementsCount: (u.achievements || []).length,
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

// @desc    Toggle user role (student <-> admin)
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
exports.toggleUserRole = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.role = user.role === 'admin' ? 'student' : 'admin';
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role updated to ${user.role}`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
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
      .populate('userId', 'name email')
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
