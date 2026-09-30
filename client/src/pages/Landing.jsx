import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Play,
  Sparkles,
  ChevronRight,
  Radio,
  Zap,
  Key,
  DoorClosed,
  Cpu,
  ArrowRight,
  Flame,
  Coins,
  CheckCircle2,
} from 'lucide-react';

export const Landing = () => {
  const { isAuthenticated } = useAuth();

  const stagesPreview = [
    { num: '01', title: 'Scanner', icon: Radio, concept: 'Array Traversal' },
    { num: '02', title: 'Signal', icon: Zap, concept: 'String Frequency' },
    { num: '03', title: 'Route', icon: Key, concept: 'Binary Search' },
    { num: '04', title: 'Gate', icon: DoorClosed, concept: 'Stack Check' },
    { num: '05', title: 'Power Core', icon: Cpu, concept: 'Kadane Surge' },
  ];

  return (
    <div className="min-h-[92vh] flex flex-col justify-between px-4 py-8 lg:py-12 transition-colors duration-300">
      <div className="max-w-4xl mx-auto w-full my-auto text-center space-y-8 sm:space-y-10">
        {/* Floating Glowing Power Core Artifact */}
        <div className="relative mx-auto w-24 sm:w-28 h-24 sm:h-28 rounded-full bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-1 shadow-glow-cyan animate-pulse flex items-center justify-center">
          <div className="w-full h-full bg-[#080C14] rounded-full flex items-center justify-center text-4xl sm:text-5xl animate-float">
            💎
          </div>
        </div>

        {/* Hero Title with Gen-Z punchy copy */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-mono font-black uppercase tracking-widest bg-cyan-500/10 dark:bg-cyan-950/80 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
            <span>ORIGINAL CODING ADVENTURE</span>
          </div>

          <h1 className="text-4xl sm:text-7xl font-black tracking-tight text-slate-900 dark:text-white">
            MASTER CODE.<br />
            <span className="bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 bg-clip-text text-transparent">
              COMPLETE QUESTS.
            </span>
          </h1>

          <p className="text-xs sm:text-sm font-mono text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            Think → Code → Test → Submit → Earn XP → Level Up → Conquer Sector Barriers.
          </p>
        </div>

        {/* Cinematic Sector Card */}
        <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-7 sm:p-9 text-slate-700 dark:text-slate-300 font-mono text-xs sm:text-sm leading-relaxed max-w-xl mx-auto text-center space-y-3 shadow-sm dark:shadow-2xl bg-grid-pattern">
          <div className="flex items-center justify-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/30">
              LEVEL 01 EXPEDITION
            </span>
          </div>

          <p className="text-slate-900 dark:text-white font-black text-base sm:text-lg">
            THE LOST POWER CORE
          </p>

          <p className="text-slate-500 dark:text-slate-400 text-xs">
            The power grid has collapsed. Five algorithmic checkpoints guard the stolen reactor. Restore the sector and claim your developer honors.
          </p>
        </div>

        {/* 5 Stages Interactive Preview */}
        <div className="space-y-2 max-w-2xl mx-auto">
          <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-slate-400 dark:text-slate-500">
            LEVEL 01 CHECKPOINTS:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {stagesPreview.map((stg) => {
              const Icon = stg.icon;
              return (
                <div
                  key={stg.num}
                  className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl space-y-1.5 shadow-sm transition-transform hover:scale-105"
                >
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mx-auto text-sm">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                    {stg.num} · {stg.title}
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 uppercase">
                    {stg.concept}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Primary CTA */}
        <div className="pt-2">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-black text-xs sm:text-sm bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan hover:shadow-cyan-500/30 transition-all duration-200 active:scale-95"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>ENTER THE CODE REALM</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-black text-xs sm:text-sm bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan hover:shadow-cyan-500/30 transition-all duration-200 active:scale-95"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START ADVENTURE</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-xs font-mono text-slate-400 dark:text-slate-600 pt-6">
        CodeCraft • Master Code. Complete Quests.
      </footer>
    </div>
  );
};
