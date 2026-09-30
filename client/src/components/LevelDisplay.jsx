import React from 'react';

export const LevelDisplay = ({ level = 1, size = 'md' }) => {
  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg',
  };

  return (
    <div className="flex flex-col items-center shrink-0">
      <div
        className={`${sizeMap[size]} rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 p-0.5 shadow-glow-purple flex items-center justify-center transition-transform hover:scale-105`}
      >
        <div className="w-full h-full bg-[#0B0F17] dark:bg-[#0E1524] rounded-[14px] flex flex-col items-center justify-center font-bold text-white font-mono">
          <span className="text-[9px] text-purple-400 font-bold -mb-1">LVL</span>
          <span>{level}</span>
        </div>
      </div>
    </div>
  );
};
