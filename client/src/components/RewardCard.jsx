import React from 'react';
import { Sparkles, Coins, Trophy, CheckCircle2 } from 'lucide-react';

export const RewardCard = ({
  xp = 0,
  coins = 0,
  badge,
  message = 'Rewards Claimed',
  className = '',
}) => {
  return (
    <div
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D14] p-4 flex items-center justify-around text-xs font-mono shadow-sm ${className}`}
    >
      {xp > 0 && (
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">
            XP GAIN
          </span>
          <span className="text-purple-600 dark:text-purple-300 font-extrabold text-sm flex items-center gap-1 mt-0.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-500" /> +{xp} XP
          </span>
        </div>
      )}

      {coins > 0 && (
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">
            COINS EARNED
          </span>
          <span className="text-amber-600 dark:text-amber-300 font-extrabold text-sm flex items-center gap-1 mt-0.5">
            <Coins className="w-3.5 h-3.5 text-amber-500" /> +{coins} Coins
          </span>
        </div>
      )}

      {badge && (
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">
            BADGE UNLOCKED
          </span>
          <span className="text-emerald-600 dark:text-emerald-300 font-extrabold text-sm flex items-center gap-1 mt-0.5">
            <Trophy className="w-3.5 h-3.5 text-emerald-500" /> {badge}
          </span>
        </div>
      )}
    </div>
  );
};
