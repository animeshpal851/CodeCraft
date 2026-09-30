import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { questsAPI } from '../services/api';
import { DifficultyBadge } from '../components/DifficultyBadge';
import {
  Sword,
  Shield,
  Trophy,
  Sparkles,
  Coins,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Lock,
  Loader2,
  ArrowRight,
} from 'lucide-react';

export const QuestDetails = () => {
  const { idOrSlug } = useParams();
  const [quest, setQuest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuest();
  }, [idOrSlug]);

  const fetchQuest = async () => {
    setLoading(true);
    try {
      const res = await questsAPI.getOne(idOrSlug);
      if (res.data.success) {
        setQuest(res.data.quest);
      }
    } catch (err) {
      console.error('[Quest Details] Error:', err);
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

  if (!quest) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Quest Campaign Not Found</h2>
        <Link to="/quests" className="text-cyan-400 hover:underline">
          Return to Quests
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <Link
        to="/quests"
        className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Quest Campaigns
      </Link>

      {/* Header Banner */}
      <div className="bg-[#121826] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-[11px] font-mono font-bold uppercase text-cyan-400 bg-cyan-950/80 border border-cyan-500/40 px-2.5 py-0.5 rounded">
            Campaign Overview
          </span>
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-purple-300 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> +{quest.xpReward} Campaign XP
            </span>
            <span className="text-amber-300 font-bold flex items-center gap-1">
              <Coins className="w-3.5 h-3.5" /> +{quest.coinReward} Coins
            </span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{quest.title}</h1>
        <p className="text-xs text-slate-300 italic bg-[#090D14] p-4 rounded-2xl border border-slate-800 leading-relaxed">
          "{quest.story}"
        </p>
      </div>

      {/* Campaign Steps Timeline */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Sword className="w-5 h-5 text-cyan-400" />
          Sequential Campaign Steps
        </h2>

        <div className="space-y-4">
          {(quest.steps || []).map((step, idx) => {
            const isBoss = step.isBoss;
            const targetUrl = isBoss
              ? `/boss-battles/${step.slug || step._id}`
              : `/challenges/${step.slug || step._id}`;

            return (
              <div
                key={step._id || idx}
                className={`rounded-2xl border p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition ${
                  step.isCompleted
                    ? 'bg-[#10192A] border-emerald-500/40'
                    : 'bg-[#121826] border-slate-800 hover:border-blue-500/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-sm shrink-0 ${
                      step.isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {step.isCompleted ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white">{step.title}</h3>
                      <DifficultyBadge difficulty={step.difficulty} isBoss={step.isBoss} />
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1">{step.story || step.mission || 'Solve the algorithmic puzzle to advance.'}</p>
                  </div>
                </div>

                <Link
                  to={targetUrl}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition ${
                    step.isCompleted
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      : 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  }`}
                >
                  <span>{step.isCompleted ? 'Review Code' : 'Enter Quest Step'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
