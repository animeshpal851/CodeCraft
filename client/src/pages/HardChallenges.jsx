import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { questsAPI } from '../services/api';
import {
  Brain,
  Sparkles,
  Coins,
  CheckCircle2,
  ArrowRight,
  Loader2,
  BookOpen,
  Terminal,
  Activity,
  Lightbulb,
  Cpu,
  Layers,
} from 'lucide-react';

export const HardChallenges = () => {
  const { user } = useAuth();
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHardQuests();
  }, []);

  const fetchHardQuests = async () => {
    setLoading(true);
    try {
      const res = await questsAPI.getUnderstandThenSolve();
      if (res.data.success) {
        setQuests(res.data.quests || []);
      }
    } catch (err) {
      console.error('[HardChallenges] Error loading quests:', err);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { num: '01', name: 'Understand', desc: 'Break down problem mechanics & input constraints' },
    { num: '02', name: 'Analyze', desc: 'Trace invariants & step-by-step example states' },
    { num: '03', name: 'Plan', desc: 'Evaluate O(N) trade-offs & progressive hints' },
    { num: '04', name: 'Code & Test', desc: 'Implement solution in Python, C++, Java, or JS' },
    { num: '05', name: 'Complexity & Solve', desc: 'Verify Big-O runtime & performance limits' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      {/* 1. ARCHITECTURAL HERO BANNER */}
      <div className="relative rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/25">
                // ARCHITECTURAL DEEP-DIVE
              </span>
              <span className="text-[10px] font-mono text-neutral-500">
                Advanced Algorithmic Thinking
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight flex items-center gap-2.5">
              <Brain className="w-7 h-7 text-purple-500" />
              <span>Understand-Then-Solve Mode</span>
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
              Designed for complex interview algorithms. Rather than jumping straight into code,
              master problems through structured multi-phase analysis before writing your first line.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-center">
              <span className="text-xl font-mono font-bold text-purple-600 dark:text-purple-400 block">
                +250 XP
              </span>
              <span className="text-[10px] font-mono text-neutral-500 uppercase">Per Challenge</span>
            </div>
          </div>
        </div>

        {/* 5-Phase Workflow Strip */}
        <div className="pt-4 border-t border-neutral-100 dark:border-[#202226]">
          <div className="text-[11px] font-mono text-neutral-500 uppercase mb-3">
            Structured Algorithmic Workflow:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {steps.map((s, idx) => (
              <div
                key={s.num}
                className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] space-y-1"
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-bold text-purple-600 dark:text-purple-400">Step {s.num}</span>
                  <span className="text-neutral-400">0{idx + 1}/05</span>
                </div>
                <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 font-mono">
                  {s.name}
                </div>
                <p className="text-[10px] text-neutral-500 leading-tight font-mono">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. CHALLENGES DIRECTORY */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-neutral-900 dark:text-neutral-100">
            Available Hard Challenges ({quests.length})
          </h2>
        </div>

        {loading ? (
          <div className="min-h-[25vh] flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-purple-500 animate-spin" />
          </div>
        ) : quests.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl">
            <p className="text-xs font-mono text-neutral-500">No hard challenges currently available.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quests.map((quest) => {
              const isCompleted =
                quest.isCompleted ||
                (user?.completedQuests || []).some(
                  (cq) => (cq._id || cq).toString() === quest._id.toString()
                );

              return (
                <div
                  key={quest._id}
                  className={`group rounded-2xl bg-white dark:bg-[#151618] border transition-all duration-200 flex flex-col justify-between p-6 hover:border-purple-500/50 hover:shadow-subtle ${
                    isCompleted
                      ? 'border-purple-500/30 dark:border-purple-500/25 bg-purple-50/10 dark:bg-purple-950/5'
                      : 'border-neutral-200 dark:border-[#26272b]'
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Top Badges */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/25">
                          Hard · Deep-Dive
                        </span>
                        <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-[#1c1d20] px-2 py-0.5 rounded border border-neutral-200 dark:border-[#26272b]">
                          {quest.technicalTopic}
                        </span>
                      </div>

                      {isCompleted && (
                        <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Solved</span>
                        </span>
                      )}
                    </div>

                    {/* Title & Lore */}
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">
                        {quest.title}
                      </h3>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-mono">
                        "{quest.storyLore}"
                      </p>
                    </div>

                    {/* Guided Workflow Features Chips */}
                    {quest.guidedWorkflow && (
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-100 dark:bg-[#202226] text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                          <Lightbulb className="w-3 h-3 text-amber-500" />
                          3 Progressive Hints
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-100 dark:bg-[#202226] text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                          <Cpu className="w-3 h-3 text-purple-500" />
                          {quest.guidedWorkflow.complexityAnalysis?.time || 'O(N)'} Optimal
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Bar */}
                  <div className="mt-5 pt-3.5 border-t border-neutral-100 dark:border-[#202226] flex items-center justify-between">
                    <div className="flex items-center gap-2.5 text-xs font-mono">
                      <span className="text-purple-600 dark:text-purple-400 font-semibold flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-purple-500" />
                        <span>+{quest.xpReward} XP</span>
                      </span>
                      <span className="text-amber-500 font-semibold flex items-center gap-1">
                        <Coins className="w-3 h-3" />
                        <span>+{quest.coinReward}</span>
                      </span>
                    </div>

                    <Link
                      to={`/understand-solve/${quest._id}`}
                      className="px-4 py-1.5 rounded-xl text-xs font-mono font-bold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-1.5 shadow-sm btn-press"
                    >
                      <span>{isCompleted ? 'Review Deep-Dive' : 'Start Guided Flow'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
