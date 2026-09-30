import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { questsAPI, dailyChallengeAPI, usersAPI } from '../services/api';
import { ProgressRing } from '../components/ProgressRing';
import { XPBar } from '../components/XPBar';
import {
  Sparkles,
  Coins,
  Loader2,
  Terminal,
  Radio,
  Zap,
  ShieldAlert,
  Repeat,
  Layers,
  Cpu,
  Boxes,
  CheckCircle2,
  Lock,
  ArrowRight,
  TrendingUp,
  Target,
  Swords,
} from 'lucide-react';

const STAGES_FLOW = [
  { label: 'WAKE', icon: Terminal },
  { label: 'SIGNAL', icon: Radio },
  { label: 'ENERGY', icon: Zap },
  { label: 'GATE', icon: ShieldAlert },
  { label: 'PULSES', icon: Repeat },
  { label: 'CONDUIT', icon: Layers },
  { label: 'SCANNER', icon: Cpu },
  { label: 'CORE', icon: Boxes },
];

export const WorldHub = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quest, setQuest] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHubData();
  }, [user?.preferredLanguage]);

  const fetchHubData = async () => {
    setLoading(true);
    try {
      const [questRes, dailyRes, progRes] = await Promise.all([
        questsAPI.getOne('the-lost-power-core'),
        dailyChallengeAPI.getToday().catch(() => ({ data: { success: false } })),
        usersAPI.getProgress().catch(() => ({ data: { success: false } })),
      ]);

      if (questRes.data.success) setQuest(questRes.data.quest);
      if (dailyRes.data.success) setDailyData(dailyRes.data);
      if (progRes.data.success) setStats(progRes.data.stats);
    } catch (err) {
      console.error('[World Hub] Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  const completedCount = quest?.completedCount || 0;
  const totalStages = quest?.totalSteps || 8;
  const powerCoreCharge = Math.min(100, Math.round((completedCount / Math.max(1, totalStages)) * 100));
  const levelInfo = stats?.levelInfo || user?.levelInfo || {};
  const currentXp = stats?.currentXp !== undefined ? stats.currentXp : user?.xp || 0;
  const coins = stats?.coins !== undefined ? stats.coins : user?.coins || 0;
  const streak = stats?.streak !== undefined ? stats.streak : user?.streak || 1;
  const isLevelCompleted = completedCount === totalStages && totalStages > 0;
  const currentStageNum = Math.min(totalStages, completedCount + 1);

  const currentLang = user?.preferredLanguage || 'Python';
  const skillProfile = dailyData?.skillProfile || stats?.skillProfile || {};
  const dailyChallenge = dailyData?.dailyChallenge;
  const improvementPct = skillProfile?.improvementPercentage || 0;
  const weakConcept = skillProfile?.weakConcepts?.[0] || 'Loops';

  // Skill meters calculation based on actual progress
  const logicPercent = Math.min(100, completedCount >= 4 ? 80 : completedCount * 20);
  const arrayPercent = Math.min(100, completedCount >= 8 ? 100 : completedCount >= 6 ? 40 : 0);

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-10 transition-colors duration-300">
      {/* 1. HERO COMMAND CENTER BANNER */}
      <div className="relative rounded-3xl bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 p-7 sm:p-10 shadow-sm dark:shadow-2xl overflow-hidden bg-grid-pattern">
        {/* Ambient Radial Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-radial-glow pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            {/* Greeting & Language Badge */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                  // COMMAND CENTER ONLINE
                </span>
                <span className="text-[10px] font-mono font-black uppercase text-purple-600 dark:text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
                  {currentLang} JOURNEY
                </span>
                <Link
                  to="/choose-language"
                  className="text-[10px] font-mono font-bold text-slate-400 hover:text-cyan-500 underline"
                >
                  [ CHANGE ]
                </Link>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                HEY, {user?.name ? user.name.toUpperCase() : 'CODER'}.
              </h1>
              <p className="text-lg sm:text-xl font-bold bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                READY FOR THE NEXT RUN?
              </p>
            </div>

            {/* Current Quest Status Pill */}
            <div className="flex items-center gap-3 pt-1 flex-wrap">
              <div className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                LEVEL 01 · THE LOST POWER CORE
              </div>
              <div className="px-3 py-1 rounded-xl bg-cyan-500/10 dark:bg-cyan-950/80 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs font-mono font-bold">
                Mission 0{currentStageNum} / 0{totalStages}
              </div>
            </div>

            {/* Primary CTA */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/adventure')}
                className="px-8 py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan transition-all duration-200 active:scale-95 flex items-center gap-3 cursor-pointer"
              >
                <span>{completedCount === 0 ? 'START FIRST RUN' : 'CONTINUE MISSION'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Glowing Power Core Circular Energy Reactor */}
          <div className="bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800/80 p-6 rounded-3xl shrink-0 text-center shadow-inner self-center lg:self-auto">
            <ProgressRing
              progress={powerCoreCharge}
              size={120}
              strokeWidth={8}
              icon="💎"
              label="CORE CHARGE"
            />
          </div>
        </div>

        {/* 2. VISUAL PROGRESS FLOW LINE */}
        <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800/80">
          <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-slate-400 dark:text-slate-500 block mb-4">
            ZONE 01: THE FOUNDATIONS ENERGY FLOW:
          </span>

          <div className="flex items-center justify-between overflow-x-auto pb-2 gap-2">
            {STAGES_FLOW.map((stg, idx) => {
              const isDone = idx < completedCount;
              const isCurrent = idx === completedCount;
              const Icon = stg.icon;

              return (
                <React.Fragment key={stg.label}>
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                        isDone
                          ? 'bg-emerald-500/10 dark:bg-emerald-950/80 border border-emerald-500 text-emerald-500'
                          : isCurrent
                          ? 'bg-cyan-500/20 dark:bg-cyan-950 border-2 border-cyan-400 text-cyan-400 shadow-glow-cyan animate-pulse'
                          : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <span
                      className={`text-[9px] font-mono font-bold tracking-wider ${
                        isCurrent
                          ? 'text-cyan-600 dark:text-cyan-300'
                          : isDone
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {isCurrent ? `● ${stg.label}` : stg.label}
                    </span>
                  </div>

                  {idx < STAGES_FLOW.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 min-w-[15px] rounded ${
                        idx < completedCount ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. ASYMMETRIC FLOATING STATS PODS */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* XP Progress Arc Pod (5 Cols) */}
        <div className="md:col-span-5 bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-slate-400">
              EXPERIENCE MATRIX
            </span>
            <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-300 bg-purple-500/10 px-2.5 py-0.5 rounded-lg border border-purple-500/20">
              LVL {user?.level || 1}
            </span>
          </div>

          <div className="my-4">
            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono flex items-center gap-1.5">
              <span>{currentXp}</span>
              <span className="text-xs font-normal text-slate-500 uppercase">Total XP</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              Rank Title: <strong className="text-purple-600 dark:text-purple-300">{user?.title || 'Code Initiate'}</strong>
            </p>
          </div>

          <XPBar xp={currentXp} levelInfo={levelInfo} />
        </div>

        {/* Gold Coins Reservoir Pod (4 Cols) */}
        <div className="md:col-span-4 bg-gradient-to-tr from-amber-500/10 to-orange-500/5 dark:from-amber-950/30 dark:to-orange-950/20 border border-amber-500/30 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-amber-600 dark:text-amber-400">
            GOLD RESERVOIR
          </span>

          <div className="my-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-500 flex items-center justify-center text-2xl shadow-glow-gold">
              🪙
            </div>
            <div>
              <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
                {coins}
              </div>
              <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold uppercase">
                Spendable Realm Coins
              </span>
            </div>
          </div>

          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Earned from successfully decoding sector security gates.
          </div>
        </div>

        {/* Flame Streak Multiplier Pod (3 Cols) */}
        <div className="md:col-span-3 bg-gradient-to-tr from-orange-500/10 to-rose-500/5 dark:from-orange-950/30 dark:to-rose-950/20 border border-orange-500/30 rounded-3xl p-6 shadow-sm flex flex-col justify-between text-center items-center">
          <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-orange-600 dark:text-orange-400">
            STREAK MULTIPLIER
          </span>

          <div className="my-2">
            <div className="w-12 h-12 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-500 flex items-center justify-center text-2xl mx-auto shadow-sm animate-pulse">
              🔥
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
              {streak} {streak === 1 ? 'DAY' : 'DAYS'}
            </div>
          </div>

          <span className="text-[10px] font-mono font-bold uppercase text-orange-700 dark:text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-md">
            Active Momentum
          </span>
        </div>
      </div>

      {/* 4. ADAPTIVE PERSONALIZED DAILY CHALLENGE CARD */}
      <div className="relative rounded-3xl border border-cyan-500/40 bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-purple-500/10 dark:from-cyan-950/40 dark:via-[#111728] dark:to-purple-950/30 p-7 sm:p-9 shadow-sm dark:shadow-2xl overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300 bg-cyan-500/20 px-2.5 py-0.5 rounded-full border border-cyan-500/40">
                DAILY CODE CHALLENGE · {currentLang.toUpperCase()}
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Improvement: {improvementPct >= 0 ? `+${improvementPct}%` : `${improvementPct}%`}
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {dailyChallenge?.challengeId?.title || 'THE BROKEN SENSOR'}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono">
              Targeted skill reinforcement based on your recent algorithm runs.
            </p>

            <div className="flex items-center gap-4 text-xs font-mono pt-1">
              <span className="text-cyan-700 dark:text-cyan-300 font-bold flex items-center gap-1">
                <Target className="w-3.5 h-3.5" /> Focus: <strong className="capitalize">{dailyChallenge?.concept || weakConcept}</strong>
              </span>
              <span className="text-purple-700 dark:text-purple-300 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> +25 XP
              </span>
              <span className="text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" /> +30 Coins
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <button
              type="button"
              onClick={() => navigate('/daily-battle')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-black text-xs bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <Swords className="w-4 h-4" />
              <span>START DAILY CHALLENGE →</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5. VISUAL SKILL PROGRESS (Section 41 Spec) */}
      <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
          <span className="text-xs font-mono font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
            // CODING SKILL METRICS ({currentLang})
          </span>
          <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400 font-bold">
            Based on Completed Missions
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
          {/* Logic */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-900 dark:text-white">Logic & Conditions</span>
              <span className="text-cyan-600 dark:text-cyan-400 font-bold">{logicPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${logicPercent}%` }} />
            </div>
          </div>

          {/* Arrays */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-900 dark:text-white">Arrays & Sequences</span>
              <span className="text-purple-600 dark:text-purple-400 font-bold">{arrayPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full" style={{ width: `${arrayPercent}%` }} />
            </div>
          </div>

          {/* Strings */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-900 dark:text-white">Strings & Characters</span>
              <span className="text-slate-400">0%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `0%` }} />
            </div>
          </div>

          {/* Searching */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-900 dark:text-white">Search & Sorting</span>
              <span className="text-slate-400">0%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `0%` }} />
            </div>
          </div>

          {/* Data Structures */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-900 dark:text-white">Data Structures</span>
              <span className="text-slate-400">0%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full" style={{ width: `0%` }} />
            </div>
          </div>

          {/* Algorithms */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-900 dark:text-white">Algorithms & DP</span>
              <span className="text-slate-400">0%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `0%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* 6. LEARNING ZONES PROGRESSION (Section 9 Spec) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            // CODECRAFT REALM LEARNING ZONES
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Zone 01: Foundations */}
          <div
            onClick={() => navigate('/adventure')}
            className="p-5 rounded-3xl bg-white dark:bg-[#111728] border-2 border-cyan-500/70 shadow-sm dark:shadow-glow-cyan space-y-2 cursor-pointer transition-transform hover:scale-[1.02]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-black uppercase text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30">
                ZONE 01 · {isLevelCompleted ? '✓ COMPLETED' : 'ACTIVE'}
              </span>
              <CheckCircle2 className="w-4 h-4 text-cyan-500" />
            </div>
            <h4 className="text-base font-black text-slate-900 dark:text-white">
              The Foundations
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Level 1 · 8 Missions (Output to Arrays)
            </p>
          </div>

          {/* Zone 02: Logic Forge */}
          <div className="p-5 rounded-3xl bg-slate-50/70 dark:bg-[#080C14]/60 border border-slate-200 dark:border-slate-800 space-y-2 opacity-60">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3" /> ZONE 02 · LEVEL 2
              </span>
            </div>
            <h4 className="text-base font-black text-slate-700 dark:text-slate-300">
              The Logic Forge
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">
              Unlock with Level 1 Completion
            </p>
          </div>

          {/* Zone 03: Array Wilds */}
          <div className="p-5 rounded-3xl bg-slate-50/70 dark:bg-[#080C14]/60 border border-slate-200 dark:border-slate-800 space-y-2 opacity-60">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3" /> ZONE 03 · LEVEL 3
              </span>
            </div>
            <h4 className="text-base font-black text-slate-700 dark:text-slate-300">
              The Array Wilds
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">
              Unlock with Zone 02 Completion
            </p>
          </div>

          {/* Zone 04: String Archive */}
          <div className="p-5 rounded-3xl bg-slate-50/70 dark:bg-[#080C14]/60 border border-slate-200 dark:border-slate-800 space-y-2 opacity-60">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3" /> ZONE 04 · LEVEL 4
              </span>
            </div>
            <h4 className="text-base font-black text-slate-700 dark:text-slate-300">
              The String Archive
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">
              Unlock with Zone 03 Completion
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
