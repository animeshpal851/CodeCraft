import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  GitFork,
  Code2,
  Swords,
  Binary,
  BarChart3,
  History,
  Zap,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Lock,
  Unlock,
} from 'lucide-react';

export const Welcome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const sectionsRef = useRef(null);

  // Smooth scroll to sections discovery area
  const handleScrollDown = () => {
    if (sectionsRef.current) {
      sectionsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const sections = [
    {
      id: 'dashboard',
      name: 'DASHBOARD',
      title: 'Learning Overview',
      description: 'View your learning progress and current activities.',
      path: '/dashboard',
      icon: LayoutDashboard,
      badge: 'Overview',
      color: 'emerald',
    },
    {
      id: 'roadmap',
      name: 'ROADMAP',
      title: 'Structured Curriculum',
      description: 'Follow the learning path and unlock new topics.',
      path: '/roadmap',
      icon: GitFork,
      badge: 'Python 3',
      color: 'amber',
    },
    {
      id: 'challenges',
      name: 'CHALLENGES',
      title: 'Coding Arena',
      description: 'Practise programming problems and test your solutions.',
      path: '/challenges',
      icon: Swords,
      badge: 'Problem Solving',
      color: 'purple',
    },
    {
      id: 'practice',
      name: 'CODING SANDBOX',
      title: 'Interactive Practice',
      description: 'Experiment in the browser code editor and solve topic tasks.',
      path: '/practice',
      icon: Code2,
      badge: 'Hands-on',
      color: 'blue',
    },
    {
      id: 'progress',
      name: 'PROGRESS & XP',
      title: 'Skill Analytics',
      description: 'Track your solved problems, accuracy, and skill growth.',
      path: '/progress',
      icon: BarChart3,
      badge: `Lvl ${user?.level || 1} • ${user?.xp || 0} XP`,
      color: 'indigo',
    },
    {
      id: 'daily',
      name: 'DAILY STREAK',
      title: 'Habit Formation',
      description: 'Maintain your daily practice streak and earn milestone bonuses.',
      path: '/daily',
      icon: Zap,
      badge: `${user?.streak?.count || 0} Day Streak`,
      color: 'rose',
    },
    {
      id: 'dsa',
      name: 'DATA STRUCTURES & ALGORITHMS',
      title: 'DSA Track',
      description: 'Advance through fundamental data structures and algorithmic challenges.',
      path: '/dsa',
      icon: Binary,
      badge: user?.dsaUnlocked ? 'Unlocked' : 'Locked (5 solves req.)',
      color: 'cyan',
      isLocked: !user?.dsaUnlocked,
    },
    {
      id: 'submissions',
      name: 'SUBMISSIONS',
      title: 'Execution History',
      description: 'Review past code submissions and execution history.',
      path: '/submissions',
      icon: History,
      badge: 'Audit Trail',
      color: 'slate',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0c0d0e] text-neutral-900 dark:text-neutral-100 font-sans transition-colors duration-200">
      {/* ========================================================================= */}
      {/* 1. WELCOME HERO SECTION */}
      {/* ========================================================================= */}
      <section className="min-h-[calc(100vh-65px)] flex flex-col items-center justify-between px-4 py-12 sm:py-16 text-center">
        {/* Top spacer */}
        <div className="h-6" />

        {/* Hero Content */}
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
          {/* Welcome Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome back, {user?.username || user?.name || 'Student'}</span>
          </div>

          {/* Main Welcome Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Welcome to <span className="text-emerald-600 dark:text-emerald-400">CodeCraft</span>
          </h1>

          {/* Motto / Philosophy */}
          <p className="text-lg sm:text-xl font-mono text-neutral-600 dark:text-neutral-300 font-medium tracking-wide">
            Learn. Practise. Code. Progress.
          </p>

          {/* Short Explanation */}
          <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 max-w-xl mx-auto leading-relaxed">
            An interactive platform combining structured programming roadmaps,
            automated code evaluation, and practical challenges to help you build
            independent problem-solving skills.
          </p>

          {/* Quick Stats Pill */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs font-mono text-neutral-500">
            <span className="px-3 py-1 rounded-lg bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b]">
              Level {user?.level || 1} ({user?.levelTitle || 'Code Rookie'})
            </span>
            <span className="px-3 py-1 rounded-lg bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b]">
              {user?.xp || 0} XP
            </span>
            <span className="px-3 py-1 rounded-lg bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b]">
              {user?.streak?.count || 0} Day Streak
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. CLICKABLE ANIMATED SCROLL INDICATOR */}
        {/* ========================================================================= */}
        <div className="pt-8 pb-4 flex flex-col items-center">
          <button
            type="button"
            onClick={handleScrollDown}
            className="group flex flex-col items-center gap-2 text-neutral-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors cursor-pointer focus:outline-none"
            aria-label="Scroll down to explore available sections"
          >
            <span className="text-xs font-mono font-medium tracking-wider uppercase text-neutral-400 group-hover:text-emerald-500 transition-colors">
              Scroll down to explore
            </span>
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] group-hover:border-emerald-500/50 shadow-sm animate-bounce">
              <ChevronDown className="w-5 h-5 transition-transform group-hover:translate-y-0.5" />
            </div>
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. SECTION DISCOVERY (REVEALED ON SCROLL) */}
      {/* ========================================================================= */}
      <section
        ref={sectionsRef}
        id="sections-container"
        className="max-w-5xl mx-auto px-4 py-16 sm:py-24 space-y-12"
      >
        {/* Section Header */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Available Sections
          </h2>
          <p className="text-xs sm:text-sm font-mono text-neutral-500 dark:text-neutral-400">
            Select a section to begin practicing.
          </p>
        </div>

        {/* Section Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.id}
                onClick={() => navigate(sec.path)}
                className="group relative p-6 rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] hover:border-emerald-500/50 dark:hover:border-emerald-500/50 shadow-subtle hover:shadow-md transition-all duration-300 flex flex-col justify-between gap-4 cursor-pointer"
                style={{
                  animationDelay: `${idx * 60}ms`,
                }}
              >
                {/* Header row: Name + Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-200">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-neutral-400 block">
                        {sec.name}
                      </span>
                      <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {sec.title}
                      </h3>
                    </div>
                  </div>

                  {sec.badge && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        sec.isLocked
                          ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold'
                      }`}
                    >
                      {sec.isLocked ? <Lock className="w-2.5 h-2.5" /> : null}
                      <span>{sec.badge}</span>
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-sans">
                  {sec.description}
                </p>

                {/* Bottom Action Area */}
                <div className="pt-2 border-t border-neutral-100 dark:border-[#202226] flex items-center justify-between text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform">
                  <span>Open {sec.name.split(' ')[0]}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Welcome;
