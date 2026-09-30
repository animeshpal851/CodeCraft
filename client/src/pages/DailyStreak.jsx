import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { questsAPI } from '../services/api';
import {
  Flame,
  Shield,
  Zap,
  Sparkles,
  Coins,
  Clock,
  CheckCircle2,
  Lock,
  ChevronRight,
  ArrowRight,
  AlertCircle,
  Loader2,
  Calendar,
  Award,
} from 'lucide-react';

export const DailyStreak = () => {
  const { user, updateUser } = useAuth();
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [freezing, setFreezing] = useState(false);
  const [freezeMessage, setFreezeMessage] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    fetchDailyChallenge();

    // Calculate time until midnight UTC
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const diff = tomorrow - now;

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(
        `${hours.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchDailyChallenge = async () => {
    setLoading(true);
    try {
      const res = await questsAPI.getDailyChallenge();
      if (res.data.success) {
        setDailyData(res.data);
      }
    } catch (err) {
      console.error('[DailyStreak] Error loading daily challenge:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUseFreeze = async () => {
    setFreezing(true);
    setFreezeMessage(null);
    try {
      const res = await questsAPI.useStreakFreeze();
      if (res.data.success) {
        setFreezeMessage({ type: 'success', text: res.data.message });
        if (updateUser) {
          updateUser({
            coins: res.data.coinsRemaining !== undefined ? res.data.coinsRemaining : user.coins,
            streak: {
              ...(user.streak || {}),
              freezes: res.data.freezesRemaining,
            },
          });
        }
        fetchDailyChallenge();
      }
    } catch (err) {
      setFreezeMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to activate streak shield.',
      });
    } finally {
      setFreezing(false);
    }
  };

  const currentStreak =
    dailyData?.userStats?.streakCount !== undefined
      ? dailyData.userStats.streakCount
      : typeof user?.streak === 'object'
      ? user?.streak?.count || 0
      : user?.streak || 0;

  const maxStreak =
    dailyData?.userStats?.maxStreak !== undefined
      ? dailyData.userStats.maxStreak
      : typeof user?.streak === 'object'
      ? user?.streak?.maxStreak || 0
      : 0;

  const freezesRemaining =
    dailyData?.userStats?.freezes !== undefined
      ? dailyData.userStats.freezes
      : user?.streak?.freezes || 0;

  const isCompletedToday = dailyData?.quest?.isCompletedToday || false;
  const milestones = dailyData?.milestones || [
    { days: 3, label: '3-Day Spark', bonusXp: 50, icon: 'Zap' },
    { days: 7, label: '7-Day Flame', bonusXp: 150, icon: 'Flame' },
    { days: 14, label: '14-Day Inferno', bonusXp: 300, icon: 'Flame' },
    { days: 30, label: '30-Day Supernova', bonusXp: 1000, icon: 'Award' },
  ];

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayDayIndex = (new Date().getDay() + 6) % 7; // 0 for Mon, 6 for Sun

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      {/* 1. HERO STREAK STATUS BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-transparent dark:from-amber-500/15 dark:via-[#151618] dark:to-[#151618] border border-amber-500/30 dark:border-[#26272b] p-6 sm:p-8 shadow-subtle">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Big Flame Icon */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 shadow-glow">
              <Flame className="w-9 h-9 sm:w-11 sm:h-11 fill-amber-500 text-amber-500 animate-pulse" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/25">
                  // DAILY STREAK ARENA
                </span>
                {isCompletedToday && (
                  <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Today Completed
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
                {currentStreak} {currentStreak === 1 ? 'Day' : 'Days'} Active Streak
              </h1>
              <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                Longest personal streak:{' '}
                <strong className="text-neutral-700 dark:text-neutral-300">
                  {maxStreak} {maxStreak === 1 ? 'Day' : 'Days'}
                </strong>
              </p>
            </div>
          </div>

          {/* Countdown & Shield Controls */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full md:w-auto">
            {/* Countdown Box */}
            <div className="flex-1 sm:flex-initial p-3 rounded-xl bg-white dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] min-w-[130px]">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-500">
                <Clock className="w-3.5 h-3.5 text-neutral-400" />
                <span>Resets in:</span>
              </div>
              <div className="text-sm font-bold font-mono text-neutral-900 dark:text-neutral-100 mt-0.5">
                {timeLeft || '00:00:00'}
              </div>
            </div>

            {/* Streak Shield Card */}
            <div className="flex-1 sm:flex-initial p-3 rounded-xl bg-white dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] min-w-[150px]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-500">
                  <Shield className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Streak Shield:</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-1.5 py-0.2 rounded">
                  {freezesRemaining} Left
                </span>
              </div>
              <button
                type="button"
                onClick={handleUseFreeze}
                disabled={freezing}
                className="mt-1.5 w-full text-[11px] font-mono font-bold px-2 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {freezing ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : freezesRemaining > 0 ? (
                  'Activate Shield'
                ) : (
                  'Buy (🪙 50)'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Freeze message alert */}
        {freezeMessage && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs font-mono flex items-center gap-2 border ${
              freezeMessage.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{freezeMessage.text}</span>
          </div>
        )}

        {/* 7-Day Activity Strip */}
        <div className="mt-6 pt-5 border-t border-amber-500/20 dark:border-[#202226]">
          <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 mb-2.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
            <span>Weekly Practice Rhythm</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {daysOfWeek.map((day, idx) => {
              const isToday = idx === todayDayIndex;
              const isPastOrToday = idx <= todayDayIndex;
              const completed = (isPastOrToday && currentStreak > (todayDayIndex - idx)) || (isToday && isCompletedToday);

              return (
                <div
                  key={day}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    isToday
                      ? 'bg-amber-500/10 border-amber-500/40 dark:bg-amber-500/15'
                      : 'bg-neutral-50 dark:bg-[#1c1d20] border-neutral-200 dark:border-[#26272b]'
                  }`}
                >
                  <div className="text-[10px] font-mono font-medium text-neutral-500 uppercase">{day}</div>
                  <div className="mt-1 flex justify-center">
                    {completed ? (
                      <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-neutral-300 dark:border-neutral-600" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. TODAY'S DAILY CHALLENGE CARD */}
      {loading ? (
        <div className="min-h-[25vh] flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-amber-500 animate-spin" />
        </div>
      ) : dailyData?.quest ? (
        <div className="rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] p-6 sm:p-7 space-y-5 shadow-subtle">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                Today's Daily Mission
              </span>
              <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-[#1c1d20] px-2 py-0.5 rounded border border-neutral-200 dark:border-[#26272b]">
                {dailyData.quest.technicalTopic}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>+{dailyData.quest.xpReward} XP Base</span>
              </span>
              <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>+{dailyData.quest.dailyBonusXp || 30} XP Streak Bonus</span>
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
              {dailyData.quest.title}
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-mono">
              "{dailyData.quest.storyLore}"
            </p>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-[#202226] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-500">
              <span>🪙 +{dailyData.quest.coinReward} Coins</span>
            </div>

            <Link
              to={`/quest/${dailyData.quest._id}`}
              className="px-5 py-2 rounded-xl text-xs font-mono font-bold bg-amber-500 hover:bg-amber-400 text-neutral-950 transition flex items-center gap-1.5 shadow-sm btn-press"
            >
              <span>{isCompletedToday ? 'Review Solution' : 'Solve Today’s Challenge'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl">
          <p className="text-xs font-mono text-neutral-500">No active daily quest found.</p>
        </div>
      )}

      {/* 3. STREAK MILESTONES ROADMAP */}
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-neutral-900 dark:text-neutral-100">
            Streak Milestones & Badges
          </h3>
          <p className="text-xs font-mono text-neutral-500">
            Maintain daily coding streaks to unlock exclusive XP multipliers and badges.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {milestones.map((m) => {
            const isUnlocked = currentStreak >= m.days;
            const progress = Math.min(100, Math.round((currentStreak / m.days) * 100));

            return (
              <div
                key={m.days}
                className={`p-4 rounded-2xl border transition-all ${
                  isUnlocked
                    ? 'bg-amber-500/10 border-amber-500/30 dark:bg-amber-500/10'
                    : 'bg-white dark:bg-[#151618] border-neutral-200 dark:border-[#26272b]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        isUnlocked
                          ? 'bg-amber-500 text-neutral-950 font-bold'
                          : 'bg-neutral-100 dark:bg-[#202226] text-neutral-400'
                      }`}
                    >
                      {isUnlocked ? <Award className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-100 font-mono">
                        {m.label}
                      </h4>
                      <span className="text-[10px] font-mono text-neutral-500">{m.days} Days Goal</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-neutral-100 dark:border-[#202226] space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      +{m.bonusXp} Bonus XP
                    </span>
                    <span className="text-neutral-500">{progress}%</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-neutral-100 dark:bg-[#202226] overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
