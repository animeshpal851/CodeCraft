import React from 'react';
import { Sparkles, Trophy, CheckCircle2, Coins, ChevronRight, X } from 'lucide-react';
import confetti from 'canvas-confetti';

export const LevelUpModal = ({ levelUpData, onClose }) => {
  if (!levelUpData || !levelUpData.didLevelUp) return null;

  const { oldLevel, newLevel, newTitle, unlockedFeatures = [], coinBonus = 100 } = levelUpData;

  const handleContinue = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#06b6d4', '#f59e0b', '#10b981'],
      });
    } catch (e) {}
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
      <div className="relative bg-white dark:bg-[#121826] border-2 border-purple-500/80 rounded-3xl max-w-md w-full p-6 sm:p-8 text-center space-y-6 shadow-2xl shadow-purple-500/20 overflow-hidden">
        {/* Shimmer background banner */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan-400 via-purple-500 to-amber-400 animate-pulse" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Trophy Glow Badge */}
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-1 mx-auto shadow-glow-purple flex items-center justify-center text-4xl">
          <div className="w-full h-full bg-[#0B0F17] rounded-[22px] flex items-center justify-center">
            👑
          </div>
        </div>

        {/* Level Up Announcement */}
        <div className="space-y-1">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
            LEVEL UP!
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {newTitle || 'Algorithm Knight'}
          </h2>
          <p className="text-xs font-mono text-purple-700 dark:text-purple-300">
            Level {oldLevel} → <strong className="text-slate-900 dark:text-white text-sm">Level {newLevel}</strong>
          </p>
        </div>

        {/* Unlocked Features List */}
        {unlockedFeatures.length > 0 && (
          <div className="bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-left space-y-2.5">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              New Features Unlocked:
            </span>
            <div className="space-y-1.5">
              {unlockedFeatures.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Level Up Coin Reward */}
        <div className="flex items-center justify-center gap-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/40 p-3 rounded-xl text-xs font-mono">
          <span className="text-slate-600 dark:text-slate-400">Rank Reward:</span>
          <span className="text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
            <Coins className="w-4 h-4 text-amber-500" /> +{coinBonus} Gold Coins
          </span>
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          className="w-full py-3.5 rounded-2xl font-bold text-xs bg-gradient-to-r from-purple-600 to-cyan-500 text-white hover:opacity-95 shadow-glow-purple flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <span>CONTINUE QUEST</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
