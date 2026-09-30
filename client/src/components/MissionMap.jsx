import React from 'react';
import {
  Terminal,
  Radio,
  Zap,
  ShieldAlert,
  Repeat,
  Layers,
  Cpu,
  Boxes,
  CheckCircle2,
  Lock,
  Sparkles,
} from 'lucide-react';

const STAGE_CONFIG = [
  {
    icon: Terminal,
    code: 'M01',
    title: 'Wake the Terminal',
    concept: 'Output / System Print',
    tag: 'SECTOR GATE',
  },
  {
    icon: Radio,
    code: 'M02',
    title: 'Store the Signal',
    concept: 'Variables & String IO',
    tag: 'FREQUENCY RELAY',
  },
  {
    icon: Zap,
    code: 'M03',
    title: 'Calculate Energy',
    concept: 'Input + Arithmetic Sum',
    tag: 'BATTERY BANK',
  },
  {
    icon: ShieldAlert,
    code: 'M04',
    title: 'Check the Gate',
    concept: 'Conditions & Thresholds',
    tag: 'SECURITY BARRIER',
  },
  {
    icon: Repeat,
    code: 'M05',
    title: 'Count the Pulses',
    concept: 'Sequential Loops (1 to N)',
    tag: 'ANTENNA COIL',
  },
  {
    icon: Layers,
    code: 'M06',
    title: 'Power Sequence',
    concept: 'Loops + Accumulator',
    tag: 'POWER CONDUIT',
  },
  {
    icon: Cpu,
    code: 'M07',
    title: 'Create the Scanner',
    concept: 'Functions & Logic Comparison',
    tag: 'SCANNER LAB',
  },
  {
    icon: Boxes,
    code: 'M08',
    title: 'First Data Pack',
    concept: 'Arrays & Peak Energy Search',
    tag: 'CORE MATRIX [BOSS]',
  },
];

export const MissionMap = ({
  steps = [],
  completedIds = new Set(),
  activeStageIndex = 0,
  onSelectStage,
  className = '',
}) => {
  return (
    <div className={`relative max-w-3xl mx-auto py-6 px-4 ${className}`}>
      {/* Background Subtle Connector Line */}
      <div className="absolute top-12 bottom-12 left-8 sm:left-1/2 -translate-x-1/2 w-1 bg-slate-200 dark:bg-slate-800 rounded-full" />

      {/* Mission Nodes Stack */}
      <div className="relative space-y-7 sm:space-y-10">
        {steps.map((step, idx) => {
          const config = STAGE_CONFIG[idx] || {
            icon: Cpu,
            code: `M0${idx + 1}`,
            title: step.title,
            concept: step.concept || 'Algorithmic Mission',
            tag: 'SECTOR CHECKPOINT',
          };
          const Icon = config.icon;
          const isCompleted = completedIds.has(step._id);
          const isUnlocked = idx === 0 || completedIds.has(steps[idx - 1]?._id);
          const isCurrent = isUnlocked && !isCompleted;
          const isEven = idx % 2 === 0;

          return (
            <div
              key={step._id || idx}
              className={`relative flex items-center gap-4 sm:gap-8 ${
                isEven ? 'sm:flex-row' : 'sm:flex-row-reverse'
              }`}
            >
              {/* Central Glowing Node Button */}
              <div className="relative z-10 flex items-center justify-center shrink-0 sm:mx-auto">
                <button
                  type="button"
                  onClick={() => isUnlocked && onSelectStage && onSelectStage(idx)}
                  disabled={!isUnlocked}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center font-bold transition-all duration-300 ${
                    isCompleted
                      ? 'bg-emerald-500/10 dark:bg-emerald-950/80 border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-md shadow-emerald-500/20 hover:scale-105 cursor-pointer'
                      : isCurrent
                      ? 'bg-cyan-500/15 dark:bg-cyan-950/90 border-2 border-cyan-400 text-cyan-600 dark:text-cyan-300 shadow-glow-cyan animate-pulse-halo scale-110 cursor-pointer'
                      : 'bg-slate-100 dark:bg-[#080C14] border border-slate-300 dark:border-slate-800 text-slate-400 dark:text-slate-600 opacity-60 cursor-not-allowed'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                  ) : !isUnlocked ? (
                    <Lock className="w-6 h-6 text-slate-400" />
                  ) : (
                    <Icon className="w-7 h-7 text-cyan-500 dark:text-cyan-400" />
                  )}
                </button>

                {/* Pulsing Tag for Current Active Stage */}
                {isCurrent && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase tracking-wider bg-cyan-500 text-black shadow-glow-cyan shrink-0 whitespace-nowrap">
                    CURRENT RUN
                  </span>
                )}
              </div>

              {/* Side Quest Card */}
              <div
                onClick={() => isUnlocked && onSelectStage && onSelectStage(idx)}
                className={`flex-1 group cursor-pointer transition-all duration-200 ${
                  !isUnlocked ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
                }`}
              >
                <div
                  className={`p-4 sm:p-5 rounded-2xl border transition-all duration-300 ${
                    isCurrent
                      ? 'bg-white dark:bg-[#131B2E] border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                      : isCompleted
                      ? 'bg-white dark:bg-[#101726] border-emerald-500/30 hover:border-emerald-500/60'
                      : 'bg-slate-50 dark:bg-[#080C14] border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                      {config.code} · {config.tag}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-purple-600 dark:text-purple-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-purple-500" />+{step.xpReward || 20} XP
                    </span>
                  </div>

                  <h3 className="text-base font-black text-slate-900 dark:text-white mt-1 group-hover:text-cyan-500 transition-colors">
                    {step.title}
                  </h3>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {step.concept ? `Concept: ${step.concept}` : config.concept}
                    </p>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                      {step.difficulty || 'Beginner'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
