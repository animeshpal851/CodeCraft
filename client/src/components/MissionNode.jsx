import React from 'react';
import { CheckCircle2, Lock, ChevronRight, Sparkles } from 'lucide-react';

export const MissionNode = ({
  stageIndex = 0,
  title,
  concept,
  icon: Icon,
  status = 'locked', // 'completed' | 'active' | 'locked'
  xpReward = 20,
  onClick,
  className = '',
}) => {
  const isCompleted = status === 'completed';
  const isActive = status === 'active';
  const isLocked = status === 'locked';

  const containerStyles = {
    completed:
      'bg-white dark:bg-[#10192A] border-emerald-500/40 hover:border-emerald-500 shadow-sm text-slate-800 dark:text-slate-100 cursor-pointer',
    active:
      'bg-gradient-to-r from-blue-50/80 to-cyan-50/80 dark:from-[#151D2F] dark:to-[#172338] border-2 border-cyan-500/80 shadow-glow-cyan text-slate-900 dark:text-white cursor-pointer scale-[1.01]',
    locked:
      'bg-slate-100/70 dark:bg-[#0E131E]/50 border-slate-200 dark:border-slate-800/80 opacity-60 text-slate-500 dark:text-slate-500 cursor-not-allowed',
  };

  const iconStyles = {
    completed:
      'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30',
    active:
      'bg-cyan-500/20 dark:bg-cyan-500/30 text-cyan-600 dark:text-cyan-300 border border-cyan-500 shadow-sm animate-pulse',
    locked:
      'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 border border-slate-300 dark:border-slate-700',
  };

  return (
    <div
      onClick={!isLocked ? onClick : undefined}
      className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-300 ${
        containerStyles[status]
      } ${className}`}
    >
      <div className="flex items-start sm:items-center gap-4">
        {/* Node Icon Avatar */}
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 font-bold ${
            iconStyles[status]
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-500 dark:text-emerald-400" />
          ) : isLocked ? (
            <Lock className="w-5 h-5" />
          ) : Icon ? (
            <Icon className="w-6 h-6" />
          ) : (
            <span>{stageIndex + 1}</span>
          )}
        </div>

        {/* Text Info */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-mono uppercase font-bold text-slate-500 dark:text-slate-400">
              STAGE {stageIndex + 1}
            </span>
            {isActive && (
              <span className="text-[9px] font-mono font-bold uppercase text-cyan-700 dark:text-cyan-300 bg-cyan-100 dark:bg-cyan-950 px-2 py-0.5 rounded border border-cyan-300 dark:border-cyan-500/50">
                ACTIVE MISSION
              </span>
            )}
            {isCompleted && (
              <span className="text-[9px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-500/50">
                ✓ COMPLETED
              </span>
            )}
            {concept && (
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                • {concept}
              </span>
            )}
          </div>

          <h3 className="text-base font-extrabold">{title}</h3>
        </div>
      </div>

      {/* Rewards & Action */}
      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
        <div className="flex items-center gap-1 text-xs font-mono font-bold text-purple-600 dark:text-purple-300">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>+{xpReward} XP</span>
        </div>

        {!isLocked ? (
          <button
            type="button"
            className={`px-4 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 transition ${
              isActive
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>{isCompleted ? 'Review' : 'Enter'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="flex items-center gap-1 text-xs font-mono text-slate-400">
            <Lock className="w-3.5 h-3.5" />
            <span>Locked</span>
          </div>
        )}
      </div>
    </div>
  );
};
