import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { progressAPI, challengesAPI, questionsAPI, usersAPI } from '../services/api';
import {
  Binary,
  Lock,
  Unlock,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Layers,
  Cpu,
  Brain,
  Sparkles,
  GitFork,
  BookOpen,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Code2,
  Terminal,
  Globe,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

const LANGUAGE_ICONS = {
  Python: Terminal,
  C: Binary,
  'C++': Cpu,
};

export const DSAPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progression, setProgression] = useState(null);
  const [dsaQuestions, setDsaQuestions] = useState([]);

  useEffect(() => {
    loadDSAData();
  }, []);

  const loadDSAData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch user progression & skill gating
      try {
        const progRes = await usersAPI.getProgression();
        if (progRes.data?.progression) {
          setProgression(progRes.data.progression);
        }
      } catch (pErr) {
        // Fallback to analytics
        const progRes = await progressAPI.getAnalytics().catch(() => ({ data: null }));
        if (progRes?.data?.progression) {
          setProgression(progRes.data.progression);
        }
      }

      // 2. Fetch DSA challenges from questionsAPI and challengesAPI concurrently
      const [questRes, chalRes] = await Promise.allSettled([
        questionsAPI.getAll({ isDSA: true }),
        challengesAPI.getAll({ isDSA: true }),
      ]);

      const seen = new Set();
      const combined = [];

      if (questRes.status === 'fulfilled' && questRes.value.data?.questions) {
        questRes.value.data.questions.forEach((q) => {
          const key = String(q._id || q.title).toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            combined.push(q);
          }
        });
      }

      if (chalRes.status === 'fulfilled' && chalRes.value.data?.challenges) {
        chalRes.value.data.challenges.forEach((c) => {
          const key = String(c._id || c.title).toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            combined.push(c);
          }
        });
      }

      setDsaQuestions(combined);
    } catch (err) {
      console.error('[DSAPage] Failed to load DSA challenges:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load DSA challenges. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-sm font-mono text-neutral-500">Checking DSA progression credentials...</p>
      </div>
    );
  }

  const isUnlocked = progression?.dsaUnlocked || false;
  const selectedLevel = progression?.selectedLevel || 'Beginner';
  const requiredDifficulty = progression?.requiredDifficulty || 'Easy';
  const requiredCount = progression?.requiredCount || 10;
  const completedCount = progression?.completedCount || 0;
  const remainingCount = progression?.remainingCount || Math.max(0, requiredCount - completedCount);
  const progressPct = Math.min(100, Math.round((completedCount / requiredCount) * 100));
  const languageStatus = progression?.languageStatus || {};

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-[#222634]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Algorithmic Track
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
            <Binary className="w-7 h-7 text-purple-500" />
            <span>Data Structures & Algorithms</span>
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">
            Master linear & non-linear structures, recursive recurrence relations, divide-and-conquer, and dynamic programming across Python, C, and C++.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold ${
              isUnlocked
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
            }`}
          >
            {isUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{isUnlocked ? 'DSA UNLOCKED' : 'DSA LOCKED'}</span>
          </span>
        </div>
      </div>

      {/* If DSA is Locked, display high-contrast gating banner */}
      {!isUnlocked ? (
        <div className="p-8 sm:p-12 rounded-3xl bg-neutral-900 text-white border border-neutral-800 space-y-6 text-center max-w-2xl mx-auto shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Data Structures & Algorithms is Locked</h2>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-lg mx-auto leading-relaxed">
              To ensure algorithmic mastery, individual developers calibrate their skills before unlocking DSA. You are currently on the <strong className="text-white">{selectedLevel} Track</strong>.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-neutral-950/80 border border-neutral-800 space-y-3 text-left">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-neutral-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{selectedLevel} Qualifying Requirement:</span>
              </span>
              <span className="text-amber-400 font-bold">
                {completedCount} / {requiredCount} {requiredDifficulty} Solved ({progressPct}%)
              </span>
            </div>
            <div className="w-full bg-neutral-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-amber-500 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(5, progressPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-neutral-400">
              Solve {remainingCount} more unique {requiredDifficulty} questions with verified server-side test completion to unlock DSA.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to={`/practice?difficulty=${requiredDifficulty}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-lg w-full sm:w-auto justify-center"
            >
              <span>Practice {requiredDifficulty} Problems Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/choose-language"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-semibold text-xs transition border border-neutral-700 w-full sm:w-auto justify-center"
            >
              <span>Change Skill Level</span>
            </Link>
          </div>
        </div>
      ) : (
        /* If DSA is Unlocked, show complete curriculum + Language DSA status */
        <div className="space-y-8 animate-in fade-in">
          {/* Unlock Congratulation Pill */}
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  Skill Requirement Satisfied ({selectedLevel} Track)!
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  Global DSA access is active. Complete each language's core roadmap to unlock that language's dedicated DSA curriculum.
                </p>
              </div>
            </div>
          </div>

          {/* Three Language Dedicated DSA Status Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <Code2 className="w-5 h-5 text-purple-500" />
                <span>Language-Specific Dedicated DSA Tracks</span>
              </h2>
              <span className="text-xs font-mono text-neutral-500">
                Requires Language Roadmap Completion
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {['Python', 'C', 'C++'].map((lang) => {
                const info = languageStatus[lang] || {};
                const LangIcon = LANGUAGE_ICONS[lang] || Code2;
                const canAccessLangDSA = info.canAccessDSA;
                const completedCore = info.completed;

                return (
                  <div
                    key={lang}
                    className={`p-4 rounded-2xl border transition flex flex-col justify-between space-y-3 ${
                      canAccessLangDSA
                        ? 'bg-purple-500/5 dark:bg-purple-500/10 border-purple-500/30 shadow-sm'
                        : 'bg-white dark:bg-[#12141c] border-neutral-200 dark:border-[#222634]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <LangIcon className="w-4 h-4 text-purple-500" />
                          <span className="font-mono font-bold text-sm text-neutral-900 dark:text-neutral-100">
                            {lang}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold ${
                            canAccessLangDSA
                              ? 'bg-purple-500/20 text-purple-600 dark:text-purple-400'
                              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
                          }`}
                        >
                          {canAccessLangDSA ? 'DSA Ready' : 'Roadmap Locked'}
                        </span>
                      </div>

                      <div className="text-[11px] text-neutral-500 space-y-1">
                        <div className="flex justify-between font-mono">
                          <span>Roadmap:</span>
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            {info.completedTopics || 0} / {info.totalTopics || 0} ({info.percentage || 0}%)
                          </span>
                        </div>
                        <p className="text-[10px] leading-tight text-neutral-400">
                          {canAccessLangDSA
                            ? '6 Modules available in this language'
                            : 'Complete all core stages to unlock DSA'}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/roadmap?lang=${encodeURIComponent(lang)}`}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                        canAccessLangDSA
                          ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-sm'
                          : 'bg-neutral-100 dark:bg-[#1a1d28] hover:bg-neutral-200 dark:hover:bg-[#222634] text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      <span>{canAccessLangDSA ? 'Open DSA' : 'Continue Roadmap'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          {/* DSA Curriculum Modules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Module 1: Data Structures */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-[#1a1d28]">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-500" />
                  <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                    Linear & Non-Linear Structures
                  </h2>
                </div>
              </div>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Understand physical memory layout, pointers, node traversal, balanced search trees, and heap structures.
              </p>

              <div className="space-y-2">
                {[
                  { name: 'Arrays & Strings', desc: 'Contiguous layouts, 2-pointer & sliding window patterns' },
                  { name: 'Linked Lists', desc: 'Pointer chaining, in-place reversal, cycle detection' },
                  { name: 'Stacks & Queues', desc: 'LIFO & FIFO buffering, monotonic stacks' },
                  { name: 'Trees & Graphs', desc: 'Hierarchical node traversals, BFS, DFS, and adjacency lists' },
                ].map((item, i) => (
                  <div key={i} className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-neutral-100 block">{item.name}</span>
                      <span className="text-[11px] text-neutral-500">{item.desc}</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400">
                      Core DSA
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Module 2: Algorithms & Dynamic Programming */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-[#1a1d28]">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-purple-500" />
                  <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                    Algorithmic Paradigms
                  </h2>
                </div>
              </div>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Formulate recurrences, analyze Big-O time and space bounds, and eliminate redundant subproblem evaluation.
              </p>

              <div className="space-y-2">
                {[
                  { name: 'Searching & Sorting', desc: 'Logarithmic search space halving and divide-and-conquer' },
                  { name: 'Recursion', desc: 'Call stack frames and inductive recurrence formulas' },
                  { name: 'Graph BFS & DFS', desc: 'Network traversals and shortest paths' },
                  { name: 'Dynamic Programming', desc: 'State reduction, memoization, and optimal substructure' },
                ].map((item, i) => (
                  <div key={i} className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-neutral-100 block">{item.name}</span>
                      <span className="text-[11px] text-neutral-500">{item.desc}</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400">
                      Core DSA
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DSA Challenges Section */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-[#1a1d28]">
              <div>
                <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                  DSA Challenges Bank
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Real algorithmic challenges to master data structures, search algorithms, and dynamic programming.
                </p>
              </div>
              <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                {dsaQuestions.length} Problem{dsaQuestions.length === 1 ? '' : 's'} Available
              </span>
            </div>

            {/* Error State */}
            {error && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-rose-700 dark:text-rose-400">
                      Error Loading DSA Challenges
                    </h4>
                    <p className="text-[11px] text-rose-600/80 dark:text-rose-300/80">
                      {error}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={loadDSAData}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {/* Empty State */}
            {!error && dsaQuestions.length === 0 && (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-[#1a1d28] border border-neutral-200 dark:border-[#222634] flex items-center justify-center mx-auto text-neutral-400">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  No DSA Challenges Found
                </h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  Algorithmic problems are currently being calibrated. Please reload or check back soon.
                </p>
                <button
                  type="button"
                  onClick={loadDSAData}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Challenge Bank</span>
                </button>
              </div>
            )}

            {/* Challenge List */}
            {dsaQuestions.length > 0 && (
              <div className="divide-y divide-neutral-100 dark:divide-[#1a1d28]">
                {dsaQuestions.map((q) => {
                  const targetUrl = q.difficulty === 'Hard'
                    ? `/understand-solve/${q._id}`
                    : `/quest/${q._id}`;
                  const topicName = q.category || q.topic || 'DSA';
                  const descriptionText = q.description || q.problemStatement || q.storyLore || '';

                  return (
                    <div
                      key={q._id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/50 dark:hover:bg-[#151722]/50 p-2.5 rounded-xl transition"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0">
                        {q.isSolved ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 sm:mt-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-neutral-300 dark:border-neutral-700 shrink-0 mt-0.5 sm:mt-0" />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={targetUrl}
                              className="text-sm font-bold text-neutral-900 dark:text-neutral-100 hover:text-emerald-500 transition truncate"
                            >
                              {q.title}
                            </Link>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 font-medium">
                              {topicName}
                            </span>
                          </div>
                          {descriptionText && (
                            <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                              {descriptionText}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            q.difficulty === 'Easy'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : q.difficulty === 'Medium'
                              ? 'bg-amber-500/10 text-amber-500'
                              : 'bg-rose-500/10 text-rose-500'
                          }`}
                        >
                          {q.difficulty}
                        </span>

                        {q.difficulty === 'Hard' ? (
                          <div className="flex items-center gap-1.5">
                            <Link
                              to={`/quest/${q._id}`}
                              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 dark:bg-[#1a1d28] dark:hover:bg-[#25272c] text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-[#26272b] transition flex items-center gap-1"
                              title="Solve in Standard Code Arena IDE"
                            >
                              <Code2 className="w-3.5 h-3.5 text-emerald-500" />
                              <span>Arena</span>
                            </Link>
                            <Link
                              to={`/understand-solve/${q._id}`}
                              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-1 shadow-sm"
                              title="Step-by-step cognitive scaffolding"
                            >
                              <Brain className="w-3.5 h-3.5" />
                              <span>Cognitive Mode</span>
                            </Link>
                          </div>
                        ) : (
                          <Link
                            to={`/quest/${q._id}`}
                            className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center gap-1 shadow-sm"
                          >
                            <span>Solve</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DSAPage;
