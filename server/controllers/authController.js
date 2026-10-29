const User = require('../models/User');
const {
  validatePasswordStrength,
  generateOTP,
  hashToken,
  generateJwtToken,
  getAuthCookieOptions,
} = require('../utils/tokenUtils');

/**
 * @desc    Register a new student user
 * @route   POST /api/auth/register or /api/auth/signup
 * @access  Public
 */
exports.register = async (req, res, next) => {
  try {
    const { fullName, username, name, email, password, confirmPassword } = req.body;
    const finalUsername = (username || '').trim();
    const finalFullName = (fullName || name || finalUsername).trim();

    if (!finalUsername || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, username, email, and password.',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    // Strong password validation
    const passwordCheck = validatePasswordStrength(password);
    if (!passwordCheck.valid) {
      return res.status(400).json({
        success: false,
        message: passwordCheck.message,
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Prevent duplicate email
    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Prevent duplicate username (case-insensitive)
    const existingUsername = await User.findOne({
      username: { $regex: new RegExp(`^${finalUsername}$`, 'i') },
    });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: 'This username is already taken. Please choose another username.',
      });
    }

    // Generate 6-digit verification OTP
    const verificationOtp = generateOTP();
    const verificationHash = hashToken(verificationOtp);
    const verificationExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    const requireEmailVerification = process.env.REQUIRE_EMAIL_VERIFICATION === 'true';

    // Strictly enforce role as 'student' — students cannot select or grant themselves teacher/admin privileges!
    const user = await User.create({
      fullName: finalFullName,
      username: finalUsername,
      email: cleanEmail,
      password,
      role: 'student', // HARDCODED STUDENT ROLE
      isActive: true,
      isVerified: !requireEmailVerification, // verified if not strictly enforced
      emailVerificationToken: verificationHash,
      emailVerificationExpires: verificationExpires,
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

    const token = generateJwtToken(user._id, false);

    // Set secure HttpOnly cookie
    res.cookie('token', token, getAuthCookieOptions(false));

    res.status(201).json({
      success: true,
      message: requireEmailVerification
        ? 'Account created successfully! Please verify your email with the verification code.'
        : 'Account created successfully! Welcome to CodeCraft.',
      token,
      isFirstLogin: true,
      verificationRequired: requireEmailVerification && !user.isVerified,
      devVerificationOtp: process.env.NODE_ENV !== 'production' ? verificationOtp : undefined,
      user: {
        ...user.toJSON(),
        isFirstLogin: true,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Universal Login for Students, Teachers, and Admins
 * @route   POST /api/auth/login
 * @access  Public
 */
exports.login = async (req, res, next) => {
  try {
    const { email, username, password, rememberMe } = req.body;
    const identifier = (email || username || '').toLowerCase().trim();

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/username and password.',
      });
    }

    // Match by email or username
    const user = await User.findOne({
      $or: [
        { email: identifier },
        { username: { $regex: new RegExp(`^${identifier}$`, 'i') } },
      ],
    }).populate('completedQuests');

    // Generic error message to prevent account enumeration
    const genericErrorMessage = 'Invalid credentials. Please verify your email/username and password.';

    if (!user) {
      return res.status(401).json({
        success: false,
        message: genericErrorMessage,
      });
    }

    // Check if account has been deactivated
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact your university administrator.',
      });
    }

    // Verify password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: genericErrorMessage,
      });
    }

    // Teacher authorization check: teacher accounts must be approved
    if (user.role === 'teacher' && user.isApproved === false) {
      return res.status(403).json({
        success: false,
        message: 'Your teacher account is pending university administrator approval. You will receive access once approved.',
      });
    }

    // Email verification check (if strictly required)
    if (process.env.REQUIRE_EMAIL_VERIFICATION === 'true' && !user.isVerified) {
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        email: user.email,
        message: 'Email verification required. Please verify your email before logging in.',
      });
    }

    // Update login tracking
    const isFirstTime = user.isFirstLogin === true || (user.loginCount === 0 && !user.firstLoginAt);
    const now = new Date();

    if (isFirstTime) {
      user.firstLoginAt = now;
      user.lastLoginAt = now;
      user.loginCount = 1;
      user.isFirstLogin = true;
    } else {
      user.loginCount = (user.loginCount || 1) + 1;
      user.lastLoginAt = now;
      user.isFirstLogin = false;
    }
    if (!user.currentLanguage) user.currentLanguage = 'Python';
    if (!user.preferredLanguage) user.preferredLanguage = 'Python';
    await user.save();

    const isRemember = Boolean(rememberMe);
    const token = generateJwtToken(user._id, isRemember);

    // Set secure HttpOnly session cookie
    res.cookie('token', token, getAuthCookieOptions(isRemember));

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      role: user.role,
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

