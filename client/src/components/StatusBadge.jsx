import React from 'react';
import { CheckCircle2, Lock, Sparkles, AlertTriangle, Shield } from 'lucide-react';

export const StatusBadge = ({
  variant = 'default', // 'active' | 'completed' | 'locked' | 'rank' | 'danger' | 'warning' | 'default'
  children,
  icon: CustomIcon,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'text-[9px] px-2 py-0.5 gap-1',
    md: 'text-[11px] px-2.5 py-0.5 gap-1.5',
    lg: 'text-xs px-3 py-1 gap-2',
  };

  const variants = {
    active: 'bg-cyan-500/10 border-cyan-500/40 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/80 dark:border-cyan-500/50 shadow-sm',
    completed: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/80 dark:border-emerald-500/50 shadow-sm',
    locked: 'bg-slate-200 border-slate-300 text-slate-600 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-400',
    rank: 'bg-purple-500/10 border-purple-500/40 text-purple-700 dark:text-purple-300 dark:bg-purple-950/80 dark:border-purple-500/50 shadow-sm',
    danger: 'bg-rose-500/10 border-rose-500/40 text-rose-700 dark:text-rose-300 dark:bg-rose-950/80 dark:border-rose-500/50',
    warning: 'bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-300 dark:bg-amber-950/80 dark:border-amber-500/50',
    default: 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300',
  };

  const defaultIcons = {
    active: <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping" />,
    completed: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />,
    locked: <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />,
    rank: <Sparkles className="w-3.5 h-3.5 text-purple-500 shrink-0" />,
    danger: <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />,
    warning: <Shield className="w-3.5 h-3.5 text-amber-500 shrink-0" />,
  };

  return (
    <span
      className={`inline-flex items-center font-mono font-bold uppercase tracking-wider rounded-lg border transition-colors duration-200 ${
        sizeClasses[size]
      } ${variants[variant] || variants.default} ${className}`}
    >
      {CustomIcon ? <CustomIcon className="w-3.5 h-3.5 shrink-0" /> : defaultIcons[variant]}
      <span>{children}</span>
    </span>
  );
};
