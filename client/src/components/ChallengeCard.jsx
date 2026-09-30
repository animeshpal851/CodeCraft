import React from 'react';
import { Link } from 'react-router-dom';
import { DifficultyBadge } from './DifficultyBadge';
import { Sparkles, Coins, CheckCircle2, ChevronRight, Skull, Swords } from 'lucide-react';

export const ChallengeCard = ({ challenge }) => {
  const isBoss = challenge.isBoss;
  const isSolved = challenge.isSolved;
  const targetUrl = isBoss
    ? `/boss-battles/${challenge.slug || challenge._id}`
    : `/challenges/${challenge.slug || challenge._id}`;

  return (
    <div
      className={`group relative rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden ${
        isBoss
          ? 'bg-[#15101A] border-red-900/50 hover:border-red-500/80 hover:shadow-glow-red'
          : isSolved
          ? 'bg-[#101826]/80 border-emerald-900/40 hover:border-emerald-500/50'
          : 'bg-[#121826] border-slate-800 hover:border-blue-500/50 hover:shadow-glow-cyan'
      }`}
    >
      {/* Top Banner glow for Boss */}
      {isBoss && (
        <div className="h-1 bg-gradient-to-r from-red-600 via-purple-600 to-amber-500 w-full animate-pulse" />
      )}

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header Row: Difficulty + Category + Solved indicator */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <DifficultyBadge difficulty={challenge.difficulty} isBoss={isBoss} />
              <span className="text-[11px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700">
                {challenge.category || 'General'}
              </span>
            </div>

            {isSolved && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Solved
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors mb-2 flex items-center gap-2">
            {isBoss && <Skull className="w-4 h-4 text-red-400 shrink-0" />}
            <span>{challenge.title}</span>
          </h3>

          {/* Story or Description preview */}
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
            {challenge.story || challenge.description}
          </p>
        </div>

        {/* Footer: Rewards & CTA */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* XP reward */}
            <div className="flex items-center gap-1 text-xs font-mono font-semibold text-purple-300">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>+{challenge.xpReward} XP</span>
            </div>

            {/* Coins reward */}
            <div className="flex items-center gap-1 text-xs font-mono font-semibold text-amber-300">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>+{challenge.coinReward}</span>
            </div>
          </div>

          {/* Action Link */}
          <Link
            to={targetUrl}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              isBoss
                ? 'bg-red-600/20 text-red-300 hover:bg-red-600 hover:text-white border border-red-500/40'
                : isSolved
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                : 'bg-blue-600/20 text-cyan-300 hover:bg-blue-600 hover:text-white border border-cyan-500/40'
            }`}
          >
            {isBoss ? (
              <>
                <Swords className="w-3.5 h-3.5" />
                <span>Battle</span>
              </>
            ) : isSolved ? (
              <>
                <span>Review</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <span>Start Quest</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
};