/**
 * @desc    Logout user & clear session cookie
 * @route   POST /api/auth/logout
 * @access  Public / Private
 */
exports.logout = async (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

/**
 * @desc    Request Password Reset (Sends OTP or Token)
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered email address.',
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    // Generic response message to reduce account enumeration
    const genericResponse = 'If an account exists with this email, password reset instructions have been generated.';

    if (!user) {
      return res.status(200).json({
        success: true,
        message: genericResponse,
      });
    }

    // Generate 6-digit OTP
    const resetOtp = generateOTP();
    user.resetPasswordToken = hashToken(resetOtp);
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins expiry
    await user.save();

    // In a live SMTP environment, mailer sends resetOtp. In dev/test, return OTP safely.
    res.status(200).json({
      success: true,
      message: genericResponse,
      devResetOtp: process.env.NODE_ENV !== 'production' ? resetOtp : undefined,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset Password with OTP/Token
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, otp, token, password, confirmPassword } = req.body;
    const incomingToken = String(otp || token || '').trim();

    if (!incomingToken || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the reset code and new password.',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    const passwordCheck = validatePasswordStrength(password);
    if (!passwordCheck.valid) {
      return res.status(400).json({
        success: false,
        message: passwordCheck.message,
      });
    }

    const hashedIncoming = hashToken(incomingToken);

    // Find user with active matching reset token
    const query = {
      resetPasswordToken: hashedIncoming,
      resetPasswordExpires: { $gt: Date.now() },
    };
    if (email) {
      query.email = email.toLowerCase().trim();
    }

    const user = await User.findOne(query);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token. Please request a new one.',
      });
    }

    // Update password & clear reset token so it cannot be reused
    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password has been successfully updated. You may now sign in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify email address using OTP or token
 * @route   POST /api/auth/verify-email
 * @access  Public
 */
exports.verifyEmail = async (req, res, next) => {
  try {
    const { email, otp, token } = req.body;
    const incomingCode = String(otp || token || '').trim();

    if (!incomingCode) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the email verification code.',
      });
    }

    const hashedCode = hashToken(incomingCode);

    const query = {
      emailVerificationToken: hashedCode,
      emailVerificationExpires: { $gt: Date.now() },
    };
    if (email) {
      query.email = email.toLowerCase().trim();
    }

    const user = await User.findOne(query);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code.',
      });
    }

    user.isVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email address verified successfully! You may now sign in.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resend Email Verification OTP
 * @route   POST /api/auth/resend-verification
 * @access  Public
 */
exports.resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists, a new verification code has been dispatched.',
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'This account is already verified. Please sign in.',
      });
    }

    const newOtp = generateOTP();
    user.emailVerificationToken = hashToken(newOtp);
    user.emailVerificationExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'A new verification code has been generated.',
      devVerificationOtp: process.env.NODE_ENV !== 'production' ? newOtp : undefined,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark first-time login as complete in MongoDB
 * @route   POST /api/auth/complete-first-login
 * @access  Private
 */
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

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('completedQuests')
      .populate('assignedSections')
      .populate('enrolledSections');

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
