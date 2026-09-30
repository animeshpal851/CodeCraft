import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { PlayerAvatar } from '../components/PlayerAvatar';
import {
  Trophy,
  Sparkles,
  Flame,
  Coins,
  Shield,
  Loader2,
  Medal,
  Crown,
} from 'lucide-react';

export const HallOfCoders = () => {
  const [coders, setCoders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoders();
  }, []);

  const fetchCoders = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers().catch(() => ({ data: { success: false, users: [] } }));
      if (res.data.success && res.data.users) {
        // Sort by XP descending
        const sorted = [...res.data.users].sort((a, b) => (b.xp || 0) - (a.xp || 0));
        setCoders(sorted);
      } else {
        setCoders([
          { _id: '1', name: 'Alex Developer', title: 'Rookie', level: 1, xp: 215, coins: 215, streak: 3 },
          { _id: '2', name: 'CodeCraft Master', title: 'Bug Hunter', level: 4, xp: 500, coins: 300, streak: 5 },
        ]);
      }
    } catch (err) {
      console.error('[Hall of Coders] Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  const top1 = coders[0];
  const top2 = coders[1];
  const top3 = coders[2];

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 space-y-8 transition-colors duration-300">
      {/* Header */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-mono font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
          GLOBAL REALM ARCHIVES
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
          HALL OF CODERS
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          Honoring the leading adventurers who have solved sector security gates and claimed Power Cores.
        </p>
      </div>

      {/* Top 3 Podium Cards */}
      {coders.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          {/* #2 Rank */}
          {top2 && (
            <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center space-y-3 shadow-sm order-2 sm:order-1 self-end">
              <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono font-black flex items-center justify-center mx-auto text-sm">
                🥈 #2
              </div>
              <PlayerAvatar name={top2.name} level={top2.level || 1} size="lg" className="mx-auto" />
              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-base truncate">{top2.name}</h3>
                <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 font-bold uppercase">{top2.title || 'Rookie'}</span>
              </div>
              <div className="text-xs font-mono font-black text-purple-600 dark:text-purple-300">
                {top2.xp || 0} XP
              </div>
            </div>
          )}

          {/* #1 Champion */}
          {top1 && (
            <div className="bg-gradient-to-b from-amber-500/15 via-white to-white dark:from-amber-950/40 dark:via-[#111728] dark:to-[#111728] border-2 border-amber-500/70 rounded-3xl p-7 text-center space-y-3 shadow-lg shadow-amber-500/10 order-1 sm:order-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-500 font-mono font-black flex items-center justify-center mx-auto text-xl shadow-glow-gold">
                👑 #1
              </div>
              <PlayerAvatar name={top1.name} level={top1.level || 1} size="xl" className="mx-auto" />
              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-lg truncate">{top1.name}</h3>
                <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold uppercase">SECTOR CHAMPION</span>
              </div>
              <div className="text-sm font-mono font-black text-amber-600 dark:text-amber-300">
                {top1.xp || 0} XP
              </div>
            </div>
          )}

          {/* #3 Rank */}
          {top3 && (
            <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center space-y-3 shadow-sm order-3 self-end">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 font-mono font-black flex items-center justify-center mx-auto text-sm">
                🥉 #3
              </div>
              <PlayerAvatar name={top3.name} level={top3.level || 1} size="lg" className="mx-auto" />
              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-base truncate">{top3.name}</h3>
                <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 font-bold uppercase">{top3.title || 'Rookie'}</span>
              </div>
              <div className="text-xs font-mono font-black text-purple-600 dark:text-purple-300">
                {top3.xp || 0} XP
              </div>
            </div>
          )}
        </div>
      )}

      {/* Complete Roster List */}
      <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {coders.map((coder, idx) => (
            <div
              key={coder._id || idx}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all text-xs font-mono"
            >
              <div className="flex items-center gap-4">
                <span className="w-7 text-center font-black text-slate-400">
                  #{idx + 1}
                </span>
                <PlayerAvatar name={coder.name} level={coder.level || 1} size="sm" />
                <div>
                  <span className="font-black text-slate-900 dark:text-white block text-sm">
                    {coder.name}
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase">
                    LVL {coder.level || 1} · {coder.title || 'Rookie'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-purple-600 dark:text-purple-300 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" /> {coder.xp || 0} XP
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-500" /> {coder.coins || 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
