const crypto = require('crypto');
const jwt = require('jsonwebtoken');

/**
 * Validates that a password satisfies strong security criteria:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 */
function validatePasswordStrength(password) {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one special character' };
  }
  return { valid: true };
}

/**
 * Generate a cryptographically secure 6-digit numeric OTP
 */
function generateOTP() {
  const buffer = crypto.randomBytes(4);
  const num = buffer.readUInt32BE(0) % 900000 + 100000;
  return num.toString();
}

/**
 * Generate a secure random token (e.g. for password resets)
 */
function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Hash a plain token/OTP with SHA-256 for secure database storage
 */
function hashToken(raw) {
  if (!raw) return null;
  return crypto.createHash('sha256').update(String(raw).trim()).digest('hex');
}

/**
 * Generate a signed JWT token
 * Enforces configured JWT_SECRET without unsafe fallback
 */
function generateJwtToken(userId, rememberMe = false) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('FATAL: JWT_SECRET environment variable is missing.');
  }
  const expiresIn = rememberMe ? '30d' : (process.env.JWT_EXPIRES_IN || '7d');
  return jwt.sign({ id: userId }, secret, { expiresIn });
}

/**
 * Standard cookie configuration for HttpOnly session cookie
 */
function getAuthCookieOptions(rememberMe = false) {
  const isProduction = process.env.NODE_ENV === 'production';
  const maxAge = rememberMe
    ? 30 * 24 * 60 * 60 * 1000 // 30 days
    : 7 * 24 * 60 * 60 * 1000; // 7 days

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge,
    path: '/',
  };
}

module.exports = {
  validatePasswordStrength,
  generateOTP,
  generateRandomToken,
  hashToken,
  generateJwtToken,
  getAuthCookieOptions,
};
