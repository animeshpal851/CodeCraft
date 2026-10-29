import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  Mail,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  X,
  Code2,
  Sparkles,
} from 'lucide-react';
import { Logo } from '../components/Logo';

export const Login = () => {
  const { login, verifyEmail, forgotPassword, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    password: '',
    rememberMe: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(location.state?.message || '');
  const [loading, setLoading] = useState(false);

  // Modal states: 'forgot', 'verify', or null
  const [modalType, setModalType] = useState(location.state?.verifyEmail ? 'verify' : null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');

  // Forgot password flow state
  const [forgotStep, setForgotStep] = useState(1); // 1 = request OTP, 2 = enter OTP & new pass
  const [resetData, setResetData] = useState({
    email: location.state?.email || '',
    otp: '',
    password: '',
    confirmPassword: '',
  });

  // Verify email OTP state
  const [verifyData, setVerifyData] = useState({
    email: location.state?.email || '',
    otp: '',
  });

  const explicitRedirect = location.state?.from?.pathname;

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await login(formData.email, formData.password, formData.rememberMe);
      if (res.success) {
        if (res.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          const destination = explicitRedirect && explicitRedirect !== '/dashboard' ? explicitRedirect : '/dashboard';
          navigate(destination, { replace: true });
        }
      } else {
        setError(res.message || 'Invalid email/username or password.');
      }
    } catch (err) {
      const errData = err.response?.data;
      if (errData?.requiresVerification) {
        setVerifyData({ email: errData.email || formData.email, otp: '' });
        setModalType('verify');
        setModalError('Please enter the 6-digit verification code sent to your email.');
      } else {
        setError(errData?.message || 'Login failed. Please verify your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Demo account quick fill
  const handleQuickLogin = (email, password) => {
    setFormData({ ...formData, email, password });
    setError('');
  };

  // Handle forgot password step 1: Request code
  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    setModalLoading(true);

    try {
      const res = await forgotPassword(resetData.email);
      setModalSuccess(res.data?.message || 'Verification code sent to your email.');
      if (res.data?.devResetOtp) {
        setResetData((prev) => ({ ...prev, otp: res.data.devResetOtp }));
      }
      setForgotStep(2);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Could not process request. Please try again.');
    } finally {
      setModalLoading(false);
    }
  };

  // Handle forgot password step 2: Reset password
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');

    if (resetData.password !== resetData.confirmPassword) {
      return setModalError('Passwords do not match.');
    }

    setModalLoading(true);

    try {
      const res = await resetPassword(resetData);
      setModalType(null);
      setSuccessMsg(res.data?.message || 'Password successfully updated! Please sign in.');
      setFormData((prev) => ({ ...prev, email: resetData.email, password: resetData.password }));
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to reset password. Please check your code.');
    } finally {
      setModalLoading(false);
    }
  };

  // Handle email verification submit
  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    setModalLoading(true);

    try {
      const res = await verifyEmail(verifyData.email, verifyData.otp);
      setModalType(null);
      setSuccessMsg(res.data?.message || 'Email verified successfully! You may now sign in.');
    } catch (err) {
      setModalError(err.response?.data?.message || 'Invalid or expired verification code.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10 transition-colors duration-200">
      <div className="w-full max-w-md bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-7 shadow-xl space-y-6">
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <Logo />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-medium border border-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Independent Developer Platform</span>
          </div>
          <p className="text-xs font-mono text-neutral-500 pt-1">
            Sign in to practice coding, complete quest challenges, and level up with your AI Mentor.
          </p>
        </div>

        {/* Success notification */}
        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-mono">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error notification */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-500/30 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Email or Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="developer@example.com or username"
                className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl pl-9 pr-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-mono font-medium text-neutral-700 dark:text-neutral-300">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetData({ ...resetData, email: formData.email });
                  setForgotStep(1);
                  setModalError('');
                  setModalSuccess('');
                  setModalType('forgot');
                }}
                className="text-[11px] font-mono text-neutral-500 hover:text-emerald-500 dark:hover:text-emerald-400 transition"
              >
                Forgot Password?
              </button>
            </div>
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
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="rememberMe"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              className="w-3.5 h-3.5 text-emerald-600 rounded border-neutral-300 dark:border-neutral-700 focus:ring-emerald-500 cursor-pointer"
            />
            <label htmlFor="rememberMe" className="text-xs font-mono text-neutral-600 dark:text-neutral-400 cursor-pointer select-none">
              Remember me on this trusted device
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl font-mono font-semibold text-xs text-white shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 btn-press bg-emerald-600 hover:bg-emerald-500"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Authenticating Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to CodeCraft</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Demo Account Quick Fills */}
        <div className="pt-2 text-center border-t border-neutral-100 dark:border-[#202226] flex items-center justify-center gap-4 text-[11px] font-mono text-neutral-400">
          <button
            type="button"
            onClick={() => handleQuickLogin('student@codecraft.edu', 'SecurePass@2026')}
            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition underline underline-offset-2"
          >
            Fill Demo Account
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => handleQuickLogin('admin@codecraft.edu', 'CodeCraft@Admin2026')}
            className="hover:text-purple-600 dark:hover:text-purple-400 transition underline underline-offset-2"
          >
            Fill Admin Account
          </button>
        </div>

        {/* Footer Link */}
        <div className="text-center text-xs text-neutral-500 font-mono">
          Don't have an account?{' '}
          <Link to="/register" className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline">
            Create Developer Profile
          </Link>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* Interactive Modal: Forgot Password or Email Verification      */}
      {/* ------------------------------------------------------------- */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-[#202226]">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-mono font-bold text-neutral-900 dark:text-white">
                  {modalType === 'forgot' ? 'Reset Password' : 'Email Verification'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalSuccess && (
              <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 font-mono text-xs flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{modalSuccess}</span>
              </div>
            )}

            {modalError && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 font-mono text-xs flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* FORGOT PASSWORD FORM */}
            {modalType === 'forgot' && forgotStep === 1 && (
              <form onSubmit={handleForgotRequest} className="space-y-3">
                <p className="text-xs font-mono text-neutral-500">
                  Enter your registered email address to receive a secure password reset code.
                </p>
                <input
                  type="email"
                  required
                  value={resetData.email}
                  onChange={(e) => setResetData({ ...resetData, email: e.target.value })}
                  placeholder="developer@example.com"
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {modalLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Send Reset Code</span>}
                </button>
              </form>
            )}

            {modalType === 'forgot' && forgotStep === 2 && (
              <form onSubmit={handleForgotSubmit} className="space-y-3">
                <p className="text-xs font-mono text-neutral-500">
                  Enter the 6-digit code sent to your email and your new password.
                </p>
                <input
                  type="text"
                  required
                  value={resetData.otp}
                  onChange={(e) => setResetData({ ...resetData, otp: e.target.value })}
                  placeholder="6-Digit Reset Code"
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-xs font-mono text-center tracking-widest text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="password"
                  required
                  value={resetData.password}
                  onChange={(e) => setResetData({ ...resetData, password: e.target.value })}
                  placeholder="New Secure Password"
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="password"
                  required
                  value={resetData.confirmPassword}
                  onChange={(e) => setResetData({ ...resetData, confirmPassword: e.target.value })}
                  placeholder="Confirm New Password"
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {modalLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Update Password</span>}
                </button>
              </form>
            )}

            {/* EMAIL VERIFICATION FORM */}
            {modalType === 'verify' && (
              <form onSubmit={handleVerifySubmit} className="space-y-3">
                <p className="text-xs font-mono text-neutral-500">
                  Please enter the 6-digit confirmation code dispatched to <strong>{verifyData.email}</strong>.
                </p>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={verifyData.otp}
                  onChange={(e) => setVerifyData({ ...verifyData, otp: e.target.value })}
                  placeholder="123456"
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-xs font-mono text-center tracking-widest text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {modalLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Verify & Sign In</span>}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
