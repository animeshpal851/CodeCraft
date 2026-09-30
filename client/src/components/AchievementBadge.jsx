import React from 'react';
import { Trophy, CheckCircle, Lock, Sparkles, Coins } from 'lucide-react';

export const AchievementBadge = ({ achievement }) => {
  const {
    name,
    description,
    requirement,
    icon = '🏆',
    xpReward = 50,
    coinReward = 50,
    isUnlocked = false,
    unlockedAt,
    currentProgress = 0,
    requirementValue = 1,
    progressPercent = 0,
  } = achievement;

  return (
    <div
      className={`relative rounded-2xl border p-4 transition-all duration-300 flex flex-col justify-between ${
        isUnlocked
          ? 'bg-[#131C2E] border-purple-500/40 shadow-glow-purple'
          : 'bg-[#101522]/60 border-slate-800 opacity-80'
      }`}
    >
      <div>
        {/* Header: Icon + Status */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
              isUnlocked
                ? 'bg-purple-500/20 border border-purple-500/40'
                : 'bg-slate-800/80 border border-slate-700 grayscale'
            }`}
          >
            {icon}
          </div>

          {isUnlocked ? (
            <span className="flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded-md">
              <CheckCircle className="w-3 h-3" /> Unlocked
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[11px] font-mono text-slate-400 bg-slate-800/60 border border-slate-700 px-2 py-0.5 rounded-md">
              <Lock className="w-3 h-3 text-slate-500" /> Locked
            </span>
          )}
        </div>

        {/* Title & Description */}
        <h4 className="text-sm font-bold text-white mb-1">{name}</h4>
        <p className="text-xs text-slate-400 leading-relaxed mb-3">{description}</p>
      </div>

      {/* Footer: Progress or Unlock Date + Rewards */}
      <div className="pt-3 border-t border-slate-800/80">
        {!isUnlocked ? (
          <div className="space-y-1 mb-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Progress</span>
              <span>
                {currentProgress} / {requirementValue} ({progressPercent}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="text-[10px] font-mono text-slate-400 mb-2">
            Unlocked on {new Date(unlockedAt).toLocaleDateString()}
          </div>
        )}

        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-[11px] text-slate-500">Reward:</span>
          <div className="flex items-center gap-2">
            <span className="text-purple-300 font-semibold flex items-center gap-0.5">
              <Sparkles className="w-3 h-3" />+{xpReward} XP
            </span>
            <span className="text-amber-300 font-semibold flex items-center gap-0.5">
              <Coins className="w-3 h-3" />+{coinReward}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
