import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

const isTokenExpired = (tok) => {
  if (!tok || typeof tok !== 'string') return true;
  try {
    const parts = tok.split('.');
    if (parts.length !== 3) return true;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const decoded = JSON.parse(jsonPayload);
    if (!decoded.exp) return false;
    return Date.now() >= decoded.exp * 1000;
  } catch (e) {
    return true;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem('codecraft_token');
    if (!saved || isTokenExpired(saved)) {
      localStorage.removeItem('codecraft_token');
      localStorage.removeItem('codecraft_user');
      return null;
    }
    return saved;
  });

  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem('codecraft_token');
    if (!savedToken || isTokenExpired(savedToken)) {
      return null;
    }
    const saved = localStorage.getItem('codecraft_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [loading, setLoading] = useState(true);

  // Sync user state on startup
  useEffect(() => {
    const verifyAuth = async () => {
      const savedToken = localStorage.getItem('codecraft_token');
      if (savedToken && !isTokenExpired(savedToken)) {
        try {
          const res = await authAPI.getMe();
          if (res.data.success && res.data.user) {
            setUser(res.data.user);
            localStorage.setItem('codecraft_user', JSON.stringify(res.data.user));
          } else {
            logout();
          }
        } catch (err) {
          console.warn('[Auth] Session expired or invalid, logging out.');
          logout();
        }
      } else {
        logout();
      }
      setLoading(false);
    };

    verifyAuth();
  }, []);

  // Listen for global 401 unauthorized events to instantly sync client auth state
  useEffect(() => {
    const handleAuthExpired = () => {
      logout();
    };
    window.addEventListener('codecraft_auth_expired', handleAuthExpired);
    return () => window.removeEventListener('codecraft_auth_expired', handleAuthExpired);
  }, []);

  const login = async (identifier, password, rememberMe = false) => {
    const payload = typeof identifier === 'object' ? identifier : { email: identifier, password, rememberMe };
    const res = await authAPI.login(payload);
    if (res.data.success) {
      const { token: newToken, user: userData } = res.data;
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('codecraft_token', newToken);
      localStorage.setItem('codecraft_user', JSON.stringify(userData));
      return { success: true, user: userData, role: userData.role };
    }
    return { success: false, message: res.data.message || 'Login failed' };
  };

  const register = async (formData) => {
    const res = await authAPI.signup(formData);
    if (res.data.success) {
      const { token: newToken, user: userData, devVerificationOtp, verificationRequired } = res.data;
      if (newToken) {
        setToken(newToken);
        localStorage.setItem('codecraft_token', newToken);
      }
      if (userData) {
        setUser(userData);
        localStorage.setItem('codecraft_user', JSON.stringify(userData));
      }
      return {
        success: true,
        user: userData,
        devVerificationOtp,
        verificationRequired,
      };
    }
    return { success: false, message: res.data.message || 'Registration failed' };
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (e) {
      // Ignore network errors on logout
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('codecraft_token');
    localStorage.removeItem('codecraft_user');
  };

  const verifyEmail = async (email, otp) => {
    return await authAPI.verifyEmail({ email, otp });
  };

  const forgotPassword = async (email) => {
    return await authAPI.forgotPassword({ email });
  };

  const resetPassword = async (data) => {
    return await authAPI.resetPassword(data);
  };

  const refreshUser = async () => {
    try {
      const res = await authAPI.getMe();
      if (res.data.success && res.data.user) {
        setUser(res.data.user);
        localStorage.setItem('codecraft_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error('[Auth] Failed to refresh user data:', err);
    }
  };

  const updateUserStats = (payload) => {
    if (!payload || !user) return;
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        xp: payload.totalXp !== undefined ? payload.totalXp : (payload.xp !== undefined ? payload.xp : prev.xp),
        coins: payload.totalCoins !== undefined ? payload.totalCoins : (payload.coins !== undefined ? payload.coins : prev.coins),
        level: payload.currentLevel !== undefined ? payload.currentLevel : (payload.level !== undefined ? payload.level : prev.level),
        streak: {
          count: payload.currentStreak !== undefined ? payload.currentStreak : (typeof prev.streak === 'object' ? prev.streak?.count || 0 : prev.streak || 0),
          maxStreak: payload.maxStreak !== undefined ? payload.maxStreak : (typeof prev.streak === 'object' ? prev.streak?.maxStreak || 0 : prev.streak || 0),
          lastSolvedDate: payload.lastSolvedDate || (typeof prev.streak === 'object' ? prev.streak?.lastSolvedDate : null),
        },
        completedQuests: payload.questId && !prev.completedQuests?.includes(payload.questId)
          ? [...(prev.completedQuests || []), payload.questId]
          : prev.completedQuests,
      };
      localStorage.setItem('codecraft_user', JSON.stringify(updated));
      return updated;
    });
  };

  const completeFirstLogin = async () => {
    try {
      const res = await authAPI.completeFirstLogin();
      if (res.data?.success) {
        setUser((prev) => {
          if (!prev) return prev;
          const updated = {
            ...prev,
            isFirstLogin: false,
          };
          localStorage.setItem('codecraft_user', JSON.stringify(updated));
          return updated;
        });
      }
    } catch (err) {
      console.error('[Auth] Failed to mark first login completed:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        isTeacher: user?.role === 'teacher',
        isStudent: user?.role === 'student',
        login,
        register,
        logout,
        verifyEmail,
        forgotPassword,
        resetPassword,
        refreshUser,
        updateUserStats,
        completeFirstLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
