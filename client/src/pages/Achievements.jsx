import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import { AchievementBadge } from '../components/AchievementBadge';
import { Trophy, Sparkles, CheckCircle2, Lock, Loader2 } from 'lucide-react';

export const Achievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'unlocked', 'locked'

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.getAchievements();
      if (res.data.success) {
        setAchievements(res.data.achievements);
        setUnlockedCount(res.data.unlockedCount);
      }
    } catch (err) {
      console.error('[Achievements] Error fetching:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAchievements = achievements.filter((ach) => {
    if (filter === 'unlocked') return ach.isUnlocked;
    if (filter === 'locked') return !ach.isUnlocked;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 via-[#121826] to-indigo-950/40 border border-purple-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-3xl shadow-glow-purple">
            🏆
          </div>
          <div>
            <span className="text-[11px] font-mono font-bold uppercase text-purple-400">
              Player Trophy Room
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
              Achievements & Badges
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Unlock prestigious badges by reaching coding milestones, streaks, and slaying bosses.
            </p>
          </div>
        </div>

        {/* Unlocked Count Capsule */}
        <div className="bg-slate-900/90 border border-slate-700 px-5 py-3 rounded-2xl flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[11px] font-mono text-slate-400">Total Unlocked</span>
            <span className="text-xl font-black text-purple-300 font-mono">
              {unlockedCount} / {achievements.length}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold font-mono">
            {achievements.length > 0 ? Math.round((unlockedCount / achievements.length) * 100) : 0}%
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-[#121826] p-1.5 rounded-xl border border-slate-800 w-fit">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
            filter === 'all'
              ? 'bg-purple-600 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All Badges ({achievements.length})
        </button>

        <button
          onClick={() => setFilter('unlocked')}
          className={`px-4 py-1.5 rounded-lg text-xs font-mono font-semibold transition flex items-center gap-1.5 ${
            filter === 'unlocked'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Unlocked ({unlockedCount})</span>
        </button>

        <button
          onClick={() => setFilter('locked')}
          className={`px-4 py-1.5 rounded-lg text-xs font-mono font-semibold transition flex items-center gap-1.5 ${
            filter === 'locked'
              ? 'bg-slate-700 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>In Progress ({achievements.length - unlockedCount})</span>
        </button>
      </div>

      {/* Badges Grid */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAchievements.map((ach) => (
            <AchievementBadge key={ach.code || ach._id} achievement={ach} />
          ))}
        </div>
      )}
    </div>
  );
};
