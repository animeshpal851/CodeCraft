import React from 'react';
import { Lock, MapPin } from 'lucide-react';

export const LockedLevel = ({
  levelNumber,
  title,
  subtitle,
  requirement,
  icon = '🔒',
  className = '',
}) => {
  return (
    <div
      className={`relative rounded-3xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#0E131E]/40 p-5 sm:p-6 space-y-3 opacity-75 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:opacity-90 ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 bg-slate-200/80 dark:bg-slate-900/80 px-2 py-0.5 rounded border border-slate-300/80 dark:border-slate-800">
          {levelNumber ? `LEVEL ${levelNumber} • LOCKED` : 'SPECIAL ARENA • LOCKED'}
        </span>
        <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
      </div>

      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <h3 className="text-base font-extrabold text-slate-700 dark:text-slate-300">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-500 font-mono">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {requirement && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <span>{requirement}</span>
        </div>
      )}
    </div>
  );
};
