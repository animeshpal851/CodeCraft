const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'codecraft_super_secret_jwt_key_capstone_2026_mca',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { username, name, email, password, confirmPassword, role } = req.body;
    const finalUsername = (username || name || '').trim();

    if (!finalUsername || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide username, email, and password',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if email or username exists
    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    const existingUsername = await User.findOne({ username: finalUsername });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: 'This username is already taken. Please choose another.',
      });
    }

    const user = await User.create({
      username: finalUsername,
      email: cleanEmail,
      password,
      role: role === 'admin' ? 'admin' : 'student',
      isFirstLogin: true,
      loginCount: 0,
      firstLoginAt: null,
      lastLoginAt: null,
      currentLanguage: 'Python',
      preferredLanguage: 'Python',
      selectedLevel: 'Beginner',
      xp: 0,
      level: 1,
      coins: 0,
      streak: {
        count: 0,
        maxStreak: 0,
        lastSolvedDate: null,
      },
      completedQuests: [],
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      isFirstLogin: true,
      user: {
        ...user.toJSON(),
        isFirstLogin: true,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    const identifier = (email || username || '').toLowerCase().trim();

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/username and password',
      });
    }

    // Match by email or username
    const user = await User.findOne({
      $or: [
        { email: identifier },
        { username: { $regex: new RegExp(`^${identifier}$`, 'i') } },
      ],
    }).populate('completedQuests');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.',
      });
    }

    // First login vs returning user check
    const isFirstTime = user.isFirstLogin === true || (user.loginCount === 0 && !user.firstLoginAt);
    const now = new Date();

    if (isFirstTime) {
      // First Successful Login
      user.firstLoginAt = now;
      user.lastLoginAt = now;
      user.loginCount = 1;
      user.isFirstLogin = true;
    } else {
      // Subsequent Logins
      user.loginCount = (user.loginCount || 1) + 1;
      user.lastLoginAt = now;
      user.isFirstLogin = false;
    }
    if (!user.currentLanguage) user.currentLanguage = 'Python';
    if (!user.preferredLanguage) user.preferredLanguage = 'Python';
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      isFirstLogin: isFirstTime,
      user: {
        ...user.toJSON(),
        isFirstLogin: isFirstTime,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark first-time login as complete in MongoDB
// @route   POST /api/auth/complete-first-login
// @access  Private
exports.completeFirstLogin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isFirstLogin = false;
    if (!user.firstLoginAt) {
      user.firstLoginAt = new Date();
    }
    if (!user.lastLoginAt) {
      user.lastLoginAt = new Date();
    }
    if (!user.loginCount || user.loginCount === 0) {
      user.loginCount = 1;
    }
    await user.save();

    res.status(200).json({
      success: true,
      message: 'First login marked as complete in MongoDB',
      isFirstLogin: false,
      user: {
        ...user.toJSON(),
        isFirstLogin: false,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('completedQuests');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const userData = user.toJSON();
    if (!userData.currentLanguage) userData.currentLanguage = 'Python';
    if (!userData.preferredLanguage) userData.preferredLanguage = 'Python';

    res.status(200).json({
      success: true,
      user: userData,
    });
  } catch (error) {
    next(error);
  }
};
