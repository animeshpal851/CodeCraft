import React from 'react';

export const DifficultyBadge = ({ difficulty = 'Easy', isBoss = false, className = '' }) => {
  if (isBoss) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-500/10 dark:bg-rose-950/80 border border-rose-500/40 text-rose-600 dark:text-rose-400 shadow-sm animate-pulse ${className}`}
      >
        <span>⚔️ BOSS ARENA</span>
      </span>
    );
  }

  const styles = {
    Easy: 'bg-emerald-500/10 dark:bg-emerald-950/80 border-emerald-500/40 text-emerald-600 dark:text-emerald-400',
    Medium: 'bg-amber-500/10 dark:bg-amber-950/80 border-amber-500/40 text-amber-600 dark:text-amber-400',
    Hard: 'bg-rose-500/10 dark:bg-rose-950/80 border-rose-500/40 text-rose-600 dark:text-rose-400',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border shadow-sm ${
        styles[difficulty] || styles.Easy
      } ${className}`}
    >
      {difficulty}
    </span>
  );
};
