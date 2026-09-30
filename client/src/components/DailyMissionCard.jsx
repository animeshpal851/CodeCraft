import React from 'react';
import { Target, CheckCircle2, Sparkles, Coins } from 'lucide-react';

export const DailyMissionCard = ({ mission }) => {
  const {
    title,
    description,
    requirement,
    targetValue = 1,
    currentValue = 0,
    progressPercent = 0,
    isCompleted = false,
    xpReward = 20,
    coinReward = 10,
  } = mission;

  return (
    <div
      className={`rounded-2xl border p-4 transition-all flex flex-col justify-between ${
        isCompleted
          ? 'bg-emerald-950/20 border-emerald-500/40'
          : 'bg-[#121826] border-slate-800 hover:border-slate-700'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-cyan-400">
              <Target className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-bold text-white">{title}</h4>
          </div>

          {isCompleted ? (
            <span className="flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded-md">
              <CheckCircle2 className="w-3 h-3" /> Done
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400">
              {currentValue} / {targetValue}
            </span>
          )}
        </div>

        <p className="text-xs text-slate-400 mb-3">{description}</p>
      </div>

      <div>
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2.5">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isCompleted
                ? 'bg-emerald-400'
                : 'bg-gradient-to-r from-blue-500 to-cyan-400'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Rewards */}
        <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-slate-800/80">
          <span className="text-[11px] text-slate-500">Reward:</span>
          <div className="flex items-center gap-2">
            <span className="text-purple-300 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />+{xpReward} XP
            </span>
            <span className="text-amber-300 font-semibold flex items-center gap-1">
              <Coins className="w-3 h-3" />+{coinReward}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
