import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatCharts } from '../components/StatCharts';
import {
  TrendingUp,
  Award,
  CheckCircle2,
  Flame,
  Coins,
  Skull,
  Shield,
  Loader2,
  Target,
  Code2,
} from 'lucide-react';

export const Statistics = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.getProgress();
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error('[Statistics] Error fetching:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  const totalAttempted = stats?.totalAttempted || 0;
  const totalSolved = stats?.totalSolved || 0;
  const successRate = stats?.successRate || 0;
  const streak = stats?.streak || 0;
  const currentXp = stats?.currentXp || 0;
  const coins = stats?.coins || 0;
  const dailyBattlesCount = stats?.dailyBattlesCount || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shadow-glow-cyan">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Performance & Analytics</h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Detailed breakdown of your algorithmic accuracy, tier mastery, and consistency.
          </p>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#121826] border border-slate-800 rounded-3xl p-5 space-y-1">
          <span className="text-[11px] font-mono text-slate-400">Total Solved</span>
          <p className="text-2xl font-black text-white font-mono flex items-center justify-between">
            <span>{totalSolved}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </p>
        </div>

        <div className="bg-[#121826] border border-slate-800 rounded-3xl p-5 space-y-1">
          <span className="text-[11px] font-mono text-slate-400">Accuracy Rate</span>
          <p className="text-2xl font-black text-cyan-300 font-mono flex items-center justify-between">
            <span>{successRate}%</span>
            <Target className="w-5 h-5 text-cyan-400" />
          </p>
        </div>

        <div className="bg-[#121826] border border-slate-800 rounded-3xl p-5 space-y-1">
          <span className="text-[11px] font-mono text-slate-400">Current Streak</span>
          <p className="text-2xl font-black text-orange-400 font-mono flex items-center justify-between">
            <span>{streak} Days</span>
            <Flame className="w-5 h-5 text-orange-500 animate-pulse" />
          </p>
        </div>

        <div className="bg-[#121826] border border-slate-800 rounded-3xl p-5 space-y-1">
          <span className="text-[11px] font-mono text-slate-400">Daily Battles Won</span>
          <p className="text-2xl font-black text-purple-300 font-mono flex items-center justify-between">
            <span>{dailyBattlesCount}</span>
            <Award className="w-5 h-5 text-purple-400" />
          </p>
        </div>
      </div>

      {/* Main Charts & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <StatCharts
          distribution={stats?.distribution}
          totalSolved={totalSolved}
          successRate={successRate}
        />

        {/* Practice Consistency Card */}
        <div className="bg-[#121826] border border-slate-800 rounded-3xl p-6 space-y-6">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            Coding Consistency & Streak History
          </h3>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-mono">
            {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day, i) => (
              <div key={day} className="space-y-1.5">
                <span className="text-[10px] text-slate-500">{day}</span>
                <div
                  className={`h-12 rounded-xl border flex items-center justify-center text-xs font-bold ${
                    i < streak % 7 || (streak >= 7)
                      ? 'bg-orange-500/20 border-orange-500/40 text-orange-300 shadow-sm'
                      : 'bg-slate-900 border-slate-800 text-slate-600'
                  }`}
                >
                  {i < streak % 7 || (streak >= 7) ? '✓' : '—'}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-400 leading-relaxed font-mono pt-2 border-t border-slate-800">
            Solve at least 1 coding quest each day to maintain your streak flame and unlock coin milestone bonuses!
          </p>
        </div>
      </div>
    </div>
  );
};
