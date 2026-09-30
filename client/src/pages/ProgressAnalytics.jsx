import React, { useState, useEffect } from 'react';
import { progressAPI, challengesAPI } from '../services/api';
import {
  BarChart3,
  Award,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  Loader2,
  Globe,
  Binary,
  Layers,
  Code2,
  Swords,
  Flame,
  Zap,
  Skull,
  Eye,
  Timer,
  Brain,
  Sparkles,
} from 'lucide-react';

export const ProgressAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [challengeStats, setChallengeStats] = useState(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [res, chalRes] = await Promise.all([
        progressAPI.getAnalytics().catch(() => ({ data: null })),
        challengesAPI.getStats().catch(() => ({ data: { stats: null } })),
      ]);
      if (res.data) {
        setData(res.data);
      }
      if (chalRes.data?.stats) {
        setChallengeStats(chalRes.data.stats);
      }
    } catch (err) {
      console.error('Failed to load progress analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-sm font-mono text-neutral-500">Compiling learning metrics & analytics...</p>
      </div>
    );
  }

  const independentCount = data?.solvedIndependently || 0;
  const hintedCount = data?.solvedWithHints || 0;
  const totalSolved = independentCount + hintedCount;
  const independentPct = totalSolved > 0 ? Math.round((independentCount / totalSolved) * 100) : 100;
  const hintedPct = totalSolved > 0 ? Math.round((hintedCount / totalSolved) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="pb-6 border-b border-neutral-200 dark:border-[#222634]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Learning Metrics
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
          <BarChart3 className="w-7 h-7 text-emerald-500" />
          <span>Progress & Analytics</span>
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">
          Comprehensive breakdown of your problem-solving autonomy, language mastery, and curriculum progression.
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider block mb-1">
            Total Points Earned
          </span>
          <div className="text-3xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
            {data?.totalPoints || 0}
          </div>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1 block">
            Independent solves yield 100 pts
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider block mb-1">
            Questions Solved
          </span>
          <div className="text-3xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
            {data?.questionsSolved || 0}
          </div>
          <span className="text-xs text-neutral-500 mt-1 block font-mono">
            {data?.questionsAttempted || 0} attempted
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider block mb-1">
            Autonomy Index
          </span>
          <div className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {independentPct}%
          </div>
          <span className="text-xs text-neutral-500 mt-1 block">
            {independentCount} solved independently
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider block mb-1">
            DSA Unlock Status
          </span>
          <div className="text-2xl font-bold font-mono mt-1">
            {data?.dsaUnlocked ? (
              <span className="text-emerald-600 dark:text-emerald-400">UNLOCKED</span>
            ) : (
              <span className="text-amber-500">LOCKED</span>
            )}
          </div>
          <span className="text-xs text-neutral-500 mt-1 block font-mono">
            {data?.fundamentalsSolved || 0} / 5 fundamentals solved
          </span>
        </div>
      </div>

      {/* Problem Solving Autonomy: Independent vs Hint Usage */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            <span>Problem-Solving Autonomy (Hint Deduction Analytics)</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            The platform encourages independent problem solving. Using hints deducts points transparently (100 → 75 → 50 → 25) while preserving full learning momentum.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          {/* Progress Bar comparison */}
          <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-4 overflow-hidden flex">
            <div
              className="bg-emerald-500 h-4 transition-all duration-500"
              style={{ width: `${Math.max(5, independentPct)}%` }}
              title={`Solved Independently: ${independentCount} (${independentPct}%)`}
            />
            <div
              className="bg-amber-500 h-4 transition-all duration-500"
              style={{ width: `${hintedPct}%` }}
              title={`Solved with Hints: ${hintedCount} (${hintedPct}%)`}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                Independent: {independentCount} ({independentPct}%)
              </span>
              <span className="text-neutral-400">• Full 100 points awarded</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                With Hints: {hintedCount} ({hintedPct}%)
              </span>
              <span className="text-neutral-400">• Scaled 25-75 points awarded</span>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Language Mastery Breakdown */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-500" />
            <span>Independent Progress by Programming Language</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Each of the 4 supported programming languages maintains isolated progress, execution metrics, and point balances.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {Object.entries(data?.languageBreakdown || {}).map(([langName, langData]) => (
            <div
              key={langName}
              className={`p-4 rounded-xl border transition ${
                langData.isActive
                  ? 'bg-emerald-500/5 border-emerald-500/30'
                  : 'bg-neutral-50 dark:bg-[#1a1d28] border-neutral-200 dark:border-neutral-700/60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100 font-mono">
                  {langName}
                </span>
                {langData.isActive && (
                  <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-500 font-semibold">
                    ACTIVE
                  </span>
                )}
              </div>
              <div className="space-y-1 text-xs text-neutral-500">
                <div className="flex justify-between">
                  <span>Questions:</span>
                  <span className="font-bold font-mono text-neutral-800 dark:text-neutral-200">
                    {langData.questionsSolved} solved
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Score:</span>
                  <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    {langData.totalPoints} pts
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Difficulty Breakdown */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
        <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-500" />
          <span>Difficulty Mastery Distribution</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {['Easy', 'Medium', 'Hard'].map((diff) => {
            const stat = data?.difficultyStats?.[diff] || { solved: 0, total: 0 };
            const pct = stat.total > 0 ? Math.round((stat.solved / stat.total) * 100) : 0;

            return (
              <div
                key={diff}
                className="p-4 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700/60 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-neutral-900 dark:text-neutral-100">{diff}</span>
                  <span className="text-neutral-500">{stat.solved} / {stat.total}</span>
                </div>
                <div className="w-full bg-neutral-200 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full ${
                      diff === 'Easy'
                        ? 'bg-emerald-500'
                        : diff === 'Medium'
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.max(5, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Challenge Mode Performance Breakdown */}
      {challengeStats && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <Swords className="w-5 h-5 text-purple-500" />
                <span>Challenge Mode Mastery Breakdown</span>
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Specialized performance tracking across all 7 real-time challenge categories.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-purple-600 dark:text-purple-400 font-bold">
                +{challengeStats.totalChallengeXp || 0} Total Challenge XP
              </span>
              <span>•</span>
              <span className="text-amber-500 font-bold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                {challengeStats.streak || 0}d Daily Streak
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {[
              { label: '⚡ Quick (60s)', solved: challengeStats.quickCount, total: challengeStats.quickTotal, icon: Zap, color: 'text-amber-500' },
              { label: '💀 Debugging', solved: challengeStats.debuggingCount, total: challengeStats.debuggingTotal, icon: Skull, color: 'text-rose-500' },
              { label: '👀 Output Prediction', solved: challengeStats.outputPredictionCount, total: challengeStats.outputPredictionTotal, icon: Eye, color: 'text-cyan-500' },
              { label: '🏎️ Speed (90s)', solved: challengeStats.speedCount, total: challengeStats.speedTotal, icon: Timer, color: 'text-orange-500' },
              { label: '🔥 Daily Mission', solved: challengeStats.dailyCount, total: challengeStats.dailyTotal, icon: Flame, color: 'text-red-500' },
              { label: '👹 Boss Battles', solved: challengeStats.bossCount, total: challengeStats.bossTotal, icon: Swords, color: 'text-purple-500' },
              { label: '🧠 DSA Challenges', solved: challengeStats.dsaCount, total: challengeStats.dsaTotal, icon: Brain, color: 'text-emerald-500' },
            ].map((cat) => {
              const Icon = cat.icon;
              const solved = cat.solved || 0;
              const total = cat.total || 0;
              const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

              return (
                <div
                  key={cat.label}
                  className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700/60 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 ${cat.color}`} />
                      <span>{cat.label}</span>
                    </span>
                    <span className="text-neutral-500">
                      {solved} / {total}
                    </span>
                  </div>
                  <div className="w-full bg-neutral-200 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-1.5 rounded-full bg-purple-500 transition-all duration-500"
                      style={{ width: `${Math.max(solved > 0 ? 10 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
