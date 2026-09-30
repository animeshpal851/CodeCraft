import React from 'react';
import { Flame } from 'lucide-react';

export const StreakDisplay = ({ streak = 0, size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1 gap-1',
    md: 'text-xs sm:text-sm px-3.5 py-1.5 gap-1.5',
    lg: 'text-base px-4 py-2 gap-2',
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div
      className={`inline-flex items-center font-mono font-bold rounded-xl border transition-all duration-300 ${
        sizeClasses[size]
      } bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-400 dark:bg-orange-500/10 dark:border-orange-500/30 shadow-sm hover:border-orange-500/50 ${className}`}
    >
      <Flame className={`${iconSizes[size]} text-orange-500 shrink-0 animate-pulse`} />
      <span>{streak} {streak === 1 ? 'Day' : 'Days'}</span>
    </div>
  );
};
