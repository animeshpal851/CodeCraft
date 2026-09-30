import React from 'react';
import { Sparkles } from 'lucide-react';

export const XPBar = ({ xp = 0, levelInfo = {}, className = '' }) => {
  const currentXp = levelInfo.currentXp !== undefined ? levelInfo.currentXp : xp;
  const currentXpInLevel = levelInfo.currentXpInLevel || 0;
  const xpNeededInLevel = levelInfo.xpNeededInLevel || 100;
  const progressPercent =
    levelInfo.progressPercent !== undefined
      ? levelInfo.progressPercent
      : Math.min(100, Math.round((currentXpInLevel / xpNeededInLevel) * 100));

  const level = levelInfo.level || 1;
  const title = levelInfo.title || 'Rookie';

  return (
    <div className={`space-y-2 w-full ${className}`}>
      <div className="flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-purple-300">
          <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
          <span>Level {level} — {title}</span>
        </div>
        <div className="text-slate-500 dark:text-slate-400 font-medium">
          <strong className="text-slate-900 dark:text-white font-bold">{currentXpInLevel}</strong> / {xpNeededInLevel} XP ({progressPercent}%)
        </div>
      </div>

      {/* Progress Track */}
      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800/90 overflow-hidden p-0.5 border border-slate-300 dark:border-slate-700/60 shadow-inner">
        <div
          className="h-full rounded-full bg-gradient-to-r from-purple-600 via-indigo-500 to-cyan-400 transition-all duration-700 ease-out shadow-sm"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
};
