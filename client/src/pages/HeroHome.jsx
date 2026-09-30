import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  Flame,
  Sun,
  Moon,
  ShieldCheck,
  Lock,
  Unlock,
  Play,
  ArrowRight,
  Terminal,
  Code2,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  FileCode2,
  ChevronRight,
  Coins,
  CircleDot,
  Server,
  Compass,
  CheckSquare,
  CheckCircle,
} from 'lucide-react';

/**
 * HeroHome - Primary Landing Interface Component for CodeCraft
 *
 * Visual & Aesthetic Guidelines:
 * - Dark Obsidian background: #0c0d0e
 * - Card surfaces: #12141c
 * - Borders: #222634
 * - Cyber Emerald: #10b981 (Primary Accent)
 * - Electric Amber: #f59e0b (Streaks & Coin Rewards)
 * - Tactile, developer-first engineering tool vibe (Linear / Raycast)
 */
export const HeroHome = () => {
  const navigate = useNavigate();

  // ---------------------------------------------------------------------------
  // 1. Theme State & Synchronization
  // ---------------------------------------------------------------------------
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('codecraft_theme');
      if (saved === 'light' || saved === 'dark') return saved;
      return document.documentElement.classList.contains('dark') ? 'dark' : 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    localStorage.setItem('codecraft_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isDark = theme === 'dark';

  // ---------------------------------------------------------------------------
  // 2. Interactive States
  // ---------------------------------------------------------------------------
  const [selectedTier, setSelectedTier] = useState(1);
  const [specView, setSpecView] = useState('lore'); // 'lore' | 'spec'
  const [codeMode, setCodeMode] = useState('starter'); // 'starter' | 'solution'
  const [copiedInput, setCopiedInput] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [diagnosticTimestamp, setDiagnosticTimestamp] = useState('0.024s');
  const [toastMessage, setToastMessage] = useState(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleCopyInput = (val) => {
    navigator.clipboard?.writeText(val);
    setCopiedInput(true);
    triggerToast(`Sample input "${val}" copied to clipboard`);
    setTimeout(() => setCopiedInput(false), 2000);
  };

  const handleRunDiagnostics = () => {
    setIsExecuting(true);
    setTimeout(() => {
      setIsExecuting(false);
      setDiagnosticTimestamp('0.024s');
      triggerToast('Judge0 Execution Complete: 2/2 Test Cases Verified (0.024s)');
    }, 550);
  };

  // ---------------------------------------------------------------------------
  // 3. Difficulty Tiers Data
  // ---------------------------------------------------------------------------
  const difficultyTiers = [
    {
      id: 1,
      tier: 'Tier 1',
      title: 'Novice',
      focus: 'Conditionals & Math',
      badge: 'ACTIVE // LVL 1',
      unlocked: true,
      questCount: '8 Quests',
      description: 'Foundational syntax, edge-case thresholds, and multi-branch decision gates.',
    },
    {
      id: 2,
      tier: 'Tier 2',
      title: 'Apprentice',
      focus: 'Loops & Strings',
      badge: 'UNLOCKED // LVL 3',
      unlocked: true,
      questCount: '12 Quests',
      description: 'Iterative state machines, two-pointer string parsing, and array transformations.',
    },
    {
      id: 3,
      tier: 'Tier 3',
      title: 'Warrior',
      focus: 'Stacks & Hash Maps',
      badge: 'LOCKED // LVL 5',
      unlocked: false,
      questCount: '16 Quests',
      description: 'Monotonic stack parsing, amortized O(1) dictionary lookups, and graph traversals.',
    },
    {
      id: 4,
      tier: 'Tier 4',
      title: 'Archmage',
      focus: 'Sliding Window & Recursion',
      badge: 'LOCKED // LVL 8',
      unlocked: false,
      questCount: '20 Quests',
      description: 'Dynamic programming, memoized decision trees, and variable-length window bounds.',
    },
  ];

  // ---------------------------------------------------------------------------
  // 4. Code Workspace Snippets
  // ---------------------------------------------------------------------------
  const starterCode = [
    { num: 1, text: 'import sys' },
    { num: 2, text: '' },
    { num: 3, text: 'def solve():' },
    { num: 4, text: '    raw = sys.stdin.read().strip()' },
    { num: 5, text: '    if not raw:' },
    { num: 6, text: '        return' },
    { num: 7, text: '    b = int(raw)' },
    { num: 8, text: '    # Write your battery power management logic here:' },
    { num: 9, text: '    # Output "Ultra Low Power" if b < 20' },
    { num: 10, text: '    # Output "Normal" if 20 <= b <= 80' },
    { num: 11, text: '    # Output "Full Juice" if b > 80' },
    { num: 12, text: '    pass' },
    { num: 13, text: '' },
    { num: 14, text: "if __name__ == '__main__':" },
    { num: 15, text: '    solve()' },
  ];

  const solvedCode = [
    { num: 1, text: 'import sys' },
    { num: 2, text: '' },
    { num: 3, text: 'def solve():' },
    { num: 4, text: '    raw = sys.stdin.read().strip()' },
    { num: 5, text: '    if not raw:' },
    { num: 6, text: '        return' },
    { num: 7, text: '    b = int(raw)' },
    { num: 8, text: '    # Dynamic threshold power governor' },
    { num: 9, text: '    if b < 20:' },
    { num: 10, text: '        print("Ultra Low Power")' },
    { num: 11, text: '    elif b <= 80:' },
    { num: 12, text: '        print("Normal")' },
    { num: 13, text: '    else:' },
    { num: 14, text: '        print("Full Juice")' },
    { num: 15, text: '' },
    { num: 16, text: "if __name__ == '__main__':" },
    { num: 17, text: '    solve()' },
  ];

  const activeLines = codeMode === 'starter' ? starterCode : solvedCode;

  // Realistic syntax token highlighter
  const renderHighlightedLine = (line) => {
    if (!line) return <span>&nbsp;</span>;
    if (line.trim().startsWith('#')) {
      return <span className="text-slate-500 italic select-none">{line}</span>;
    }

    const tokens = line.split(/(\s+|[:(),.'"]|==|<=|>=|<|>)/g);
    return (
      <span>
        {tokens.map((token, idx) => {
          if (!token) return null;
          if (['import', 'def', 'if', 'elif', 'else', 'return', 'pass'].includes(token)) {
            return (
              <span key={idx} className="text-purple-400 font-semibold">
                {token}
              </span>
            );
          }
          if (['print', 'int', 'sys', 'stdin', 'read', 'strip'].includes(token)) {
            return (
              <span key={idx} className="text-sky-400">
                {token}
              </span>
            );
          }
          if (token.startsWith('"') || token.endsWith('"') || token === "'__main__'") {
            return (
              <span key={idx} className="text-[#10b981]">
                {token}
              </span>
            );
          }
          if (/^\d+$/.test(token)) {
            return (
              <span key={idx} className="text-[#f59e0b]">
                {token}
              </span>
            );
          }
          if (['solve', '__name__'].includes(token)) {
            return (
              <span key={idx} className="text-indigo-300">
                {token}
              </span>
            );
          }
          return <span key={idx}>{token}</span>;
        })}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0c0d0e] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 selection:bg-[#10b981]/25 selection:text-[#10b981]">
      {/* Toast Feedback Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#12141c] text-white border border-[#222634] shadow-[0_12px_32px_rgba(0,0,0,0.6)] animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
          <span className="text-xs font-mono font-medium">{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          2. HEADER & VITAL STATISTICS BAR (Persistent Sticky Glassmorphic Nav)
      ========================================================================== */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-[#0c0d0e]/85 border-b border-slate-200/90 dark:border-[#222634] px-4 lg:px-8 py-2.5 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* 1. Brand Logo: The "Hilt & Brackets" Crest */}
          <Link to="/" className="flex items-center gap-3 group select-none shrink-0">
            <div className="relative w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] flex items-center justify-center transition-all duration-200 group-hover:scale-105 group-hover:border-[#10b981]/60 group-hover:shadow-[0_0_16px_rgba(16,185,129,0.3)] shrink-0 overflow-hidden">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6 transform transition-transform duration-200 group-hover:rotate-1"
              >
                <defs>
                  {/* Cyber Emerald Gradient for Code Brackets */}
                  <linearGradient id="crestHiltEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>

                  {/* Electric Amber Gradient for Energy Slash Blade */}
                  <linearGradient id="crestHiltAmber" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>

                  <filter id="crestGlowFilter" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Left Code Bracket < */}
                <path
                  d="M10.5 9L5 16L10.5 23"
                  stroke="url(#crestHiltEmerald)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Right Code Bracket > */}
                <path
                  d="M21.5 9L27 16L21.5 23"
                  stroke="url(#crestHiltEmerald)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Diagonal Energy Blade Slash / */}
                <path
                  d="M22.5 6.5L9.5 25.5"
                  stroke="url(#crestHiltAmber)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />

                {/* Crossguard Hilt Element */}
                <path
                  d="M12.8 12.8L19.2 19.2"
                  stroke="url(#crestHiltAmber)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.9"
                />

                {/* Center Spark Element */}
                <circle
                  cx="16"
                  cy="16"
                  r="2.2"
                  fill="#fbbf24"
                  filter="url(#crestGlowFilter)"
                />
                <circle cx="16" cy="16" r="0.9" fill="#ffffff" />
              </svg>
            </div>

            {/* Brand Typography & LVL // RUNNER Subtitle Tag */}
            <div className="flex flex-col justify-center leading-tight">
              <div className="flex items-center gap-0.5">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                  Code<span className="text-[#10b981]">Craft</span>
                </span>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#10b981] font-semibold">
                LVL // RUNNER
              </span>
            </div>
          </Link>

          {/* 2. User Vital Statistics */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            {/* Level & XP Progress Pill */}
            <div className="flex items-center gap-3 bg-slate-100/90 dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] px-3 py-1.5 rounded-xl shadow-sm">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                <Zap className="w-3.5 h-3.5 text-[#10b981] fill-[#10b981]/25" />
                <span>LVL 1</span>
              </div>

              {/* Numerical XP & Emerald Progress Bar */}
              <div className="hidden sm:flex flex-col gap-1 w-24 md:w-32">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  <span className="font-medium">XP</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">45 / 100 XP</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-[#1a1d27] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-[#10b981] shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all duration-500"
                    style={{ width: '45%' }}
                  />
                </div>
              </div>
            </div>

            {/* Streak Counter Badge */}
            <div className="flex items-center gap-1.5 bg-[#f59e0b]/10 border border-[#f59e0b]/30 px-3 py-1.5 rounded-xl font-mono text-xs font-bold text-[#f59e0b] shadow-sm">
              <Flame className="w-4 h-4 fill-[#f59e0b] text-[#f59e0b] animate-pulse" />
              <span>3 DAYS</span>
            </div>

            {/* Theme Switcher Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              className="p-2 rounded-xl border border-slate-200 dark:border-[#222634] bg-white dark:bg-[#12141c] text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#f59e0b] transition-transform rotate-0 hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700 transition-transform -rotate-12 hover:rotate-0" />
              )}
            </button>

            {/* User Profile Avatar with Online Status */}
            <div
              onClick={() => navigate('/profile')}
              title="Neo Runner (LVL 1)"
              className="relative group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500/25 to-teal-500/10 border border-[#10b981]/40 flex items-center justify-center text-xs font-mono font-bold text-[#10b981] shadow-sm transition-transform group-hover:scale-105">
                CC
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#10b981] rounded-full ring-2 ring-white dark:ring-[#0c0d0e] animate-pulse" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Page Layout */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 md:py-12 space-y-12">
        {/* =========================================================================
            3. HERO QUEST ARC BANNER
        ========================================================================== */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-[#222634] bg-gradient-to-b from-white via-slate-50/50 to-slate-100/50 dark:from-[#12141c] dark:via-[#0f1118] dark:to-[#0c0d0e] p-6 sm:p-10 md:p-12 shadow-sm dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          {/* Subtle Ambient Backdrops */}
          <div className="absolute top-0 right-0 -mr-28 -mt-28 w-96 h-96 bg-[#10b981]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 -mb-28 w-80 h-80 bg-[#f59e0b]/5 rounded-full blur-3xl pointer-events-none" />

          {/* Telemetry Tag Chip */}
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              <CircleDot className="w-3 h-3 text-[#10b981] animate-ping" />
              <span>TACTICAL MISSION HUB // SEASON 01</span>
            </span>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-[#151618] border border-slate-200 dark:border-[#222634]">
              <Server className="w-3 h-3 text-[#10b981]" />
              <span>JUDGE0 SANDBOX: 0.024s LATENCY</span>
            </span>
          </div>

          {/* Core Hero Heading */}
          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Master DSA Through{' '}
              <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-[#10b981] bg-clip-text text-transparent">
                Tactical Quests
              </span>
            </h1>

            {/* Subtitle Explaining Core Loop */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              Translate LeetCode-style algorithmic challenges into engaging tactical missions.
              Write production code, verify instantly against Judge0 unit test suites, unlock
              tier progression, earn XP rewards, and cement daily streaks.
            </p>
          </div>

          {/* Quick Action CTAs */}
          <div className="flex flex-wrap items-center gap-3.5 pt-6 sm:pt-8">
            {/* Primary Emerald Button */}
            <button
              type="button"
              onClick={() => navigate('/codecraft')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm bg-[#10b981] hover:bg-emerald-400 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.35)] hover:shadow-[0_0_35px_rgba(16,185,129,0.5)] transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>Resume Quest</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            {/* Bordered Secondary Button */}
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-medium text-sm border border-slate-300 dark:border-[#222634] bg-white/70 dark:bg-[#12141c]/80 hover:border-[#10b981]/50 hover:bg-emerald-500/5 text-slate-800 dark:text-slate-200 transition-all duration-200 active:scale-95 cursor-pointer shadow-sm"
            >
              <Layers className="w-4 h-4 text-[#10b981]" />
              <span>View Skill Tree</span>
            </button>

            {/* Live Stats Telemetry */}
            <div className="hidden lg:flex items-center gap-4 ml-auto font-mono text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">1,428</span> Coders Online
              </div>
              <div className="h-3 w-px bg-slate-300 dark:bg-[#222634]" />
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">94.2%</span> First-Pass Rate
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. DIFFICULTY TIER SELECTOR TABS
        ========================================================================== */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#10b981]" />
              <span>PROGRESSION DIFFICULTY TIERS</span>
            </h2>
            <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
              CURRENT TIER: 01 // NOVICE
            </span>
          </div>

          {/* Horizontal Segmented Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-1.5 rounded-2xl bg-slate-100/90 dark:bg-[#12141c] border border-slate-200 dark:border-[#222634]">
            {difficultyTiers.map((t) => {
              const isActive = selectedTier === t.id;
              const isLocked = !t.unlocked;

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    if (isLocked) {
                      triggerToast(`🔒 ${t.title} is locked. Complete Tier ${t.id - 1} to unlock.`);
                    } else {
                      setSelectedTier(t.id);
                    }
                  }}
                  className={`relative p-3.5 rounded-xl text-left transition-all duration-200 cursor-pointer flex flex-col justify-between border ${
                    isActive
                      ? 'bg-white dark:bg-[#181a24] border-[#10b981]/70 shadow-[0_0_15px_rgba(16,185,129,0.18)] ring-1 ring-[#10b981]/40'
                      : isLocked
                      ? 'bg-transparent border-transparent opacity-60 hover:opacity-85 hover:bg-slate-200/50 dark:hover:bg-[#161822]'
                      : 'bg-transparent border-transparent hover:bg-white/60 dark:hover:bg-[#161822] hover:border-slate-300 dark:hover:border-[#2a2f3f]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                          : isLocked
                          ? 'bg-slate-200 dark:bg-[#1d202b] text-slate-500 border border-slate-300 dark:border-[#272b38]'
                          : 'bg-slate-200/80 dark:bg-[#1d202b] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {t.tier}
                    </span>

                    {isLocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5 text-[#10b981]" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900 dark:text-white">
                      <span>{t.title}</span>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />}
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {t.focus}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* =========================================================================
            5. INTERACTIVE PROBLEM ARENA (Split-Screen Workspace)
        ========================================================================== */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#10b981]" />
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
                TACTICAL PROBLEM ARENA // PREVIEW
              </h2>
            </div>
            <span className="text-xs font-mono text-[#10b981] font-semibold">
              QUEST ID: #01
            </span>
          </div>

          {/* Two-Column Responsive Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* -----------------------------------------------------------------
                LEFT COLUMN: Dual Specification Card
            ------------------------------------------------------------------ */}
            <div className="lg:col-span-5 flex flex-col rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] shadow-sm overflow-hidden">
              {/* Header with Quest ID & DSA Category Tag */}
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#222634] bg-slate-50/70 dark:bg-[#151722]/50">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                    QUEST #01
                  </span>
                  <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-slate-200/80 dark:bg-[#1e2230] text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-[#2c3144]">
                    Conditionals & Thresholds
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                  The Battery Saver Mode
                </h3>
              </div>

              {/* Dual-View Switcher: Segmented Toggle */}
              <div className="px-4 sm:px-5 pt-4">
                <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634]">
                  <button
                    type="button"
                    onClick={() => setSpecView('lore')}
                    className={`py-2 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      specView === 'lore'
                        ? 'bg-white dark:bg-[#181a24] text-emerald-600 dark:text-emerald-400 shadow-sm border border-slate-200 dark:border-[#2e3347]'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Story Lore</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSpecView('spec')}
                    className={`py-2 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      specView === 'spec'
                        ? 'bg-white dark:bg-[#181a24] text-emerald-600 dark:text-emerald-400 shadow-sm border border-slate-200 dark:border-[#2e3347]'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>Interview Spec</span>
                  </button>
                </div>
              </div>

              {/* Specification Content Area */}
              <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm leading-relaxed flex-1">
                {specView === 'lore' ? (
                  /* Gen-Z / Tactical Contextual Narrative */
                  <div className="space-y-3.5 text-slate-600 dark:text-slate-300">
                    <p>
                      Your tactical rig is on its last breath during an intense nighttime server raid.
                      Auxiliary power is rapidly draining, and the onboard battery regulator needs a
                      lightning-fast firmware governor.
                    </p>
                    <p>
                      Given an integer battery percentage <code className="font-mono text-emerald-600 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#181a24] border border-slate-200 dark:border-[#222634]">B</code> (from 0 to 100), implement the governor:
                    </p>
                    <ul className="space-y-2 list-none font-mono text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0c0d0e]/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-[#222634]">
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <span><strong className="text-amber-500">B &lt; 20</strong>: Output <code className="text-[#10b981] font-bold">&quot;Ultra Low Power&quot;</code></span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-sky-400" />
                        <span><strong className="text-sky-400">20 &le; B &le; 80</strong>: Output <code className="text-[#10b981] font-bold">&quot;Normal&quot;</code></span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                        <span><strong className="text-[#10b981]">B &gt; 80</strong>: Output <code className="text-[#10b981] font-bold">&quot;Full Juice&quot;</code></span>
                      </li>
                    </ul>
                  </div>
                ) : (
                  /* Formal Interview Spec */
                  <div className="space-y-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white uppercase tracking-wider block mb-1">
                        Problem Statement:
                      </span>
                      <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-normal">
                        Given a single integer <code className="text-[#10b981] font-mono font-bold">B</code> denoting
                        battery percentage, return the corresponding power profile string.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634]">
                        <span className="text-[10px] text-slate-400 uppercase block">Input Format</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">Integer B (0 &le; B &le; 100)</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634]">
                        <span className="text-[10px] text-slate-400 uppercase block">Complexity</span>
                        <span className="font-bold text-[#10b981] text-xs">&Omicron;(1) Time &bull; &Omicron;(1) Space</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634]">
                      <span className="text-[10px] text-slate-400 uppercase block">Constraints</span>
                      <span className="text-slate-700 dark:text-slate-300 text-xs">
                        0 &le; B &le; 100 &bull; Time limit: 1.0s &bull; Memory limit: 256MB
                      </span>
                    </div>
                  </div>
                )}

                {/* Public Sample Test Case Card */}
                <div className="rounded-xl border border-slate-200 dark:border-[#222634] bg-slate-50/70 dark:bg-[#0c0d0e] p-3.5 space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <span className="uppercase tracking-wider font-semibold">PUBLIC TEST CASE</span>
                    <button
                      type="button"
                      onClick={() => handleCopyInput('14')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                    >
                      {copiedInput ? (
                        <>
                          <Check className="w-3 h-3 text-[#10b981]" />
                          <span className="text-[#10b981]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Input</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634]">
                      <span className="text-[10px] text-slate-400 block">Sample Input</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">14</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634]">
                      <span className="text-[10px] text-slate-400 block">Expected Output</span>
                      <span className="font-bold text-[#f59e0b] text-xs sm:text-sm truncate block">
                        &quot;Ultra Low Power&quot;
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Reward Indicators */}
              <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-[#222634] bg-slate-50/70 dark:bg-[#151722]/50 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  {/* +50 XP Reward */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#10b981]/10 border border-[#10b981]/30 text-[#10b981] font-mono text-xs font-bold shadow-sm">
                    <Zap className="w-3.5 h-3.5 fill-[#10b981]" />
                    <span>+50 XP</span>
                  </div>

                  {/* +10 Coins Reward */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f59e0b]/10 border border-[#f59e0b]/30 text-[#f59e0b] font-mono text-xs font-bold shadow-sm">
                    <Coins className="w-3.5 h-3.5" />
                    <span>+10 Coins</span>
                  </div>
                </div>

                {/* Anti-Farm Gated Badge */}
                <div
                  title="First-clear reward pool only. Repeat clears do not farm duplicate XP."
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-200/70 dark:bg-[#1c202d] text-slate-600 dark:text-slate-400 font-mono text-[11px] border border-slate-300 dark:border-[#2b3145]"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
                  <span>Anti-Farm Gated</span>
                </div>
              </div>
            </div>

            {/* -----------------------------------------------------------------
                RIGHT COLUMN: Monaco Code Workspace & Test Diagnostics
            ------------------------------------------------------------------ */}
            <div className="lg:col-span-7 flex flex-col rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] shadow-sm overflow-hidden">
              {/* Window Frame Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-[#222634] bg-slate-100/80 dark:bg-[#151722]">
                {/* Terminal Status Dots (Red, Yellow, Green) */}
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm" />
                  <div className="w-3 h-3 rounded-full bg-[#f59e0b] shadow-sm" />
                  <div className="w-3 h-3 rounded-full bg-[#10b981] shadow-sm" />
                  <span className="ml-2 font-mono text-xs text-slate-500 dark:text-slate-400 font-medium">
                    battery_governor.py
                  </span>
                </div>

                {/* Active Language Tag */}
                <div className="flex items-center gap-2 font-mono text-xs">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] text-slate-700 dark:text-slate-300 shadow-sm">
                    <Code2 className="w-3.5 h-3.5 text-sky-400" />
                    <span>Python 3 - Judge0 API</span>
                  </div>

                  {/* Starter vs Solution Preview Toggle */}
                  <button
                    type="button"
                    onClick={() => setCodeMode(codeMode === 'starter' ? 'solution' : 'starter')}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-[#222634] hover:border-[#10b981]/50 text-slate-600 dark:text-slate-400 hover:text-[#10b981] transition cursor-pointer"
                  >
                    {codeMode === 'starter' ? 'Show Solved' : 'Show Starter'}
                  </button>
                </div>
              </div>

              {/* Read-Only Starter Code Boilerplate Preview */}
              <div className="relative font-mono text-xs p-4 bg-slate-900 text-slate-200 dark:bg-[#0c0d0e] dark:text-slate-200 overflow-x-auto min-h-[300px]">
                {/* Watermark Label */}
                <div className="absolute top-3 right-4 text-[10px] font-mono uppercase tracking-widest text-slate-500 select-none pointer-events-none">
                  READ-ONLY BOILERPLATE PREVIEW
                </div>

                <pre className="space-y-0.5 leading-relaxed">
                  {activeLines.map((line) => (
                    <div
                      key={line.num}
                      className="flex hover:bg-slate-800/40 dark:hover:bg-[#161822]/60 px-1 -mx-1 rounded"
                    >
                      <span className="w-8 select-none text-slate-600 dark:text-slate-600 text-right pr-4 shrink-0">
                        {line.num}
                      </span>
                      <span className="flex-1 whitespace-pre">{renderHighlightedLine(line.text)}</span>
                    </div>
                  ))}
                </pre>
              </div>

              {/* Live Execution Diagnostics Panel */}
              <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-[#222634] bg-slate-50/70 dark:bg-[#151722]/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#10b981]/10 border border-[#10b981]/30 text-[#10b981] font-mono text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981]" />
                      <span>{isExecuting ? 'COMPILING VIA JUDGE0...' : 'VERDICT: ACCEPTED // 200 OK'}</span>
                    </span>

                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-[#1f2331] text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{diagnosticTimestamp}</span>
                    </span>
                  </div>

                  {/* Run Test Diagnostics Simulation Button */}
                  <button
                    type="button"
                    onClick={handleRunDiagnostics}
                    disabled={isExecuting}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-xs font-semibold border border-slate-300 dark:border-[#2b3145] hover:border-[#10b981] text-slate-700 dark:text-slate-300 hover:text-[#10b981] transition cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${isExecuting ? 'animate-spin text-[#10b981]' : ''}`} />
                    <span>{isExecuting ? 'Executing...' : 'Run Diagnostics'}</span>
                  </button>
                </div>

                {/* Diagnostics Status Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-xs">
                  {/* Passed Case Duration */}
                  <div className="p-3 rounded-xl bg-white dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] space-y-1">
                    <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
                      <span>Duration</span>
                      <Clock className="w-3 h-3 text-[#10b981]" />
                    </div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {diagnosticTimestamp}
                    </div>
                  </div>

                  {/* Hidden Test Suite Verification Status */}
                  <div className="p-3 rounded-xl bg-white dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] space-y-1">
                    <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
                      <span>Hidden Tests</span>
                      <ShieldCheck className="w-3 h-3 text-[#10b981]" />
                    </div>
                    <div className="text-sm font-bold text-[#10b981]">
                      2/2 Verified
                    </div>
                  </div>

                  {/* Memory Peak Usage */}
                  <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-white dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] space-y-1">
                    <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
                      <span>Memory Peak</span>
                      <Cpu className="w-3 h-3 text-sky-400" />
                    </div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      14.2 MB
                    </div>
                  </div>
                </div>

                {/* Test Suite Item Breakdown */}
                <div className="pt-1 space-y-1.5 font-mono text-[11px]">
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0c0d0e] border border-slate-200/80 dark:border-[#1e2230]">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                      <span className="text-slate-500">Case 1 (B=14):</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">&quot;Ultra Low Power&quot;</span>
                    </div>
                    <span className="text-[#10b981] font-bold">PASS (0.012s)</span>
                  </div>

                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0c0d0e] border border-slate-200/80 dark:border-[#1e2230]">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                      <span className="text-slate-500">Case 2 (B=50):</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">&quot;Normal&quot;</span>
                    </div>
                    <span className="text-[#10b981] font-bold">PASS (0.012s)</span>
                  </div>
                </div>
              </div>

              {/* Bottom Launch CTA Button */}
              <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-[#222634] bg-slate-100/60 dark:bg-[#12141c]">
                <button
                  type="button"
                  onClick={() => navigate('/codecraft')}
                  className="w-full group flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl font-bold text-sm bg-[#10b981] hover:bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all duration-200 cursor-pointer active:scale-[0.98]"
                >
                  <span>Enter Code Arena</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Tactile Developer Footer */}
      <footer className="max-w-7xl mx-auto px-4 lg:px-8 py-8 border-t border-slate-200 dark:border-[#222634] flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#10b981]" />
          <span>CodeCraft v2.4 // Gamified DSA Engineering Platform</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Judge0 Runtime</span>
          <span>&bull;</span>
          <span>Linear-Grade Aesthetics</span>
          <span>&bull;</span>
          <span>Tactile Systems</span>
        </div>
      </footer>
    </div>
  );
};

export default HeroHome;
