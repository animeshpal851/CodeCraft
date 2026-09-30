import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { questsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Sword,
  Shield,
  Trophy,
  Sparkles,
  Coins,
  Lock,
  CheckCircle2,
  ChevronRight,
  Loader2,
  ListOrdered,
} from 'lucide-react';

export const Quests = () => {
  const { user } = useAuth();
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuests();
  }, []);

  const fetchQuests = async () => {
    setLoading(true);
    try {
      const res = await questsAPI.getAll();
      if (res.data.success) {
        setQuests(res.data.quests);
      }
    } catch (err) {
      console.error('[Quests] Error fetching:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-950/40 via-[#121826] to-purple-950/40 border border-blue-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 p-0.5 shadow-glow-cyan flex items-center justify-center text-3xl shrink-0">
            <div className="w-full h-full bg-[#0B0F17] rounded-[14px] flex items-center justify-center text-cyan-400">
              <Sword className="w-8 h-8" />
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono font-bold uppercase text-cyan-400">
              Storyline Quest Chains
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
              Multi-Stage Coding Campaigns
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Embark on connected algorithmic campaigns where solving one challenge unlocks the next until the final boss.
            </p>
          </div>
        </div>

        {/* User Rank HUD */}
        <div className="bg-slate-900/90 border border-slate-700 px-5 py-3 rounded-2xl flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Your Rank</span>
            <span className="text-sm font-bold text-cyan-300 font-mono">
              Level {user?.level || 1} • {user?.title || 'Rookie'}
            </span>
          </div>
        </div>
      </div>

      {/* Quest Chains Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {quests.map((quest) => {
          const isUnlocked = quest.isUnlocked;
          return (
            <div
              key={quest._id}
              className={`rounded-3xl border p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                !isUnlocked
                  ? 'bg-[#0E131E]/60 border-slate-800/80 opacity-75'
                  : quest.isCompleted
                  ? 'bg-[#10192A] border-emerald-500/40 shadow-sm'
                  : 'bg-[#121826] border-slate-800 hover:border-blue-500/50 hover:shadow-glow-cyan'
              }`}
            >
              <div>
                {/* Header: Level lock + Badge */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    {isUnlocked ? (
                      <span className="text-[11px] font-mono font-bold uppercase text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                        Unlocked
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono font-bold uppercase text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" />
                        Requires Level {quest.requiredLevel}
                      </span>
                    )}

                    {quest.isCompleted && (
                      <span className="text-[11px] font-mono font-bold uppercase text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    )}
                  </div>

                  <span className="text-2xl">{quest.badgeReward || '👑'}</span>
                </div>

                {/* Title & Lore */}
                <h3 className="text-xl font-extrabold text-white mb-2">{quest.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed italic bg-[#090D14] p-3.5 rounded-xl border border-slate-800/80 mb-4">
                  "{quest.story}"
                </p>

                {/* Steps Checklist */}
                <div className="space-y-2 mb-6">
                  <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                    Quest Steps ({quest.completedCount}/{quest.totalSteps} Completed):
                  </span>
                  <div className="space-y-1.5">
                    {(quest.steps || []).map((step, idx) => (
                      <div
                        key={step._id || idx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#090D14] border border-slate-800/80 text-xs font-mono"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-slate-800 text-[10px] flex items-center justify-center font-bold text-slate-400">
                            {idx + 1}
                          </span>
                          <span className={step.isCompleted ? 'text-slate-400 line-through' : 'text-slate-200 font-semibold'}>
                            {step.title}
                          </span>
                        </div>

                        {step.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <span className="text-[10px] text-slate-500 uppercase">{step.difficulty}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Rewards & CTA */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-purple-300 font-semibold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" /> +{quest.xpReward} XP
                  </span>
                  <span className="text-amber-300 font-semibold flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-amber-400" /> +{quest.coinReward} Coins
                  </span>
                </div>

                {isUnlocked ? (
                  <Link
                    to={`/quests/${quest.slug || quest._id}`}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-glow-cyan flex items-center gap-1.5 transition"
                  >
                    <span>{quest.isCompleted ? 'Revisit Campaign' : 'Continue Campaign'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    disabled
                    className="px-4 py-2 rounded-xl text-xs font-mono text-slate-500 bg-slate-800/50 border border-slate-700 cursor-not-allowed flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Locked (Lvl {quest.requiredLevel})</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
