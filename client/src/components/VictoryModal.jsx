import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Coins,
  Flame,
  ArrowRight,
  CheckCircle2,
  X,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const VictoryModal = ({ isOpen, onClose, result, nextQuestId }) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#f59e0b', '#06b6d4', '#6366f1'],
        });
      } catch (e) {}
    }
  }, [isOpen]);

  if (!isOpen || !result) return null;

  const xpEarned = result.xpAwarded || 0;
  const coinsEarned = result.coinsAwarded || 0;
  const streakCount = result.currentStreak || 1;
  const currentLevel = result.currentLevel || 1;
  const isLevelUp = Boolean(result.isLevelUp);
  const isFirstSolve = Boolean(result.isFirstSolve);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-6 sm:p-7 shadow-elevated text-center overflow-hidden">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-1 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#202226] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon */}
        <div className="mx-auto w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3.5">
          {isLevelUp ? (
            <Zap className="w-6 h-6 text-amber-500 animate-bounce" />
          ) : (
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
          )}
        </div>

        {/* Title & Lore summary */}
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          {isLevelUp ? 'Level Up Achieved!' : 'Quest Completed!'}
        </h2>
        <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mt-1">
          {isFirstSolve
            ? 'All test cases passed. Reward tokens credited to your profile.'
            : 'All test cases passed cleanly.'}
        </p>

        {/* Level Up Banner */}
        {isLevelUp && (
          <div className="mt-3.5 p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl">
            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
              ⚡ ADVANCED TO LEVEL {currentLevel}
            </span>
          </div>
        )}

        {/* Rewards Grid */}
        <div className="grid grid-cols-3 gap-2.5 my-5">
          {/* XP Card */}
          <div className="p-3 bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl flex flex-col items-center justify-center">
            <span className="text-xs font-mono text-neutral-500 uppercase block leading-none mb-1">
              XP Earned
            </span>
            <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
              +{xpEarned}
            </span>
          </div>

          {/* Coins Card */}
          <div className="p-3 bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl flex flex-col items-center justify-center">
            <span className="text-xs font-mono text-neutral-500 uppercase block leading-none mb-1">
              Coins
            </span>
            <span className="text-sm font-bold font-mono text-amber-500">
              +{coinsEarned}
            </span>
          </div>

          {/* Streak Card */}
          <div className="p-3 bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl flex flex-col items-center justify-center">
            <span className="text-xs font-mono text-neutral-500 uppercase block leading-none mb-1">
              Streak
            </span>
            <span className="text-sm font-bold font-mono text-amber-500 flex items-center gap-0.5">
              <Flame className="w-3.5 h-3.5 fill-amber-500" />
              <span>{streakCount}d</span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          {nextQuestId ? (
            <button
              onClick={() => {
                onClose();
                navigate(`/quest/${nextQuestId}`);
              }}
              className="w-full py-2.5 px-4 rounded-xl font-mono font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center justify-center gap-1.5 cursor-pointer btn-press"
            >
              <span>Next Challenge</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : null}

          <button
            onClick={() => {
              onClose();
              navigate('/dashboard');
            }}
            className="w-full py-2 px-4 rounded-xl font-mono font-medium text-xs bg-neutral-100 hover:bg-neutral-200 dark:bg-[#202226] dark:hover:bg-[#26272b] text-neutral-700 dark:text-neutral-300 transition cursor-pointer btn-press"
          >
            Back to Directory
          </button>
        </div>
      </div>
    </div>
  );
};
