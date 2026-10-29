import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  Mail,
  User,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  X,
  GraduationCap,
  Info,
} from 'lucide-react';
import { Logo } from '../components/Logo';

export const Register = () => {
  const navigate = useNavigate();
  const { register, verifyEmail } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreedToTerms: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Verification modal state after signup
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verificationOtp, setVerificationOtp] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');

  // Password rules validation
  const passwordRules = [
    { label: 'At least 8 characters', met: formData.password.length >= 8 },
    { label: 'One uppercase letter (A-Z)', met: /[A-Z]/.test(formData.password) },
    { label: 'One lowercase letter (a-z)', met: /[a-z]/.test(formData.password) },
    { label: 'One number (0-9)', met: /[0-9]/.test(formData.password) },
    { label: 'One special symbol (!@#$%^&*)', met: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password) },
  ];

  const allRulesMet = passwordRules.every((r) => r.met);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName.trim()) {
      return setError('Please enter your full name.');
    }

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match.');
    }

    if (!allRulesMet) {
      return setError('Password does not satisfy all required security criteria.');
    }

    if (!formData.agreedToTerms) {
      return setError('You must accept the CodeCraft Academic Honor Code and Terms to register.');
    }

    setLoading(true);

    try {
      const res = await register({
        fullName: formData.fullName,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      if (res.success) {
        setRegisteredEmail(formData.email);
        if (res.devVerificationOtp) {
          setVerificationOtp(res.devVerificationOtp);
        }
        if (res.verificationRequired) {
          setShowVerifyModal(true);
        } else {
          // Direct login redirect
          navigate('/welcome', {
            state: {
              registered: true,
              email: formData.email,
              message: 'Welcome to CodeCraft! Your student profile has been created.',
            },
          });
        }
      } else {
        setError(res.message || 'Registration failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setVerifyError('');
    setVerifyLoading(true);

    try {
      await verifyEmail(registeredEmail, verificationOtp);
      setShowVerifyModal(false);
      navigate('/welcome', {
        state: {
          registered: true,
          email: registeredEmail,
          message: 'Email verified successfully! Welcome to CodeCraft.',
        },
      });
    } catch (err) {
      setVerifyError(err.response?.data?.message || 'Invalid or expired verification code.');
    } finally {
      setVerifyLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10 transition-colors duration-200">
      <div className="w-full max-w-md bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-7 shadow-xl space-y-5">
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <Logo />
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-mono text-[11px] border border-emerald-200 dark:border-emerald-500/20">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Student Academic Enrollment</span>
          </div>
          <p className="text-xs font-mono text-neutral-500">
            Sign up to access your university courses, coding quests, and labs.
          </p>
        </div>

        {/* Faculty Notice */}
        <div className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#2b2c31] text-[11px] font-mono text-neutral-500 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
          <span>
            Are you a teacher or faculty member? Faculty accounts are provisioned by university administrators.{' '}
            <Link to="/login" state={{ portal: 'teacher' }} className="text-indigo-600 dark:text-indigo-400 hover:underline">
              Switch to Faculty Portal
            </Link>
          </span>
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-500/30 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Full Name */}
          <div>
            <label className="block text-[11px] font-mono font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Full Name (Official Academic Roster)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <User className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Jane Doe"
                className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl pl-9 pr-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block text-[11px] font-mono font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <User className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="janedoe_coder"
                className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl pl-9 pr-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-[11px] font-mono font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Student Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="student@university.edu"
                className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl pl-9 pr-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[11px] font-mono font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl pl-9 pr-10 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-emerald-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Password Strength Checklist */}
          {formData.password.length > 0 && (
            <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] space-y-1">
              <p className="text-[10px] font-mono font-semibold text-neutral-500 uppercase tracking-wider mb-1">
                Security Requirements
              </p>
              <div className="grid grid-cols-1 gap-1 text-[11px] font-mono">
                {passwordRules.map((rule, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-1.5 transition-colors ${
                      rule.met ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-400'
                    }`}
                  >
                    {rule.met ? <Check className="w-3 h-3 shrink-0" /> : <span className="w-3 h-3 flex items-center justify-center">•</span>}
                    <span>{rule.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Confirm Password */}
          <div>
            <label className="block text-[11px] font-mono font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <input
                type={showConfirm ? 'text' : 'password'}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl pl-9 pr-10 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-emerald-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                {showConfirm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Academic Terms Notice */}
          <div className="flex items-start gap-2 pt-1">
            <input
              type="checkbox"
              id="agreedToTerms"
              name="agreedToTerms"
              checked={formData.agreedToTerms}
              onChange={handleChange}
              className="mt-0.5 w-3.5 h-3.5 text-emerald-600 rounded border-neutral-300 dark:border-neutral-700 focus:ring-emerald-500 cursor-pointer"
            />
            <label htmlFor="agreedToTerms" className="text-[11px] font-mono text-neutral-500 leading-tight cursor-pointer">
              I agree to the CodeCraft Academic Honor Code, Privacy Policy, and Student Terms of Service.
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !allRulesMet}
            className="w-full py-2.5 rounded-xl font-mono font-semibold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 btn-press"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Creating Student Account...</span>
              </>
            ) : (
              <>
                <span>Complete Student Registration</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-neutral-500 font-mono">
          Already have an account?{' '}
          <Link to="/login" className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline">
            Sign In
          </Link>
        </div>
      </div>

      {/* Verification OTP Modal */}
      {showVerifyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-[#202226]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-mono font-bold text-neutral-900 dark:text-white">
                  Email Verification
                </h3>
              </div>
            </div>

            <p className="text-xs font-mono text-neutral-500">
              A 6-digit verification code has been sent to <strong>{registeredEmail}</strong>. Please enter it below to confirm your account.
            </p>

            {verifyError && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 font-mono text-xs flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{verifyError}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-3">
              <input
                type="text"
                required
                value={verificationOtp}
                onChange={(e) => setVerificationOtp(e.target.value)}
                placeholder="123456"
                className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-xs font-mono text-center tracking-widest text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={verifyLoading}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5"
              >
                {verifyLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Verify & Enter CodeCraft</span>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
