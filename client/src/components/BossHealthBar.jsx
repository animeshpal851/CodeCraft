import React from 'react';
import { Skull, Swords, Trophy, Sparkles, Coins } from 'lucide-react';

export const BossHealthBar = ({
  bossName = 'Ignis the Dreaded',
  bossTitle = 'Dragon of Dynamic Programming',
  avatar = '🐉',
  lore = '',
  isDefeated = false,
}) => {
  const hpPercent = isDefeated ? 0 : 100;

  return (
    <div className="bg-[#15101A] rounded-2xl border border-red-900/50 p-5 shadow-2xl relative overflow-hidden animate-boss-pulse">
      {/* Background glow banner */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-purple-600 to-amber-500" />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Boss Info */}
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 to-purple-800 p-0.5 shadow-glow-red flex items-center justify-center text-3xl shrink-0">
            <div className="w-full h-full bg-[#0B0F17] rounded-[14px] flex items-center justify-center">
              {avatar || '🐉'}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-red-400 bg-red-950/60 border border-red-500/40 px-2 py-0.5 rounded">
                Boss Encounter
              </span>
              {isDefeated && (
                <span className="text-[11px] font-mono font-bold uppercase text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded flex items-center gap-1">
                  <Trophy className="w-3 h-3" /> Defeated
                </span>
              )}
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1">{bossName}</h2>
            <p className="text-xs text-red-300/80 font-mono">{bossTitle}</p>
          </div>
        </div>

        {/* Boss HP Bar */}
        <div className="w-full md:w-72 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-red-400 font-bold flex items-center gap-1">
              <Skull className="w-3.5 h-3.5" />
              BOSS HP
            </span>
            <span className="text-white font-bold">{hpPercent}%</span>
          </div>

          <div className="w-full h-4 bg-slate-900 rounded-full border border-red-900/60 p-0.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-out ${
                isDefeated
                  ? 'bg-slate-700 w-0'
                  : 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 shadow-glow-red'
              }`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Lore Description */}
      {lore && (
        <p className="mt-3 text-xs text-slate-400 border-t border-slate-800/80 pt-3 leading-relaxed">
          {lore}
        </p>
      )}

      {/* Defeat Banner */}
      {isDefeated && (
        <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-purple-950/80 via-indigo-950/70 to-emerald-950/80 border border-emerald-500/50 flex items-center justify-between flex-wrap gap-3 animate-in zoom-in-95">
          <div className="flex items-center gap-3">
            <div className="text-3xl">👑</div>
            <div>
              <h4 className="text-sm font-black text-emerald-300 font-mono tracking-wider">
                BOSS DEFEATED!
              </h4>
              <p className="text-xs text-slate-300">
                You have bested {bossName} and conquered this trial.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-purple-300 bg-purple-900/50 px-2.5 py-1 rounded-lg border border-purple-500/30 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> +100 XP
            </span>
            <span className="text-xs font-mono font-bold text-amber-300 bg-amber-900/50 px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1">
              <Coins className="w-3.5 h-3.5" /> +100 Coins
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
