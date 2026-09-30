import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { progressAPI, questionsAPI } from '../services/api';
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
} from 'lucide-react';

export const DSAPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [dsaQuestions, setDsaQuestions] = useState([]);

  useEffect(() => {
    loadDSAData();
  }, []);

  const loadDSAData = async () => {
    setLoading(true);
    try {
      const [progRes, questRes] = await Promise.all([
        progressAPI.getAnalytics().catch(() => ({ data: null })),
        questionsAPI.getAll({ isDSA: true }).catch(() => ({ data: { questions: [] } })),
      ]);

      if (progRes.data) {
        setAnalytics(progRes.data);
      }
      if (questRes.data?.questions) {
        setDsaQuestions(questRes.data.questions);
      }
    } catch (err) {
      console.error('Failed to load DSA page:', err);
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

  const isUnlocked = analytics?.dsaUnlocked || false;
  const fundamentalsSolved = analytics?.fundamentalsSolved || 0;
  const requiredSolved = 5;
  const progressPct = Math.min(100, Math.round((fundamentalsSolved / requiredSolved) * 100));

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-[#222634]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Advanced Curriculum
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
            <Binary className="w-7 h-7 text-purple-500" />
            <span>Data Structures & Algorithms</span>
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">
            Master non-linear memory layouts, algorithmic paradigms, time-space complexity optimization, and dynamic programming.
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
              To ensure algorithmic mastery, students must demonstrate foundational competence in variables, control flow, functions, and arrays before tackling DSA.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-neutral-950/80 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-neutral-400">Unlock Condition:</span>
              <span className="text-amber-400 font-bold">
                {fundamentalsSolved} / {requiredSolved} Fundamentals Solved ({progressPct}%)
              </span>
            </div>
            <div className="w-full bg-neutral-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-amber-500 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(5, progressPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-neutral-500">
              Solve {Math.max(0, requiredSolved - fundamentalsSolved)} more programming fundamental problems to unlock DSA.
            </p>
          </div>

          <div>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-lg"
            >
              <span>Continue Programming Fundamentals</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        /* If DSA is Unlocked, show the complete curriculum */
        <div className="space-y-8 animate-in fade-in">
          {/* Unlock Congratulation Pill */}
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  Fundamentals Mastery Achieved!
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  You have unlocked all Data Structures, Graph Algorithms, and Dynamic Programming tracks.
                </p>
              </div>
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
                  { name: 'Linked Lists', desc: 'Pointer chaining, in-place reversal, cycle detection' },
                  { name: 'Stacks & Queues', desc: 'LIFO & FIFO buffering, monotonic stacks' },
                  { name: 'Binary Trees & BST', desc: 'In-order/pre-order traversal, LCA, height calculations' },
                  { name: 'Hash Tables & Sets', desc: 'O(1) amortized lookup, collision resolution' },
                ].map((item, i) => (
                  <div key={i} className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-neutral-100 block">{item.name}</span>
                      <span className="text-[11px] text-neutral-500">{item.desc}</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500">
                      Active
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
                  { name: 'Binary Search', desc: 'Logarithmic search space halving' },
                  { name: 'Graph BFS & DFS', desc: 'Network traversals and shortest paths' },
                  { name: 'Dynamic Programming', desc: 'Memoization, state reduction, overlapping subproblems' },
                  { name: 'Hard Problem Mode', desc: 'Understand -> Analyze -> Plan -> Code -> Verify' },
                ].map((item, i) => (
                  <div key={i} className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-neutral-900 dark:text-neutral-100 block">{item.name}</span>
                      <span className="text-[11px] text-neutral-500">{item.desc}</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DSA Practice Problems List */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
            <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              DSA Challenges
            </h2>
            <div className="divide-y divide-neutral-100 dark:divide-[#1a1d28]">
              {dsaQuestions.map((q) => (
                <div
                  key={q._id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/50 dark:hover:bg-[#151722]/50 p-2 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    {q.isSolved ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-neutral-300 dark:border-neutral-700 shrink-0" />
                    )}
                    <div>
                      <Link
                        to={`/quest/${q._id}`}
                        className="text-sm font-bold text-neutral-900 dark:text-neutral-100 hover:text-emerald-500 transition"
                      >
                        {q.title}
                      </Link>
                      <p className="text-xs text-neutral-500 mt-0.5">{q.problemStatement}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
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
                    <Link
                      to={`/quest/${q._id}`}
                      className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center gap-1"
                    >
                      <span>{q.difficulty === 'Hard' ? 'Cognitive Mode' : 'Solve'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
