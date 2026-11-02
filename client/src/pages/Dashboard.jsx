import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { progressAPI, roadmapAPI, questionsAPI, challengesAPI } from '../services/api';
import {
  GitFork,
  Code2,
  Binary,
  CheckCircle2,
  Lock,
  Unlock,
  ArrowRight,
  Loader2,
  Award,
  Zap,
  HelpCircle,
  TrendingUp,
  BookOpen,
  ChevronRight,
  Terminal,
  Globe,
  Sparkles,
  Swords,
  Flame,
  Skull,
  Eye,
  Timer,
  Brain,
  Bot,
} from 'lucide-react';
import { AIMentorDrawer } from '../components/AIMentorDrawer';

export const Dashboard = () => {
  const { user, completeFirstLogin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [roadmapData, setRoadmapData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState(user?.currentLanguage || 'Python');
  const [challengeStats, setChallengeStats] = useState(null);
  const [dailyChallenge, setDailyChallenge] = useState(null);
  const [aiMentorOpen, setAiMentorOpen] = useState(false);

  // Determine whether this session is the user's first login
  const [isFirstTimeUser] = useState(() => {
    return Boolean(user?.isFirstLogin) && (!user?.loginCount || user?.loginCount <= 1);
  });

  useEffect(() => {
    // If user is logging in for the first time, persist in MongoDB that it has been displayed
    if (isFirstTimeUser && completeFirstLogin) {
      completeFirstLogin().catch((err) => console.error('[Dashboard] Error completing first login:', err));
    }
  }, []);

  useEffect(() => {
    loadDashboardData(selectedLanguage);
  }, [selectedLanguage]);

  const loadDashboardData = async (lang) => {
    setLoading(true);
    try {
      const [analyticsRes, roadmapRes, questionsRes, chalStatsRes, dailyRes] = await Promise.all([
        progressAPI.getAnalytics().catch(() => ({ data: null })),
        roadmapAPI.get(lang).catch(() => ({ data: null })),
        questionsAPI.getAll({ language: lang }).catch(() => ({ data: { questions: [] } })),
        challengesAPI.getStats().catch(() => ({ data: { stats: null } })),
        challengesAPI.getDaily().catch(() => ({ data: { challenge: null } })),
      ]);

      if (analyticsRes.data) {
        setAnalytics(analyticsRes.data);
      }

      if (roadmapRes.data) {
        setRoadmapData(roadmapRes.data);
      }

      if (questionsRes.data?.questions) {
        setQuestions(questionsRes.data.questions);
      }

      if (chalStatsRes.data?.stats) {
        setChallengeStats(chalStatsRes.data.stats);
      }

      if (dailyRes.data?.challenge) {
        setDailyChallenge(dailyRes.data.challenge);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-sm font-mono text-neutral-500 dark:text-neutral-400">
          Loading learning dashboard...
        </p>
      </div>
    );
  }

  // Find next recommended question (first unsolved question in curriculum)
  const nextQuestion = questions.find((q) => !q.isSolved) || questions[0];
  const dsaUnlocked = analytics?.dsaUnlocked || roadmapData?.dsaUnlocked || false;
  const progressPct = roadmapData?.progressPercentage || 0;

  // Calculate last completed topic
  const completedTopicsList = roadmapData?.stages?.flatMap((s) => s.topics.filter((t) => t.status === 'completed')) || [];
  const lastCompletedTopic = completedTopicsList.length > 0
    ? completedTopicsList[completedTopicsList.length - 1].name
    : 'None yet — Ready to begin Stage 01';

  // Calculate current stage name
  const currentStageName = roadmapData?.stages?.find((s) => !s.isLocked && s.topics.some((t) => t.status !== 'completed'))?.name
    || roadmapData?.stages?.[0]?.name
    || 'Programming Fundamentals';

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* 1. WELCOME HERO SECTION: FIRST-TIME LOGIN vs RETURNING USER */}
      {/* ========================================================================= */}
      {isFirstTimeUser ? (
        /* FIRST-TIME LOGIN EXPERIENCE */
        <div className="p-7 sm:p-9 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-white dark:via-[#12141c] to-emerald-500/5 border border-emerald-500/30 shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>First-Time Setup</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 dark:text-neutral-100 font-mono tracking-tight">
                Welcome, {user?.username || 'Learner'}!
              </h1>
              <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                Let's start your programming journey.
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
                CodeCraft is designed to guide you progressively from programming fundamentals to intermediate problem solving and Data Structures & Algorithms.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <Link
                to="/roadmap"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md transition flex items-center justify-center gap-2"
              >
                <span>View Your Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {nextQuestion && (
                <Link
                  to={`/quest/${nextQuestion._id}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white dark:bg-[#1a1d28] hover:bg-neutral-100 dark:hover:bg-[#222634] border border-neutral-200 dark:border-[#262a38] text-neutral-800 dark:text-neutral-200 font-semibold text-xs transition flex items-center justify-center gap-1.5"
                >
                  <span>Start First Problem</span>
                  <Code2 className="w-3.5 h-3.5 text-emerald-500" />
                </Link>
              )}
            </div>
          </div>

          {/* 4 Orientation Cards introducing the platform */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {/* Card 1: Active Track */}
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722]/80 border border-neutral-200 dark:border-[#222634] space-y-2">
              <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
                <span>Active Track</span>
                <Globe className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-lg font-bold font-mono text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <span>Python 3</span>
                <span className="text-[10px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-mono font-semibold">
                  Phase 1
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Core interactive Python curriculum
              </p>
            </div>

            {/* Card 2: Programming Roadmap */}
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722]/80 border border-neutral-200 dark:border-[#222634] space-y-2">
              <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
                <span>Programming Roadmap</span>
                <GitFork className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                7 Structured Stages
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Basics → Control Flow → Functions → OOP → DSA
              </p>
            </div>

            {/* Card 3: Four Language Tracks */}
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722]/80 border border-neutral-200 dark:border-[#222634] space-y-2">
              <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
                <span>Four Roadmaps</span>
                <GitFork className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Python, Java, C, C++
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Tailored language tracks with dedicated DSA modules
              </p>
            </div>

            {/* Card 4: How CodeCraft Works */}
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#151722]/80 border border-neutral-200 dark:border-[#222634] space-y-2">
              <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
                <span>How CodeCraft Works</span>
                <Award className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                100 Pts / Solve
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                3-tier hints guide you: 100 → 75 → 50 → 25 pts
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* RETURNING USER EXPERIENCE */
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-[#222634]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Developer Dashboard
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100">
                Welcome back, {user?.username || 'Developer'}!
              </h1>
              <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                Continue where you left off.
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Track your structured progress across languages, stages, and DSA milestones.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Active Track Badge */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-100 dark:bg-[#12141c] rounded-xl border border-neutral-200 dark:border-[#222634] text-xs font-mono font-medium text-neutral-700 dark:text-neutral-300">
                <Globe className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Track: <strong className="text-emerald-600 dark:text-emerald-400">{user?.currentLanguage || selectedLanguage || 'Python'}</strong></span>
              </div>

              {/* AI Mentor Quick Entry */}
              <button
                type="button"
                onClick={() => setAiMentorOpen(true)}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Bot className="w-4 h-4 text-emerald-500" />
                <span>Ask AI Mentor</span>
              </button>

              <Link
                to={nextQuestion ? `/quest/${nextQuestion._id}` : '/roadmap'}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition flex items-center gap-2 whitespace-nowrap"
              >
                <span>Continue Learning</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* 7 Learning Status Metrics for Returning Users */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric 1: Current Programming Language */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  Programming Language
                </span>
                <Globe className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
                  {selectedLanguage}
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  Active learning track
                </p>
              </div>
            </div>

            {/* Metric 2: Current Roadmap Stage */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  Current Stage
                </span>
                <GitFork className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-3">
                <div className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate" title={currentStageName}>
                  {currentStageName}
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  Active curriculum tier
                </p>
              </div>
            </div>

            {/* Metric 3: Last Completed Topic */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  Last Completed Topic
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-3">
                <div className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate" title={lastCompletedTopic}>
                  {lastCompletedTopic}
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  {completedTopicsList.length} topic{completedTopicsList.length === 1 ? '' : 's'} mastered
                </p>
              </div>
            </div>

            {/* Metric 4: Overall Progress */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  Overall Progress
                </span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-3">
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-2xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
                    {progressPct}%
                  </span>
                  <span className="text-xs text-neutral-500 font-mono">
                    {roadmapData?.completedTopicsCount || 0} / {roadmapData?.totalTopics || 0} topics
                  </span>
                </div>
                <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(5, progressPct)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Metric 5: Questions Solved */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  Questions Solved
                </span>
                <Code2 className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
                  {analytics?.questionsSolved || 0}
                  <span className="text-sm font-normal text-neutral-500 ml-1.5">
                    / {questions.length} total
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 mt-1">
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    {analytics?.solvedIndependently || 0} independent
                  </span>
                  <span>•</span>
                  <span>{analytics?.solvedWithHints || 0} with hints</span>
                  <span>•</span>
                  <span className="font-semibold text-purple-600 dark:text-purple-400 font-mono">
                    Autonomy: {analytics?.autonomyIndex !== undefined ? analytics.autonomyIndex : 100}%
                  </span>
                </div>
              </div>
            </div>

            {/* Metric 6: Total Points */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  Total Points
                </span>
                <Award className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
                  {analytics?.totalPoints || 0} <span className="text-sm font-normal text-neutral-500">pts</span>
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  Independent solves award up to 100 points
                </p>
              </div>
            </div>

            {/* Metric 7: DSA Status */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between sm:col-span-2 lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  DSA Progression Status
                </span>
                {dsaUnlocked ? (
                  <Unlock className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-500" />
                )}
              </div>
              <div className="mt-3 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-bold font-mono px-2 py-0.5 rounded-lg ${
                        dsaUnlocked
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {dsaUnlocked ? 'UNLOCKED' : 'LOCKED'}
                    </span>
                    <span className="text-xs text-neutral-500 font-mono">
                      {analytics?.progression
                        ? `${analytics.progression.completedCount}/${analytics.progression.requiredCount} ${analytics.progression.requiredDifficulty} problems (${analytics.progression.selectedLevel})`
                        : `${analytics?.fundamentalsSolved || 0}/5 fundamentals required`}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1.5">
                    {dsaUnlocked
                      ? 'Data Structures & Algorithms curriculum unlocked and active'
                      : (analytics?.progression?.promptMessage || 'Solve qualifying questions to unlock Data Structures & Algorithms')}
                  </p>
                </div>
                <Link
                  to="/dsa"
                  className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-[#1a1d28] hover:bg-emerald-600 hover:text-white transition"
                >
                  Open DSA
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Next Recommended Action Banner */}
      {nextQuestion && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                Next Recommended Step
              </span>
              <span className="text-xs text-neutral-500 font-mono">
                Stage: {nextQuestion.stage}
              </span>
            </div>
            <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
              {nextQuestion.title}
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 max-w-2xl line-clamp-1">
              {nextQuestion.problemStatement}
            </p>
          </div>
          <Link
            to={`/quest/${nextQuestion._id}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition whitespace-nowrap"
          >
            <span>Solve in {selectedLanguage}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* 4. Active Roadmap Stages Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-500" />
              <span>{selectedLanguage} Learning Curriculum</span>
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Structured sequence from fundamentals to advanced algorithmic mastery
            </p>
          </div>
          <Link
            to="/roadmap"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>View Full Roadmap</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(roadmapData?.stages || []).slice(0, 6).map((stage, idx) => {
            const isLocked = stage.isLocked;
            const completedCount = stage.topics.filter((t) => t.status === 'completed').length;
            const totalCount = stage.topics.length;
            const isStageComplete = totalCount > 0 && completedCount === totalCount;

            return (
              <div
                key={stage.stageId || idx}
                className={`p-5 rounded-2xl border transition-all ${
                  isLocked
                    ? 'bg-neutral-50/50 dark:bg-[#0f1015]/60 border-neutral-200/60 dark:border-[#1a1d28] opacity-75'
                    : 'bg-white dark:bg-[#12141c] border-neutral-200 dark:border-[#222634] shadow-sm hover:border-emerald-500/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono text-neutral-400">
                    STAGE 0{idx + 1}
                  </span>
                  {isLocked ? (
                    <span className="flex items-center gap-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-500">
                      <Lock className="w-2.5 h-2.5" /> Locked
                    </span>
                  ) : isStageComplete ? (
                    <span className="flex items-center gap-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Completed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      In Progress
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                  {stage.name}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mb-4">
                  {stage.description}
                </p>

                <div className="space-y-1.5 pt-3 border-t border-neutral-100 dark:border-[#1a1d28]">
                  {stage.topics.map((topic) => (
                    <Link
                      key={topic.topicId}
                      to={isLocked ? '#' : `/roadmap/topic/${topic.topicId}`}
                      className={`flex items-center justify-between text-xs py-1 px-1.5 rounded-lg transition ${
                        isLocked
                          ? 'cursor-not-allowed text-neutral-400'
                          : 'hover:bg-neutral-50 dark:hover:bg-[#1a1d28] text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      <span className="truncate">{topic.name}</span>
                      {topic.status === 'completed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : topic.status === 'current' ? (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      ) : (
                        <Lock className="w-3 h-3 text-neutral-400 shrink-0" />
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Practice Questions Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              Practice Questions Overview
            </h2>
            <p className="text-xs text-neutral-500">
              Solve independently for 100 points, or use progressive hints to guide your solution.
            </p>
          </div>
          <Link
            to="/practice"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            All Questions →
          </Link>
        </div>

        <div className="divide-y divide-neutral-100 dark:divide-[#1a1d28]">
          {questions.slice(0, 5).map((q) => (
            <div
              key={q._id}
              className="py-3 flex items-center justify-between gap-4 hover:bg-neutral-50/50 dark:hover:bg-[#151722]/50 px-2 rounded-xl transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                {q.isSolved ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-neutral-300 dark:border-neutral-700 shrink-0" />
                )}
                <div className="min-w-0">
                  <Link
                    to={`/quest/${q._id}`}
                    className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:text-emerald-500 transition truncate block"
                  >
                    {q.title}
                  </Link>
                  <span className="text-[11px] text-neutral-500 font-mono">
                    {q.topic} • {q.stage}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full ${
                    q.difficulty === 'Easy'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : q.difficulty === 'Medium'
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {q.difficulty}
                </span>

                <Link
                  to={`/quest/${q._id}`}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-neutral-100 dark:bg-[#1a1d28] hover:bg-emerald-600 hover:text-white text-neutral-700 dark:text-neutral-300 transition"
                >
                  {q.isSolved ? 'Review' : 'Solve'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Challenge Mode & Daily Missions Quickplay */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-500/5 via-white dark:via-[#12141c] to-purple-500/10 border border-purple-500/20 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                <span>Competitive Arena</span>
              </span>
            </div>
            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <span>Challenge Mode & Daily Missions</span>
              <span className="text-base">🎮</span>
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Speedruns, bug hunts, output predictions, and boss encounters across 7 challenge categories.
            </p>
          </div>

          <Link
            to="/challenges"
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-md transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <span>Enter Challenge Arena</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 3 Quickplay Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Today's Daily Challenge */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#161824] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
                  <Flame className="w-3 h-3" /> Daily Challenge
                </span>
                <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 font-bold">
                  +150 XP
                </span>
              </div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                {dailyChallenge?.title || 'Daily Mission: Unique Elements'}
              </h3>
              <p className="text-xs text-neutral-500 line-clamp-2">
                {dailyChallenge?.description || 'Complete the daily programming quest to maintain your streak.'}
              </p>
            </div>
            <div className="pt-4 mt-2 border-t border-neutral-100 dark:border-[#222634] flex items-center justify-between">
              <span className="text-xs font-mono text-amber-500 font-bold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                Streak: {challengeStats?.streak || 0}d
              </span>
              <Link
                to="/challenges"
                className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
              >
                <span>Launch</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 2: Debugging Mission */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#161824] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                  <Skull className="w-3 h-3" /> Debugging Arena
                </span>
                <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 font-bold">
                  +100 XP
                </span>
              </div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                Eliminate Hidden Bugs
              </h3>
              <p className="text-xs text-neutral-500 line-clamp-2">
                Inspect faulty logic, off-by-one errors, and syntax traps in existing codebases.
              </p>
            </div>
            <div className="pt-4 mt-2 border-t border-neutral-100 dark:border-[#222634] flex items-center justify-between">
              <span className="text-xs font-mono text-neutral-400">
                {challengeStats?.debuggingCount || 0} bugs solved
              </span>
              <Link
                to="/challenges"
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
              >
                <span>Hunt Bugs</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 3: Boss Encounter & Speedruns */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#161824] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-purple-500 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
                  <Swords className="w-3 h-3" /> Boss Encounters
                </span>
                <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 font-bold">
                  +250 XP
                </span>
              </div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                Cyber Titan Boss
              </h3>
              <p className="text-xs text-neutral-500 line-clamp-2">
                Multi-concept algorithmic showdowns under extreme time and memory constraints.
              </p>
            </div>
            <div className="pt-4 mt-2 border-t border-neutral-100 dark:border-[#222634] flex items-center justify-between">
              <span className="text-xs font-mono text-purple-600 dark:text-purple-400 font-bold">
                Total XP: +{challengeStats?.totalChallengeXp || 0}
              </span>
              <Link
                to="/challenges"
                className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
              >
                <span>Battle</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <AIMentorDrawer
        isOpen={aiMentorOpen}
        onClose={() => setAiMentorOpen(false)}
        challengeTitle="Personal Learning & Exploration"
        challengeDescription="Ask your AI Mentor about any programming concept, data structure, algorithm, or syntax in Python, Java, C, C++, or JavaScript."
        code=""
        language={user?.currentLanguage || selectedLanguage || 'Python'}
        recentError=""
      />
    </div>
  );
};
