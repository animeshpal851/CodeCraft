import React from 'react';

export const Logo = ({ className = '', collapsed = false, size = 'default' }) => {
  const isCompact = size === 'sm';
  const emblemSize = isCompact ? 'w-8 h-8' : 'w-10 h-10';

  return (
    <div className={`flex items-center gap-3 group select-none ${className}`}>
      {/* Icon Emblem: Hilt & Brackets Squircle Crest */}
      <div
        className={`relative ${emblemSize} rounded-xl bg-neutral-100/90 dark:bg-[#151618] border border-neutral-200/90 dark:border-[#26272b] flex items-center justify-center transition-all duration-200 group-hover:scale-105 group-hover:border-emerald-500/40 group-hover:shadow-[0_0_14px_rgba(16,185,129,0.2)] shrink-0 overflow-hidden`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 transform transition-transform duration-200 group-hover:rotate-1"
        >
          <defs>
            {/* Emerald Gradient for Syntax Brackets */}
            <linearGradient id="crestEmeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>

            {/* Amber Gradient for Energy Slash Blade */}
            <linearGradient id="crestAmberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>

            {/* Spark Glow Filter */}
            <filter id="crestSparkGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="1" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Left Code Bracket < */}
          <path
            d="M11 9L5.5 16L11 23"
            stroke="url(#crestEmeraldGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Right Code Bracket > */}
          <path
            d="M21 9L26.5 16L21 23"
            stroke="url(#crestEmeraldGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Diagonal Energy Blade Slash */}
          <path
            d="M23 6L9 26"
            stroke="url(#crestAmberGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Crossguard Hilt Element */}
          <path
            d="M12.5 12.5L19.5 19.5"
            stroke="url(#crestAmberGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Glowing Center Crossguard Spark */}
          <circle
            cx="16"
            cy="16"
            r="2.2"
            fill="#fbbf24"
            filter="url(#crestSparkGlow)"
          />

          {/* Spark Core Highlight */}
          <circle cx="16" cy="16" r="1" fill="#ffffff" />
        </svg>
      </div>

      {/* Typography Brand & Subtitle */}
      {!collapsed && (
        <div className="flex flex-col justify-center leading-tight">
          <div className="flex items-center gap-1">
            <span className="font-extrabold text-base tracking-tight text-neutral-900 dark:text-neutral-50 transition-colors">
              Code<span className="text-emerald-500">Craft</span>
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400 font-medium transition-colors">
            SKILL TREE // RUNNER
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
