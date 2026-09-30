import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('codecraft_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('codecraft_token') || null);
  const [loading, setLoading] = useState(true);

  // Sync user state on startup
  useEffect(() => {
    const verifyAuth = async () => {
      const savedToken = localStorage.getItem('codecraft_token');
      if (savedToken) {
        try {
          const res = await authAPI.getMe();
          if (res.data.success && res.data.user) {
            setUser(res.data.user);
            localStorage.setItem('codecraft_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn('[Auth] Session expired or invalid, logging out.');
          logout();
        }
      }
      setLoading(false);
    };

    verifyAuth();
  }, []);

  const login = async (identifier, password) => {
    // identifier can be email or username or an object
    const payload = typeof identifier === 'object' ? identifier : { email: identifier, password };
    const res = await authAPI.login(payload);
    if (res.data.success) {
      const { token: newToken, user: userData } = res.data;
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('codecraft_token', newToken);
      localStorage.setItem('codecraft_user', JSON.stringify(userData));
      return { success: true, user: userData };
    }
    return { success: false, message: res.data.message || 'Login failed' };
  };

  const register = async (formData) => {
    const res = await authAPI.register(formData);
    if (res.data.success) {
      const { token: newToken, user: userData } = res.data;
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('codecraft_token', newToken);
      localStorage.setItem('codecraft_user', JSON.stringify(userData));
      return { success: true, user: userData };
    }
    return { success: false, message: res.data.message || 'Registration failed' };
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('codecraft_token');
    localStorage.removeItem('codecraft_user');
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
        login,
        register,
        logout,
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
