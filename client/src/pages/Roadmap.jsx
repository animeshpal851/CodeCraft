import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roadmapAPI, usersAPI } from '../services/api';
import {
  GitFork,
  CheckCircle2,
  Lock,
  Unlock,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Loader2,
  BookOpen,
  Sparkles,
  Binary,
  Layers,
  Code2,
  Globe,
  Terminal,
  Cpu,
  ShieldCheck,
  Check,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

const LANGUAGE_META = {
  Python: {
    color: 'emerald',
    badge: 'Python 3.11',
    accentBorder: 'border-emerald-500/30 hover:border-emerald-500',
    accentBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    barBg: 'bg-emerald-500',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    iconBg: 'bg-emerald-500/15 text-emerald-500',
    heroGradient: 'from-emerald-500/20 via-transparent to-transparent',
  },
  Java: {
    color: 'amber',
    badge: 'Java 17 LTS',
    accentBorder: 'border-amber-500/30 hover:border-amber-500',
    accentBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    barBg: 'bg-amber-500',
    buttonBg: 'bg-amber-600 hover:bg-amber-500 text-white',
    iconBg: 'bg-amber-500/15 text-amber-500',
    heroGradient: 'from-amber-500/20 via-transparent to-transparent',
  },
  'C++': {
    color: 'blue',
    badge: 'C++20',
    accentBorder: 'border-blue-500/30 hover:border-blue-500',
    accentBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    barBg: 'bg-blue-500',
    buttonBg: 'bg-blue-600 hover:bg-blue-500 text-white',
    iconBg: 'bg-blue-500/15 text-blue-500',
    heroGradient: 'from-blue-500/20 via-transparent to-transparent',
  },
  'C#': {
    color: 'purple',
    badge: '.NET 8',
    accentBorder: 'border-purple-500/30 hover:border-purple-500',
    accentBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    barBg: 'bg-purple-500',
    buttonBg: 'bg-purple-600 hover:bg-purple-500 text-white',
    iconBg: 'bg-purple-500/15 text-purple-500',
    heroGradient: 'from-purple-500/20 via-transparent to-transparent',
  },
};

export const Roadmap = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Selected language roadmap state. NULL means display the 4-cards landing screen.
  const [selectedRoadmapLang, setSelectedRoadmapLang] = useState(
    searchParams.get('lang') || null
  );

  const [overviewCards, setOverviewCards] = useState([]);
  const [progression, setProgression] = useState(null);
  const [roadmapData, setRoadmapData] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);

  // Load Overview
  useEffect(() => {
    loadOverview();
  }, []);

  // Sync with URL or state change
  useEffect(() => {
    const langParam = searchParams.get('lang');
    if (langParam && ['Python', 'Java', 'C++', 'C#'].includes(langParam)) {
      if (selectedRoadmapLang !== langParam) {
        setSelectedRoadmapLang(langParam);
      }
    }
  }, [searchParams]);

  // Load individual roadmap when language is selected
  useEffect(() => {
    if (selectedRoadmapLang) {
      loadSingleRoadmap(selectedRoadmapLang);
    }
  }, [selectedRoadmapLang]);

  const loadOverview = async () => {
    setLoadingOverview(true);
    try {
      const res = await roadmapAPI.getOverview();
      if (res.data?.success) {
        setOverviewCards(res.data.languages || []);
        if (res.data.progression) {
          setProgression(res.data.progression);
        }
      }
    } catch (err) {
      console.error('[Roadmap] Failed to load overview:', err);
    } finally {
      setLoadingOverview(false);
    }
  };

  const loadSingleRoadmap = async (lang) => {
    setLoadingRoadmap(true);
    try {
      const res = await roadmapAPI.get(lang);
      if (res.data?.success) {
        setRoadmapData(res.data);
        if (res.data.progression) {
          setProgression(res.data.progression);
        }
      }
    } catch (err) {
      console.error(`[Roadmap] Failed to load ${lang} roadmap:`, err);
    } finally {
      setLoadingRoadmap(false);
    }
  };

  const handleOpenRoadmap = (lang) => {
    setSelectedRoadmapLang(lang);
    setSearchParams({ lang });
  };

  const handleBackToOverview = () => {
    setSelectedRoadmapLang(null);
    setSearchParams({});
    loadOverview();
  };

  if (loadingOverview && !overviewCards.length) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-sm font-mono text-neutral-500">Loading CodeCraft learning roadmaps...</p>
      </div>
    );
  }

  // ==========================================
  // VIEW 1: FOUR ROADMAP CARDS LANDING SCREEN
  // ==========================================
  if (!selectedRoadmapLang) {
    return (
      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-[#222634]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Independent Learning Paths
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
              <GitFork className="w-7 h-7 text-emerald-500" />
              <span>Four Language Roadmaps</span>
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">
              Master fundamentals, data types, control structures, and object-oriented paradigms in your chosen language, then unlock dedicated DSA practice.
            </p>
          </div>

          {/* Skill-Based Qualification Status Badge */}
          {progression && (
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm self-start md:self-auto space-y-1.5 min-w-[240px]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>{progression.selectedLevel || 'Beginner'} Track</span>
                </span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                    progression.dsaUnlocked
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {progression.dsaUnlocked ? 'DSA Qualified' : 'DSA Locked'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-neutral-500 font-mono">
                <span>{progression.requiredDifficulty} Problems:</span>
                <span className="font-bold text-neutral-900 dark:text-neutral-100">
                  {progression.completedCount} / {progression.requiredCount}
                </span>
              </div>
              <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (progression.completedCount / Math.max(1, progression.requiredCount)) * 100
                      )
                    )}%`,
                  }}
                />
              </div>
              {!progression.dsaUnlocked && (
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400 leading-tight pt-0.5">
                  Solve {progression.remainingCount} more {progression.requiredDifficulty} questions to unlock DSA.
                </p>
              )}
            </div>
          )}
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {overviewCards.map((card) => {
            const meta = LANGUAGE_META[card.language] || LANGUAGE_META.Python;
            const isCompleted = card.isRoadmapCompleted;
            const progress = card.percentage || 0;

            return (
              <div
                key={card.language}
                className={`group relative p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-6 ${meta.accentBorder}`}
              >
                <div className="space-y-4">
                  {/* Card Top: Icon, Language & Badges */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono font-bold text-lg shadow-inner ${meta.iconBg}`}>
                        {card.language === 'Python' && <Terminal className="w-6 h-6" />}
                        {card.language === 'Java' && <Globe className="w-6 h-6" />}
                        {card.language === 'C++' && <Cpu className="w-6 h-6" />}
                        {card.language === 'C#' && <Code2 className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 font-mono">
                            {card.language}
                          </h2>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold border border-current ${meta.accentBg}`}>
                            {meta.badge}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium mt-0.5">
                          {card.title}
                        </p>
                      </div>
                    </div>

                    {/* Completion Pill */}
                    {isCompleted && (
                      <span className="flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Core Complete
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {card.tagline}
                  </p>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-neutral-50 dark:bg-[#0e1017] border border-neutral-100 dark:border-[#1a1d28] text-xs">
                    <div>
                      <span className="text-[11px] text-neutral-400 block">Learning Stages</span>
                      <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                        {card.stageCount} Core + {card.dsaStagesCount} DSA
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-neutral-400 block">Curriculum Progress</span>
                      <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                        {card.completedTopics} / {card.totalTopics} Topics
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-neutral-500">Track Completion</span>
                      <span className="font-bold text-neutral-900 dark:text-neutral-100">
                        {progress}%
                      </span>
                    </div>
                    <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`${meta.barBg} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${Math.max(4, progress)}%` }}
                      />
                    </div>
                  </div>

                  {/* DSA Readiness Note */}
                  <div className="flex items-center justify-between pt-1 text-[11px] font-mono">
                    <span className="text-neutral-400 flex items-center gap-1.5">
                      <Binary className="w-3.5 h-3.5 text-purple-500" />
                      <span>Dedicated DSA Track:</span>
                    </span>
                    <span
                      className={`font-semibold flex items-center gap-1 ${
                        card.canAccessDSA
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-neutral-500 dark:text-neutral-400'
                      }`}
                    >
                      {card.canAccessDSA ? (
                        <>
                          <Unlock className="w-3 h-3 text-emerald-500" /> Unlocked
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3 text-neutral-400" /> Locked
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Open Roadmap Action */}
                <button
                  type="button"
                  onClick={() => handleOpenRoadmap(card.language)}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm cursor-pointer ${meta.buttonBg}`}
                >
                  <span>{card.actionText}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Global Guidance Footnote */}
        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] text-xs text-neutral-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              C programming is also available in the CodeCraft Editor & Practice Library.
            </span>
          </div>
          <Link
            to="/practice?language=C"
            className="text-emerald-600 dark:text-emerald-400 hover:underline font-mono text-[11px] font-semibold flex items-center gap-1"
          >
            <span>Practice C in Arena</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  // ====================================================
  // VIEW 2: SINGLE EXPANDED LANGUAGE ROADMAP WITH DSA
  // ====================================================
  const activeMeta = LANGUAGE_META[selectedRoadmapLang] || LANGUAGE_META.Python;
  const isLoaded = !loadingRoadmap && roadmapData;
  const stages = roadmapData?.stages || [];
  const coreStages = stages.filter((s) => !s.isDSA);
  const dsaStages = stages.filter((s) => s.isDSA);
  const isRoadmapCompleted = roadmapData?.isRoadmapCompleted || false;
  const canAccessDSA = roadmapData?.canAccessLanguageDSA || false;
  const progressPct = roadmapData?.progressPercentage || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Bar: Back to Cards + Language Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-[#222634]">
        <button
          type="button"
          onClick={handleBackToOverview}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-100 dark:bg-[#12141c] hover:bg-neutral-200 dark:hover:bg-[#1a1d28] border border-neutral-200 dark:border-[#222634] text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition cursor-pointer self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Roadmaps</span>
        </button>

        {/* Language Tabs Switcher (Only ONE active at a time) */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] self-start sm:self-auto overflow-x-auto">
          {['Python', 'Java', 'C++', 'C#'].map((lang) => {
            const isTabActive = selectedRoadmapLang === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => handleOpenRoadmap(lang)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition cursor-pointer ${
                  isTabActive
                    ? `${activeMeta.barBg} text-white shadow-sm`
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>
      </div>

      {loadingRoadmap ? (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-sm font-mono text-neutral-500">
            Loading {selectedRoadmapLang} curriculum...
          </p>
        </div>
      ) : (
        <>
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-[#222634]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${activeMeta.accentBg}`}>
                  {activeMeta.badge}
                </span>
                <span className="text-xs font-mono text-neutral-400">Ordered Track</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
                <GitFork className="w-7 h-7 text-emerald-500" />
                <span>{selectedRoadmapLang} Developer Roadmap</span>
              </h1>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">
                Ordered learning stages designed for {selectedRoadmapLang}. Master syntax, control flow, functions, collections, and OOP to unlock the dedicated DSA curriculum.
              </p>
            </div>

            {/* Overall Track Completion Status */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm min-w-[240px] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                  Core Track Completion
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {progressPct}%
                </span>
              </div>
              <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                <div
                  className={`${activeMeta.barBg} h-2 rounded-full transition-all duration-500`}
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
              <p className="text-[11px] text-neutral-500">
                {roadmapData?.completedTopicsCount || 0} of {roadmapData?.totalTopics || 0} core topics completed
              </p>
            </div>
          </div>

          {/* Core Stages Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-emerald-500" />
              <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Core Language Stages
              </h2>
            </div>

            <div className="space-y-8 relative before:absolute before:inset-0 before:left-6 before:w-0.5 before:bg-neutral-200 dark:before:bg-[#1f222e] before:hidden md:before:block">
              {coreStages.map((stage, stageIdx) => (
                <div key={stage.stageId || stageIdx} className="relative md:pl-16 space-y-4">
                  {/* Timeline Badge */}
                  <div className="hidden md:flex absolute left-4 top-2 -translate-x-1/2 w-6 h-6 rounded-full border-2 bg-white dark:bg-[#12141c] border-emerald-500 text-emerald-500 items-center justify-center font-mono text-[10px] font-bold shadow-sm">
                    {stageIdx + 1}
                  </div>

                  {/* Stage Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
                          Stage 0{stageIdx + 1}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                        {stage.name}
                      </h3>
                    </div>
                    <p className="text-xs text-neutral-500 max-w-md sm:text-right">
                      {stage.description}
                    </p>
                  </div>

                  {/* Topics Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {stage.topics.map((topic) => {
                      const isCompleted = topic.status === 'completed';
                      const isCurrent = topic.status === 'current';
                      const isLocked = topic.status === 'locked';

                      return (
                        <div
                          key={topic.topicId}
                          className={`p-5 rounded-2xl border transition-all ${
                            isLocked
                              ? 'bg-neutral-50/60 dark:bg-[#0f1015]/60 border-neutral-200/60 dark:border-[#1a1d28] opacity-75'
                              : isCurrent
                              ? 'bg-white dark:bg-[#12141c] border-emerald-500/60 shadow-md ring-1 ring-emerald-500/20'
                              : 'bg-white dark:bg-[#12141c] border-neutral-200 dark:border-[#222634] shadow-sm hover:border-neutral-300 dark:hover:border-neutral-700'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div>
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

                          <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                            {topic.name}
                          </h4>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mb-3">
                            {topic.description}
                          </p>

                          {/* Objectives Preview */}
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
                            to={isLocked ? '#' : `/roadmap/topic/${topic.topicId}?language=${encodeURIComponent(selectedRoadmapLang)}`}
                            className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition ${
                              isLocked
                                ? 'bg-neutral-100 dark:bg-neutral-800/50 text-neutral-400 cursor-not-allowed'
                                : isCurrent
                                ? `${activeMeta.buttonBg} shadow-sm`
                                : 'bg-neutral-100 dark:bg-[#1a1d28] hover:bg-emerald-600 hover:text-white text-neutral-700 dark:text-neutral-300'
                            }`}
                          >
                            <span>
                              {isCompleted ? 'Review Topic' : isCurrent ? 'Continue Learning' : 'Locked'}
                            </span>
                            {!isLocked && <ChevronRight className="w-3.5 h-3.5" />}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dedicated Language DSA Section */}
          <div className="pt-8 border-t border-neutral-200 dark:border-[#222634] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Binary className="w-6 h-6 text-purple-500" />
                <div>
                  <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
                    Dedicated {selectedRoadmapLang} DSA Curriculum
                  </h2>
                  <p className="text-xs text-neutral-500">
                    6 Advanced Modules: Arrays & Strings, Searching & Sorting, Recursion, Linked Lists, Stacks & Queues, Trees & Graphs.
                  </p>
                </div>
              </div>

              <span
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold self-start sm:self-auto ${
                  canAccessDSA
                    ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                }`}
              >
                {canAccessDSA ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{canAccessDSA ? `${selectedRoadmapLang} DSA Unlocked` : `${selectedRoadmapLang} DSA Locked`}</span>
              </span>
            </div>

            {/* If DSA is Locked for this language, explain BOTH requirements */}
            {!canAccessDSA ? (
              <div className="p-6 sm:p-8 rounded-3xl bg-neutral-900 text-white border border-neutral-800 space-y-6 shadow-xl">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold">
                      Unlock Condition for {selectedRoadmapLang} DSA
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-2xl">
                      To ensure genuine algorithmic mastery in {selectedRoadmapLang}, both prerequisites must be fulfilled:
                    </p>
                  </div>
                </div>

                {/* The Two Verification Checkpoints */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Gate 1: Global Skill Qualifying Questions */}
                  <div className={`p-4 rounded-2xl border ${progression?.dsaUnlocked ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-neutral-950/80 border-neutral-800'} space-y-2`}>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold flex items-center gap-1.5">
                        {progression?.dsaUnlocked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-400" />
                        )}
                        <span>Gate 1: Skill Requirement ({progression?.selectedLevel || 'Beginner'})</span>
                      </span>
                      <span className={progression?.dsaUnlocked ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                        {progression?.completedCount || 0} / {progression?.requiredCount || 10} {progression?.requiredDifficulty}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      {progression?.dsaUnlocked
                        ? 'Passed! Server-verified problem solving requirement satisfied.'
                        : `Solve ${progression?.remainingCount || 10} more unique ${progression?.requiredDifficulty} questions on CodeCraft.`}
                    </p>
                  </div>

                  {/* Gate 2: Language Core Roadmap Completion */}
                  <div className={`p-4 rounded-2xl border ${isRoadmapCompleted ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-neutral-950/80 border-neutral-800'} space-y-2`}>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold flex items-center gap-1.5">
                        {isRoadmapCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-400" />
                        )}
                        <span>Gate 2: {selectedRoadmapLang} Core Roadmap</span>
                      </span>
                      <span className={isRoadmapCompleted ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                        {roadmapData?.completedTopicsCount || 0} / {roadmapData?.totalTopics || 0} Topics
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      {isRoadmapCompleted
                        ? `Passed! All core ${selectedRoadmapLang} stages successfully completed.`
                        : `Complete all core stages above in ${selectedRoadmapLang} to unlock its dedicated DSA.`}
                    </p>
                  </div>
                </div>

                {!progression?.dsaUnlocked && (
                  <div className="pt-2">
                    <Link
                      to={`/practice?difficulty=${progression?.requiredDifficulty || 'Easy'}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-md"
                    >
                      <span>Practice {progression?.requiredDifficulty} Questions Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              /* If Unlocked, show DSA stages */
              <div className="space-y-6">
                {dsaStages.map((stage, stageIdx) => (
                  <div
                    key={stage.stageId || stageIdx}
                    className="p-6 rounded-3xl bg-white dark:bg-[#12141c] border border-purple-500/30 shadow-sm space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-[#1a1d28]">
                      <div>
                        <span className="text-xs font-mono font-bold text-purple-500 uppercase tracking-wider">
                          DSA Stage 0{stageIdx + 1}
                        </span>
                        <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                          {stage.name}
                        </h3>
                      </div>
                      <span className="text-xs text-neutral-500 hidden sm:inline">
                        {stage.description}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {stage.topics.map((topic) => {
                        const isCompleted = topic.status === 'completed';
                        return (
                          <div
                            key={topic.topicId}
                            className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/20 flex flex-col justify-between space-y-3"
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-400">
                                  DSA Module
                                </span>
                                {isCompleted && (
                                  <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Done
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                                {topic.name}
                              </h4>
                              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 mt-1">
                                {topic.description}
                              </p>
                            </div>

                            <Link
                              to={`/roadmap/topic/${topic.topicId}?language=${encodeURIComponent(selectedRoadmapLang)}`}
                              className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-sm"
                            >
                              <span>{isCompleted ? 'Review Module' : 'Practice DSA'}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Roadmap;
