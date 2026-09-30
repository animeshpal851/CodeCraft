import React from 'react';
import { Flame, Clock, Swords, ChevronRight, Sparkles, Coins } from 'lucide-react';

export const DailyBattleCard = ({
  battle,
  onEnter,
  className = '',
}) => {
  const title = battle?.title || 'The Signal Race';
  const story =
    battle?.story ||
    'A rogue telemetry signal is broadcasting across the abandoned sector. Intercept and decode its frequency before the communication relay collapses!';
  const duration = battle?.durationMinutes || 30;

  return (
    <div
      className={`relative rounded-3xl border border-amber-500/30 dark:border-amber-500/40 bg-gradient-to-r from-amber-50 via-orange-50/50 to-purple-50/50 dark:from-amber-950/40 dark:via-[#15121E] dark:to-purple-950/30 p-6 sm:p-7 shadow-sm dark:shadow-2xl overflow-hidden transition-all duration-300 hover:border-amber-500/50 ${className}`}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-mono font-bold uppercase text-amber-700 dark:text-amber-400 bg-amber-500/10 dark:bg-amber-950/80 border border-amber-500/30 dark:border-amber-500/50 px-2.5 py-0.5 rounded flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
              SPECIAL EVENT • DAILY CODE BATTLE
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              {duration} Minutes Window
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-mono">
            {story}
          </p>

          <div className="flex items-center gap-4 text-xs font-mono pt-1 flex-wrap">
            <span className="text-purple-700 dark:text-purple-300 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-500" /> +125 Total XP
            </span>
            <span className="text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-500" /> +100 Coins
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onEnter}
          className="w-full md:w-auto px-6 py-3.5 rounded-2xl font-bold text-xs bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-glow-gold hover:shadow-amber-500/30 flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 cursor-pointer shrink-0 border border-amber-400/30"
        >
          <Swords className="w-4 h-4" />
          <span>ENTER BATTLE</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
