import React from 'react';

export const PlayerAvatar = ({ name = 'Adventurer', level = 1, size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-11 h-11 text-lg',
    lg: 'w-16 h-16 text-2xl',
    xl: 'w-20 h-20 text-3xl',
  };

  const ringSizes = {
    sm: 'p-0.5',
    md: 'p-0.5',
    lg: 'p-1',
    xl: 'p-1',
  };

  const firstLetter = (name && name.charAt(0).toUpperCase()) || 'A';

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {/* Outer Glowing Gradient Ring */}
      <div
        className={`rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 ${ringSizes[size]} shadow-glow-cyan transition-transform duration-300 hover:scale-105`}
      >
        <div
          className={`${sizeClasses[size]} rounded-[14px] bg-[#0B0F17] dark:bg-[#0B0F17] flex items-center justify-center font-bold text-white transition-colors`}
        >
          {firstLetter === 'A' ? '🤖' : firstLetter}
        </div>
      </div>

      {/* Level Tag Floating Badge */}
      {size !== 'sm' && (
        <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-md bg-purple-600 text-white font-mono font-bold text-[9px] shadow-sm border border-purple-400/50">
          L{level}
        </span>
      )}
    </div>
  );
};
