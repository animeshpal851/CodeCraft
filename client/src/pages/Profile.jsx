import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { progressAPI } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Mail,
  Calendar,
  Globe,
  Award,
  CheckCircle2,
  Binary,
  LogOut,
  Loader2,
  ArrowRight,
  Shield,
  Code2,
} from 'lucide-react';

const SUPPORTED_LANGUAGES = ['Python', 'Java', 'C++', 'C'];

export const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentLang, setCurrentLang] = useState(user?.currentLanguage || 'Python');
  const [langUpdating, setLangUpdating] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const res = await progressAPI.getAnalytics();
      if (res.data) {
        setAnalytics(res.data);
        if (res.data.currentLanguage) setCurrentLang(res.data.currentLanguage);
      }
    } catch (err) {
      console.error('Failed to load profile analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = async (lang) => {
    if (lang === currentLang) return;
    setLangUpdating(true);
    try {
      setCurrentLang(lang);
      await progressAPI.setLanguage(lang);
      loadProfileData();
    } catch (err) {
      console.error(err);
    } finally {
      setLangUpdating(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-sm font-mono text-neutral-500">Loading student profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="pb-6 border-b border-neutral-200 dark:border-[#222634]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Account Dossier
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
          <User className="w-7 h-7 text-emerald-500" />
          <span>Student Profile & Settings</span>
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Manage your primary programming track, view learning metrics, and review account credentials.
        </p>
      </div>

      {/* Account Info Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100 dark:border-[#1a1d28]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg font-bold font-mono">
              {user?.username ? user.username.substring(0, 2).toUpperCase() : 'CC'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
                {user?.username}
              </h2>
              <div className="flex items-center gap-3 text-xs text-neutral-500 mt-0.5">
                <span className="flex items-center gap-1 font-mono">
                  <Mail className="w-3.5 h-3.5" />
                  {user?.email}
                </span>
                <span>•</span>
                <span className="font-mono">Account: Active Student</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="self-start sm:self-center flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Primary Learning Language Preference */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-500" />
                <span>Primary Programming Language</span>
              </h3>
              <p className="text-xs text-neutral-500">
                Determines default compiler harness, code editor templates, and active roadmap.
              </p>
            </div>
            {langUpdating && <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                className={`p-3.5 rounded-xl border text-center font-mono text-xs font-semibold transition cursor-pointer ${
                  currentLang === lang
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'bg-neutral-50 dark:bg-[#1a1d28] border-neutral-200 dark:border-neutral-700/60 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300'
                }`}
              >
                <div className="text-sm font-bold">{lang}</div>
                <span className="text-[10px] text-neutral-500 font-normal">
                  {analytics?.languageBreakdown?.[lang]?.questionsSolved || 0} solved
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Cumulative Statistics */}
        <div className="space-y-3 pt-4 border-t border-neutral-100 dark:border-[#1a1d28]">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-500" />
            <span>Learning Milestones</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200/60 dark:border-neutral-800">
              <span className="text-[10px] uppercase font-mono text-neutral-400 block mb-1">Total Points</span>
              <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">{analytics?.totalPoints || 0}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200/60 dark:border-neutral-800">
              <span className="text-[10px] uppercase font-mono text-neutral-400 block mb-1">Questions Solved</span>
              <span className="text-lg font-bold font-mono text-neutral-900 dark:text-neutral-100">{analytics?.questionsSolved || 0}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200/60 dark:border-neutral-800">
              <span className="text-[10px] uppercase font-mono text-neutral-400 block mb-1">Independent Solves</span>
              <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">{analytics?.solvedIndependently || 0}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200/60 dark:border-neutral-800">
              <span className="text-[10px] uppercase font-mono text-neutral-400 block mb-1">DSA Status</span>
              <span className="text-sm font-bold font-mono text-neutral-900 dark:text-neutral-100">
                {analytics?.dsaUnlocked ? 'Unlocked' : 'Locked'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Navigation Links */}
        <div className="pt-4 border-t border-neutral-100 dark:border-[#1a1d28] flex flex-wrap items-center gap-3">
          <Link
            to="/roadmap"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm"
          >
            <span>Open {currentLang} Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/practice"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-100 dark:bg-[#1a1d28] hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition"
          >
            <span>Practice Problems Library</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
