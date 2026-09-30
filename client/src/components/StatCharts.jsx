import React from 'react';
import { Shield, Zap, Sparkles, Skull, CheckCircle2, TrendingUp } from 'lucide-react';

export const StatCharts = ({ distribution = {}, totalSolved = 0, successRate = 0 }) => {
  const easy = distribution.easy || { solved: 0, total: 5 };
  const medium = distribution.medium || { solved: 0, total: 5 };
  const hard = distribution.hard || { solved: 0, total: 5 };
  const boss = distribution.boss || { solved: 0, total: 2 };

  const calcPercent = (solved, total) =>
    total > 0 ? Math.min(100, Math.round((solved / total) * 100)) : 0;

  const tiers = [
    {
      name: 'Easy Quests',
      solved: easy.solved,
      total: easy.total,
      percent: calcPercent(easy.solved, easy.total),
      color: 'from-emerald-500 to-teal-400',
      textColor: 'text-emerald-400',
      icon: Shield,
    },
    {
      name: 'Medium Quests',
      solved: medium.solved,
      total: medium.total,
      percent: calcPercent(medium.solved, medium.total),
      color: 'from-amber-500 to-yellow-400',
      textColor: 'text-amber-400',
      icon: Zap,
    },
    {
      name: 'Hard Quests',
      solved: hard.solved,
      total: hard.total,
      percent: calcPercent(hard.solved, hard.total),
      color: 'from-rose-500 to-pink-500',
      textColor: 'text-rose-400',
      icon: Sparkles,
    },
    {
      name: 'Boss Encounters',
      solved: boss.solved,
      total: boss.total,
      percent: calcPercent(boss.solved, boss.total),
      color: 'from-purple-600 to-red-500',
      textColor: 'text-purple-400',
      icon: Skull,
    },
  ];

  return (
    <div className="bg-[#121826] rounded-2xl border border-slate-800 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-cyan-400" />
          Skill & Difficulty Breakdown
        </h3>
        <span className="text-xs font-mono text-slate-400">
          Accuracy: <strong className="text-cyan-300">{successRate}%</strong>
        </span>
      </div>

      <div className="space-y-4">
        {tiers.map((tier) => {
          const Icon = tier.icon;
          return (
            <div key={tier.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className={`flex items-center gap-1.5 font-semibold ${tier.textColor}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {tier.name}
                </span>
                <span className="text-slate-400">
                  <strong className="text-white">{tier.solved}</strong> / {tier.total} ({tier.percent}%)
                </span>
              </div>

              <div className="w-full h-2 bg-slate-900 rounded-full border border-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${tier.color} transition-all duration-500`}
                  style={{ width: `${Math.max(2, tier.percent)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
