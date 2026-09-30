import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export const LanguageCard = ({
  name,
  monogram,
  description,
  accentColor = '#06B6D4',
  isSelected = false,
  onSelect,
}) => {
  return (
    <div
      onClick={onSelect}
      className={`relative p-6 sm:p-7 rounded-3xl border-2 transition-all duration-300 cursor-pointer flex flex-col justify-between group ${
        isSelected
          ? 'bg-white dark:bg-[#131B2E] border-cyan-500 shadow-lg shadow-cyan-500/15 scale-[1.02]'
          : 'bg-white dark:bg-[#111728] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:scale-[1.01]'
      }`}
    >
      {/* Top Monogram & Selection Indicator */}
      <div className="flex items-center justify-between mb-4">
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center font-mono font-black text-xl transition-transform group-hover:scale-105 ${
            isSelected
              ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/40 shadow-glow-cyan'
              : 'bg-slate-100 dark:bg-[#080C14] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          {monogram}
        </div>

        {isSelected ? (
          <CheckCircle2 className="w-6 h-6 text-cyan-500 shrink-0" />
        ) : (
          <div className="w-6 h-6 rounded-full border border-slate-300 dark:border-slate-700" />
        )}
      </div>

      {/* Language Name & Description */}
      <div className="space-y-1.5">
        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-wide">
          {name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono leading-relaxed">
          {description}
        </p>
      </div>

      {/* Selected Indicator Pill */}
      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <span
          className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
            isSelected ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400'
          }`}
        >
          {isSelected ? 'PRIMARY LANGUAGE' : 'CLICK TO SELECT'}
        </span>
      </div>
    </div>
  );
};
