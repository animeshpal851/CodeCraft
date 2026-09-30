import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './Logo';
import { progressAPI } from '../services/api';
import {
  LayoutDashboard,
  GitFork,
  Code2,
  Binary,
  BarChart3,
  History,
  Lock,
  Unlock,
  ChevronDown,
  LogOut,
  Menu,
  X,
  Award,
  Globe,
  Swords,
} from 'lucide-react';

const SUPPORTED_LANGUAGES = ['Python', 'Java', 'C++', 'C'];

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState(user?.currentLanguage || 'Python');
  const [dsaUnlocked, setDsaUnlocked] = useState(user?.dsaUnlocked || false);
  const [totalPoints, setTotalPoints] = useState(user?.totalPoints || 0);

  useEffect(() => {
    if (user) {
      if (user.currentLanguage) setCurrentLang(user.currentLanguage);
      if (user.dsaUnlocked !== undefined) setDsaUnlocked(user.dsaUnlocked);
      if (user.totalPoints !== undefined) setTotalPoints(user.totalPoints);
    }
  }, [user]);

  // Fetch updated analytics periodically or on mount
  useEffect(() => {
    if (isAuthenticated) {
      progressAPI.getAnalytics()
        .then((res) => {
          if (res.data) {
            if (res.data.currentLanguage) setCurrentLang(res.data.currentLanguage);
            if (res.data.dsaUnlocked !== undefined) setDsaUnlocked(res.data.dsaUnlocked);
            if (res.data.totalPoints !== undefined) setTotalPoints(res.data.totalPoints);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, location.pathname]);

  const handleLanguageSwitch = async (lang) => {
    try {
      setCurrentLang(lang);
      setLangDropdownOpen(false);
      await progressAPI.setLanguage(lang);
      // Reload current page if on roadmap or practice to reflect language
      if (location.pathname.startsWith('/roadmap') || location.pathname.startsWith('/dashboard')) {
        window.location.reload();
      }
    } catch (err) {
      console.error('Failed to switch language:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Roadmap', path: '/roadmap', icon: GitFork },
    { name: 'Practice', path: '/practice', icon: Code2 },
    { name: 'Challenge Mode', path: '/challenges', icon: Swords },
    {
      name: 'DSA',
      path: '/dsa',
      icon: Binary,
      badge: dsaUnlocked ? 'Unlocked' : 'Locked',
      isLocked: !dsaUnlocked,
    },
    { name: 'Progress', path: '/progress', icon: BarChart3 },
    { name: 'Submit', path: '/submissions', icon: History },
  ];

  const isActive = (path) => {
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    if (path === '/roadmap' && (location.pathname === '/roadmap' || location.pathname.startsWith('/roadmap/'))) return true;
    if (path === '/practice' && (location.pathname === '/practice' || location.pathname.startsWith('/problem/'))) return true;
    if (path === '/challenges' && (location.pathname === '/challenges' || location.pathname.startsWith('/challenges/'))) return true;
    if (path === '/dsa' && location.pathname === '/dsa') return true;
    if (path === '/progress' && location.pathname === '/progress') return true;
    if (path === '/submissions' && (location.pathname === '/submissions' || location.pathname.startsWith('/submissions/'))) return true;
    return false;
  };

  // WelcomeLanding has its own sticky navigation bar when unauthenticated
  if ((location.pathname === '/' || location.pathname === '/landing') && !isAuthenticated) {
    return null;
  }

  // Skip standalone full-screen editor views if needed, but display on standard routes
  if (['/classic-landing'].includes(location.pathname)) {
    return null;
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-[#0c0d0e]/90 backdrop-blur-md border-b border-neutral-200 dark:border-[#222634] px-3 sm:px-4 lg:px-6 py-2 transition-colors duration-200">
      <div className="w-full max-w-[1600px] mx-auto flex items-center justify-between gap-2 sm:gap-3 lg:gap-4">
        {/* Left Section: Brand Logo */}
        <div className="shrink-0 flex items-center">
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2">
            <Logo size="default" />
          </Link>
        </div>

        {/* Center Section: Desktop Nav Links (flex-1 min-w-0, centered) */}
        {isAuthenticated && (
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center justify-center flex-1 min-w-0 px-1 xl:px-2">
            <div className="flex items-center gap-0.5 xl:gap-1 bg-neutral-100/90 dark:bg-[#12141c]/90 p-1 rounded-xl border border-neutral-200 dark:border-[#222634] shrink-0">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-1.5 px-2 xl:px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                      active
                        ? 'bg-white dark:bg-[#1a1d28] text-emerald-600 dark:text-emerald-400 shadow-sm border border-neutral-200 dark:border-neutral-700/60 font-semibold'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-emerald-500' : 'text-neutral-400'}`} />
                    <span>
                      {link.name === 'Challenge Mode' ? (
                        <>Challenge<span className="hidden xl:inline"> Mode</span></>
                      ) : (
                        link.name
                      )}
                    </span>
                    {link.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono flex items-center gap-0.5 shrink-0 ${
                          link.isLocked
                            ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold'
                        }`}
                      >
                        {link.isLocked ? <Lock className="w-2.5 h-2.5" /> : <Unlock className="w-2.5 h-2.5" />}
                        <span className="hidden xl:inline">{link.badge}</span>
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}

        {/* Right Section: Language Switcher, Points, Theme Toggle, Profile */}
        <div className="flex items-center gap-2 xl:gap-2.5 shrink-0">
          {isAuthenticated && (
            <>
              {/* Language Switcher Dropdown */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-neutral-100 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] hover:border-neutral-300 dark:hover:border-neutral-600 transition text-xs font-mono font-medium text-neutral-800 dark:text-neutral-200 cursor-pointer whitespace-nowrap"
                  title="Active Programming Language"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{currentLang}</span>
                  <ChevronDown className="w-3 h-3 text-neutral-400 shrink-0" />
                </button>

                {langDropdownOpen && (
                  <div
                    onMouseLeave={() => setLangDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-36 bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] rounded-xl shadow-lg py-1.5 z-50 animate-in fade-in"
                  >
                    <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-neutral-400 font-mono font-semibold">
                      Language
                    </div>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => handleLanguageSwitch(lang)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left cursor-pointer transition ${
                          currentLang === lang
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold'
                            : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-[#1a1d28]'
                        }`}
                      >
                        <span>{lang}</span>
                        {currentLang === lang && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Level & XP Badge */}
              <div
                className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 rounded-xl text-xs font-mono text-emerald-700 dark:text-emerald-400 font-medium shrink-0 whitespace-nowrap"
                title={`Level ${user?.level || 1}: ${user?.levelTitle || 'Code Rookie'} (${user?.xp || 0} XP)`}
              >
                <Award className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="font-bold">Lvl {user?.level || 1}</span>
                <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 hidden 2xl:inline">
                  {user?.levelTitle || 'Code Rookie'}
                </span>
                <span className="text-neutral-400 dark:text-neutral-600">•</span>
                <span className="text-[10px] font-bold text-neutral-600 dark:text-neutral-300">
                  {user?.xp || 0} XP
                </span>
              </div>
            </>
          )}

          {/* Theme Toggle */}
          <div className="shrink-0 flex items-center">
            <ThemeToggle />
          </div>

          {/* User Profile / Auth */}
          {isAuthenticated && user ? (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-1.5 p-1 rounded-xl border border-neutral-200 dark:border-[#222634] hover:border-neutral-300 dark:hover:border-neutral-600 transition cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[11px] font-bold font-mono">
                  {user.username ? user.username.substring(0, 2).toUpperCase() : 'CC'}
                </div>
                <ChevronDown className="w-3 h-3 text-neutral-400 shrink-0" />
              </button>

              {userDropdownOpen && (
                <div
                  onMouseLeave={() => setUserDropdownOpen(false)}
                  className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] rounded-2xl shadow-xl py-1.5 z-50 animate-in fade-in"
                >
                  <div className="px-3.5 py-2 border-b border-neutral-100 dark:border-[#1a1d28]">
                    <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                      {user.username}
                    </p>
                    <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 truncate block">
                      {user.email}
                    </span>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-[#1a1d28] transition"
                  >
                    <span>Account Settings</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-neutral-50 dark:hover:bg-[#1a1d28] transition text-left cursor-pointer border-t border-neutral-100 dark:border-[#1a1d28]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white transition"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 rounded-lg border border-neutral-200 dark:border-[#222634] text-neutral-500 shrink-0"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && isAuthenticated && (
        <div className="lg:hidden mt-2.5 pt-2.5 border-t border-neutral-200 dark:border-[#222634] space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium ${
                  active
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#12141c]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </div>
                {link.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                      link.isLocked
                        ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'
                        : 'bg-emerald-500/15 text-emerald-500 font-semibold'
                    }`}
                  >
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
};
