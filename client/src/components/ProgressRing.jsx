import React from 'react';

export const ProgressRing = ({
  progress = 0, // 0 to 100
  size = 120,
  strokeWidth = 8,
  icon = '💎',
  label = 'CORE RECOVERY',
  className = '',
}) => {
  const safeProgress = Math.min(100, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (safeProgress / 100) * circumference;

  return (
    <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200 dark:text-slate-800 transition-colors duration-300"
            fill="transparent"
          />

          {/* Gradient Definition */}
          <defs>
            <linearGradient id="powerCoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>

          {/* Animated Progress Stroke */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#powerCoreGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Artifact Core */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl sm:text-3xl animate-float">{icon}</span>
          <span className="font-mono font-black text-xs sm:text-sm text-cyan-600 dark:text-cyan-400 mt-0.5">
            {safeProgress}%
          </span>
        </div>
      </div>

      {label && (
        <span className="mt-2 text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
          {label}
        </span>
      )}
    </div>
  );
};
