import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roadmapAPI, progressAPI } from '../services/api';
import {
  GitFork,
  CheckCircle2,
  Lock,
  Unlock,
  ChevronRight,
  Loader2,
  ArrowRight,
  BookOpen,
  Sparkles,
  Binary,
  Layers,
  Terminal,
  Code2,
  Globe,
} from 'lucide-react';

const SUPPORTED_LANGUAGES = ['Python', 'Java', 'C++', 'C'];

export const Roadmap = () => {
  const { user } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState(user?.currentLanguage || 'Python');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRoadmap(selectedLanguage);
  }, [selectedLanguage]);

  const loadRoadmap = async (lang) => {
    setLoading(true);
    try {
      const res = await roadmapAPI.get(lang);
      if (res.data) {
        setRoadmap(res.data);
      }
    } catch (err) {
      console.error('Failed to load roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageSwitch = async (lang) => {
    if (lang === selectedLanguage) return;
    try {
      setSelectedLanguage(lang);
      await progressAPI.setLanguage(lang);
      loadRoadmap(lang);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-sm font-mono text-neutral-500">Loading {selectedLanguage} learning path...</p>
      </div>
    );
  }

  const dsaUnlocked = roadmap?.dsaUnlocked || false;
  const progressPct = roadmap?.progressPercentage || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Header and Language Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-[#222634]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Curriculum Path
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
            <GitFork className="w-6 h-6 text-emerald-500" />
            <span>{selectedLanguage} Learning Roadmap</span>
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">
            Progress through fundamentals, control flow, modular functions, object-oriented concepts, and unlock Data Structures & Algorithms.
          </p>
        </div>

        {/* Language Tabs */}
        <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-[#12141c] rounded-xl border border-neutral-200 dark:border-[#222634] self-start md:self-auto">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              key={lang}
              onClick={() => handleLanguageSwitch(lang)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition cursor-pointer ${
                selectedLanguage === lang
                  ? 'bg-white dark:bg-[#1a1d28] text-emerald-600 dark:text-emerald-400 shadow-sm border border-neutral-200 dark:border-neutral-700/60'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Bar Overview */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              {selectedLanguage} Track Completion
            </span>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
              {progressPct}%
            </span>
          </div>
          <p className="text-xs text-neutral-500">
            {roadmap?.completedTopicsCount || 0} of {roadmap?.totalTopics || 0} curriculum topics completed
          </p>
        </div>

        <div className="w-full sm:w-64">
          <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(5, progressPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Vertical Stages Timeline */}
      <div className="space-y-8 relative before:absolute before:inset-0 before:left-6 before:w-0.5 before:bg-neutral-200 dark:before:bg-[#1f222e] before:hidden md:before:block">
        {(roadmap?.stages || []).map((stage, stageIdx) => {
          const isDSAStage = stage.isDSA;
          const isStageLocked = stage.isLocked;

          return (
            <div key={stage.stageId || stageIdx} className="relative md:pl-16 space-y-4">
              {/* Timeline Indicator Dot */}
              <div
                className={`hidden md:flex absolute left-4 top-2 -translate-x-1/2 w-6 h-6 rounded-full border-2 items-center justify-center font-mono text-[10px] font-bold ${
                  isStageLocked
                    ? 'bg-neutral-100 dark:bg-neutral-900 border-neutral-300 dark:border-neutral-700 text-neutral-400'
                    : 'bg-white dark:bg-[#12141c] border-emerald-500 text-emerald-500 shadow-sm'
                }`}
              >
                {stageIdx + 1}
              </div>

              {/* Stage Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
                      Stage 0{stageIdx + 1}
                    </span>
                    {isDSAStage && (
                      <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold border border-purple-500/20">
                        DSA
                      </span>
                    )}
                    {isStageLocked && (
                      <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.2 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-500">
                        <Lock className="w-2.5 h-2.5" /> Locked
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
                    {stage.name}
                  </h2>
                </div>
                <p className="text-xs text-neutral-500 max-w-md sm:text-right">
                  {stage.description}
                </p>
              </div>

              {/* Topics Grid for this Stage */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stage.topics.map((topic) => {
                  const isCompleted = topic.status === 'completed';
                  const isCurrent = topic.status === 'current';
                  const isTopicLocked = isStageLocked || topic.status === 'locked';

                  return (
                    <div
                      key={topic.topicId}
                      className={`p-5 rounded-2xl border transition-all ${
                        isTopicLocked
                          ? 'bg-neutral-50/60 dark:bg-[#0f1015]/60 border-neutral-200/60 dark:border-[#1a1d28] opacity-75'
                          : isCurrent
                          ? 'bg-white dark:bg-[#12141c] border-emerald-500/60 shadow-md ring-1 ring-emerald-500/20'
                          : 'bg-white dark:bg-[#12141c] border-neutral-200 dark:border-[#222634] shadow-sm hover:border-neutral-300 dark:hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          {isCompleted ? (
                            <span className="flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="w-3 h-3" /> Completed
                            </span>
                          ) : isCurrent ? (
                            <span className="flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500 text-white animate-pulse">
                              Current Focus
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-500">
                              <Lock className="w-2.5 h-2.5" /> Locked
                            </span>
                          )}
                        </div>

                        <span className="text-xs text-neutral-500 font-mono">
                          {topic.solvedQuestions || 0} / {topic.totalQuestions || 0} solved
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                        {topic.name}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mb-3">
                        {topic.description}
                      </p>

                      {/* Learning Objectives Preview */}
                      {topic.learningObjectives && topic.learningObjectives.length > 0 && (
                        <div className="mb-4 space-y-1">
                          {topic.learningObjectives.slice(0, 2).map((obj, i) => (
                            <div key={i} className="flex items-center gap-1.5 text-[11px] text-neutral-600 dark:text-neutral-400">
                              <span className="w-1 h-1 rounded-full bg-emerald-500 shrink-0" />
                              <span className="truncate">{obj}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Action Button */}
                      <Link
                        to={isTopicLocked ? '#' : `/roadmap/topic/${topic.topicId}?language=${selectedLanguage}`}
                        className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition ${
                          isTopicLocked
                            ? 'bg-neutral-100 dark:bg-neutral-800/50 text-neutral-400 cursor-not-allowed'
                            : isCurrent
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                            : 'bg-neutral-100 dark:bg-[#1a1d28] hover:bg-emerald-600 hover:text-white text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        <span>{isCompleted ? 'Review Topic' : isCurrent ? 'Continue Learning' : 'Locked'}</span>
                        {!isTopicLocked && <ChevronRight className="w-3.5 h-3.5" />}
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
