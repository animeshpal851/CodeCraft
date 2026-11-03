import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { challengesAPI } from '../services/api';
import {
  Code2,
  Search,
  Filter,
  Zap,
  Bug,
  Eye,
  Timer,
  Flame,
  Swords,
  Brain,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  ChevronRight,
  ArrowRight,
  ShieldAlert,
  Clock,
  Send,
  HelpCircle,
  Bot,
} from 'lucide-react';
import { AIMentorDrawer } from '../components/AIMentorDrawer';
import { TestCasesPanel } from '../components/TestCasesPanel';

const CATEGORIES = [
  { id: 'all', label: 'All Challenges', icon: Code2, color: 'text-neutral-400' },
  { id: 'quick', label: '⚡ Quick (60s)', icon: Zap, color: 'text-amber-500' },
  { id: 'debugging', label: '🛠️ Debugging', icon: Bug, color: 'text-emerald-500' },
  { id: 'output_prediction', label: '📋 Output Prediction', icon: Eye, color: 'text-cyan-500' },
  { id: 'speed', label: '⏱️ Timed Trials', icon: Timer, color: 'text-orange-500' },
];

const UI_DIFFICULTY_MAP = {
  '🟢 Beginner': { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/30' },
  '🔵 Intermediate': { bg: 'bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/30' },
  '🟣 Advanced': { bg: 'bg-purple-500/10', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-500/30' },
  '🟠 Capstone': { bg: 'bg-amber-500/15', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/30' },
  '🟢 Warm-up': { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/30' },
  '🔵 Grind': { bg: 'bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/30' },
  '🟣 Sweat': { bg: 'bg-purple-500/10', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-500/30' },
  '🔴 Boss': { bg: 'bg-rose-500/15', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/30' },
  '⚫ Nightmare': { bg: 'bg-neutral-800 text-neutral-200 border-neutral-700' },
};

const LANGUAGE_OPTIONS = [
  { label: 'Python 3', value: 'python', judge0Id: 71, monaco: 'python' },
  { label: 'C', value: 'c', judge0Id: 50, monaco: 'c' },
  { label: 'C++', value: 'cpp', judge0Id: 54, monaco: 'cpp' },
];

const STARTER_TEMPLATES = {
  python: `# Write your Python 3 solution here\ndef solve():\n    pass\n`,
  c: `#include <stdio.h>\n\nint main() {\n    // Write your C solution here\n    return 0;\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    // Write your C++ solution here\n    return 0;\n}\n`,
};

export const Challenges = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();

  const [challenges, setChallenges] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiMentorOpen, setAiMentorOpen] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [search, setSearch] = useState('');

  // Active Runner State (Modal)
  const [activeChallenge, setActiveChallenge] = useState(null);
  const [runnerLoading, setRunnerLoading] = useState(false);
  const [runnerSubmitting, setRunnerSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [nextChallengeData, setNextChallengeData] = useState(null);

  // Code runner state
  const [selectedLang, setSelectedLang] = useState(LANGUAGE_OPTIONS[0]);
  const [code, setCode] = useState('');
  const [sampleRunLoading, setSampleRunLoading] = useState(false);
  const [sampleRunResults, setSampleRunResults] = useState(null);
  const [customInputResult, setCustomInputResult] = useState(null);
  const [isCustomRunning, setIsCustomRunning] = useState(false);

  // Output prediction state
  const [selectedPredictionOption, setSelectedPredictionOption] = useState('');
  const [customPredictionInput, setCustomPredictionInput] = useState('');

  // Timer state for Quick (60s) and Speed (90s)
  const [timeLeft, setTimeLeft] = useState(null);
  const timerRef = useRef(null);

  // Boss state
  const [bossHp, setBossHp] = useState(100);

  useEffect(() => {
    loadData();
  }, [selectedCategory, selectedDifficulty, selectedStatus]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory !== 'all') params.challengeType = selectedCategory;
      if (selectedDifficulty !== 'all') params.difficulty = selectedDifficulty;
      if (selectedStatus !== 'all') params.status = selectedStatus;
      if (search.trim()) params.search = search.trim();

      const [chalRes, statsRes] = await Promise.all([
        challengesAPI.getAll(params).catch(() => ({ data: { challenges: [] } })),
        challengesAPI.getStats().catch(() => ({ data: { stats: null } })),
      ]);

      if (chalRes.data?.challenges) {
        setChallenges(chalRes.data.challenges);
      }
      if (statsRes.data?.stats) {
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      console.error('[Challenges] Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  // Open Challenge Runner
  const handleOpenChallenge = async (challengeSummary) => {
    setRunnerLoading(true);
    setSubmissionResult(null);
    setNextChallengeData(null);
    setSampleRunResults(null);
    setCustomInputResult(null);
    setSampleRunLoading(false);
    setIsCustomRunning(false);
    setSelectedPredictionOption('');
    setCustomPredictionInput('');
    setBossHp(100);

    try {
      const res = await challengesAPI.getOne(challengeSummary._id);
      const fullChallenge = res.data?.challenge || challengeSummary;
      setActiveChallenge(fullChallenge);

      // Default language preference
      const userLang = user?.currentLanguage?.toLowerCase() || 'python';
      const matchedLang = LANGUAGE_OPTIONS.find((l) => l.value === userLang) || LANGUAGE_OPTIONS[0];
      setSelectedLang(matchedLang);

      // Set starter code (or buggy code for debugging)
      const initialCode = fullChallenge.starterCode?.[matchedLang.value] || fullChallenge.codeSnippet || '';
      setCode(initialCode);

      // Setup timer if time-limited
      if (fullChallenge.timeLimit && fullChallenge.timeLimit > 0) {
        setTimeLeft(fullChallenge.timeLimit);
      } else if (fullChallenge.challengeType === 'quick') {
        setTimeLeft(60);
      } else if (fullChallenge.challengeType === 'speed') {
        setTimeLeft(90);
      } else {
        setTimeLeft(null);
      }
    } catch (err) {
      console.error('Error opening challenge:', err);
      setActiveChallenge(challengeSummary);
    } finally {
      setRunnerLoading(false);
    }
  };

  // Timer ticker
  useEffect(() => {
    if (activeChallenge && timeLeft !== null && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeChallenge, timeLeft !== null]);

  const handleLanguageChange = (langVal) => {
    const opt = LANGUAGE_OPTIONS.find((o) => o.value === langVal) || LANGUAGE_OPTIONS[0];
    setSelectedLang(opt);
    if (activeChallenge?.starterCode?.[opt.value]) {
      setCode(activeChallenge.starterCode[opt.value]);
    } else {
      setCode(STARTER_TEMPLATES[opt.value] || activeChallenge?.codeSnippet || '');
    }
  };

  const handleResetCode = () => {
    if (activeChallenge?.starterCode?.[selectedLang.value]) {
      setCode(activeChallenge.starterCode[selectedLang.value]);
    } else if (STARTER_TEMPLATES[selectedLang.value]) {
      setCode(STARTER_TEMPLATES[selectedLang.value]);
    } else if (activeChallenge?.codeSnippet) {
      setCode(activeChallenge.codeSnippet);
    }
  };

  // Run code against visible sample test cases only (No XP/score impact)
  const handleRunSampleTests = async () => {
    if (!activeChallenge || sampleRunLoading) return;
    setSampleRunLoading(true);
    try {
      const res = await challengesAPI.run(activeChallenge._id, {
        code,
        language: selectedLang.value,
        languageId: selectedLang.judge0Id,
        isRunOnly: true,
      });
      if (res.data?.testResults) {
        setSampleRunResults(res.data.testResults);
      }
    } catch (err) {
      console.error('Error running sample tests:', err);
    } finally {
      setSampleRunLoading(false);
    }
  };

  // Run code against custom user input
  const handleRunCustomInput = async (customInput) => {
    if (!activeChallenge || isCustomRunning) return;
    setIsCustomRunning(true);
    setCustomInputResult(null);
    try {
      const res = await challengesAPI.run(activeChallenge._id, {
        code,
        language: selectedLang.value,
        languageId: selectedLang.judge0Id,
        customInput,
        isRunOnly: true,
      });
      setCustomInputResult(res.data);
    } catch (err) {
      console.error('Error running custom input:', err);
      setCustomInputResult({
        status: 'RUNTIME_ERROR',
        error: err.response?.data?.message || err.message,
      });
    } finally {
      setIsCustomRunning(false);
    }
  };

  // Submit Challenge Solution (Code or Prediction)
  const handleSubmitChallenge = async () => {
    if (!activeChallenge || runnerSubmitting) return;
    setRunnerSubmitting(true);
    setSubmissionResult(null);

    try {
      const payload = {};
      if (activeChallenge.challengeType === 'output_prediction') {
        payload.predictedOutput = selectedPredictionOption || customPredictionInput;
      } else {
        payload.code = code;
        payload.language = selectedLang.value;
        payload.languageId = selectedLang.judge0Id;
      }

      const res = await challengesAPI.submit(activeChallenge._id, payload);
      setSubmissionResult(res.data);

      if (res.data?.success) {
        // Trigger celebratory confetti
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch (e) {}

        // If boss challenge, reduce boss HP to 0
        if (activeChallenge.challengeType === 'boss') {
          setBossHp(0);
        }

        // Refresh stats in background
        challengesAPI.getStats().then((sRes) => {
          if (sRes.data?.stats) setStats(sRes.data.stats);
        });

        // Mark as solved in local challenge list
        setChallenges((prev) =>
          prev.map((c) => (c._id === activeChallenge._id ? { ...c, isSolved: true } : c))
        );

        // Fetch Next Challenge in queue
        challengesAPI
          .getNext(activeChallenge._id, {
            challengeType: activeChallenge.challengeType,
            category: activeChallenge.category,
            difficulty: activeChallenge.difficulty,
          })
          .then((nRes) => {
            if (nRes.data?.success) {
              setNextChallengeData(nRes.data);
            }
          })
          .catch((e) => console.warn('Could not load next challenge:', e.message));
      }
    } catch (err) {
      console.error('Error submitting challenge:', err);
      setSubmissionResult({
        success: false,
        gamifiedMessage: 'An unexpected execution error occurred. Please review your code and try again.',
      });
    } finally {
      setRunnerSubmitting(false);
    }
  };

  const handleCloseRunner = () => {
    setActiveChallenge(null);
    setSubmissionResult(null);
    if (timerRef.current) clearInterval(timerRef.current);
    loadData();
  };

  const filteredChallenges = challenges.filter((c) => {
    if (search.trim()) {
      const term = search.toLowerCase();
      const matchTitle = c.title?.toLowerCase().includes(term);
      const matchStory = c.story?.toLowerCase().includes(term);
      const matchDesc = c.description?.toLowerCase().includes(term);
      const matchCat = c.category?.toLowerCase().includes(term);
      if (!matchTitle && !matchStory && !matchDesc && !matchCat) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* 1. HERO HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-neutral-200 dark:border-[#222634]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5" />
              <span>Competitive Arenas</span>
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 dark:text-neutral-100 flex items-center gap-3">
            <span>Challenge Mode</span>
            <span className="text-2xl">🎮</span>
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl leading-relaxed">
            Test your speed, debugging instincts, output predictions, and algorithms under real-time constraints.
          </p>
        </div>

        {/* User Stats Quickstrip */}
        {stats && (
          <div className="grid grid-cols-3 gap-3 bg-white dark:bg-[#12141c] p-3.5 rounded-2xl border border-neutral-200 dark:border-[#222634] shadow-sm self-start md:self-auto">
            <div className="text-center px-2 border-r border-neutral-100 dark:border-[#1e2230]">
              <span className="text-[10px] font-mono text-neutral-400 uppercase block font-medium">Solved</span>
              <span className="text-base font-bold font-mono text-neutral-900 dark:text-neutral-100">
                {stats.completedCount || 0}
              </span>
            </div>
            <div className="text-center px-2 border-r border-neutral-100 dark:border-[#1e2230]">
              <span className="text-[10px] font-mono text-neutral-400 uppercase block font-medium">Challenge XP</span>
              <span className="text-base font-bold font-mono text-purple-600 dark:text-purple-400">
                +{stats.totalChallengeXp || 0}
              </span>
            </div>
            <div className="text-center px-2">
              <span className="text-[10px] font-mono text-neutral-400 uppercase block font-medium">Streak</span>
              <span className="text-base font-bold font-mono text-amber-500 flex items-center justify-center gap-0.5">
                <Flame className="w-3.5 h-3.5" />
                {stats.streak || 0}d
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 2. CATEGORY PILL SELECTOR */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-md font-bold'
                  : 'bg-white dark:bg-[#12141c] text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-[#222634] hover:border-neutral-300 dark:hover:border-neutral-700'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? '' : cat.color}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. SEARCH & SECONDARY FILTER BAR */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search challenges by keyword, bug type, or concept..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:border-purple-500 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400"
          />
        </form>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Difficulty Filter */}
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 focus:outline-none cursor-pointer"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy (Beginner)</option>
            <option value="Medium">Medium (Intermediate)</option>
            <option value="Hard">Hard (Advanced / Capstone)</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="unsolved">Unsolved Only</option>
            <option value="solved">Solved Only</option>
          </select>
        </div>
      </div>

      {/* 4. CHALLENGES GRID */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
          <p className="text-xs font-mono text-neutral-500">Loading challenge arena...</p>
        </div>
      ) : filteredChallenges.length === 0 ? (
        <div className="py-20 text-center space-y-3 p-8 rounded-3xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634]">
          <Swords className="w-10 h-10 text-neutral-400 mx-auto" />
          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
            No challenges match your active criteria
          </h3>
          <p className="text-xs text-neutral-500">
            Try switching category tabs or clearing difficulty filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredChallenges.map((c) => {
            const isBoss = c.isBoss || c.challengeType === 'boss';
            const diffStyle = UI_DIFFICULTY_MAP[c.uiDifficultyLabel] || {
              bg: 'bg-neutral-500/10',
              text: 'text-neutral-600 dark:text-neutral-400',
              border: 'border-neutral-500/20',
            };

            return (
              <div
                key={c._id}
                className={`relative rounded-3xl border transition-all duration-300 flex flex-col justify-between overflow-hidden p-6 ${
                  isBoss
                    ? 'bg-gradient-to-br from-rose-500/10 via-white dark:via-[#13111c] to-purple-500/10 border-rose-500/40 hover:border-rose-500 hover:shadow-xl'
                    : c.isSolved
                    ? 'bg-white dark:bg-[#12141c] border-emerald-500/30 hover:border-emerald-500/60 shadow-sm'
                    : 'bg-white dark:bg-[#12141c] border-neutral-200 dark:border-[#222634] hover:border-purple-500/50 hover:shadow-md'
                }`}
              >
                {/* Top Badges */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* UI Difficulty Pill */}
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${diffStyle.bg} ${diffStyle.text} ${diffStyle.border}`}
                      >
                        {c.uiDifficultyLabel || c.difficulty}
                      </span>

                      {/* Time limit badge if timed */}
                      {(c.timeLimit || c.challengeType === 'quick' || c.challengeType === 'speed') && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{c.timeLimit || (c.challengeType === 'quick' ? 60 : 90)}s</span>
                        </span>
                      )}

                      {/* Type Badge */}
                      <span className="text-[10px] font-mono uppercase text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md">
                        {c.challengeType?.replace('_', ' ')}
                      </span>
                    </div>

                    {c.isSolved && (
                      <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Solved</span>
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                    {isBoss && <Swords className="w-4 h-4 text-rose-500 shrink-0" />}
                    {c.challengeType === 'debugging' && <Bug className="w-4 h-4 text-emerald-500 shrink-0" />}
                    {c.challengeType === 'output_prediction' && <Eye className="w-4 h-4 text-cyan-500 shrink-0" />}
                    {c.challengeType === 'quick' && <Zap className="w-4 h-4 text-amber-500 shrink-0" />}
                    {c.challengeType === 'speed' && <Timer className="w-4 h-4 text-orange-500 shrink-0" />}
                    {c.challengeType === 'daily' && <Flame className="w-4 h-4 text-red-500 shrink-0" />}
                    <span>{c.title}</span>
                  </h3>

                  {/* Story / Lore Quote */}
                  {c.story && (
                    <p className="text-xs italic text-neutral-600 dark:text-neutral-400 line-clamp-2 bg-neutral-50 dark:bg-[#1a1d28] p-2 rounded-xl border border-neutral-200 dark:border-neutral-800">
                      "{c.story}"
                    </p>
                  )}

                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                {/* Footer: XP & Start Button */}
                <div className="pt-4 mt-4 border-t border-neutral-100 dark:border-[#1a1d28] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-purple-600 dark:text-purple-400">
                    <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                    <span>+{c.xpReward || 50} XP</span>
                  </div>

                  <button
                    onClick={() => handleOpenChallenge(c)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm ${
                      isBoss
                        ? 'bg-rose-600 hover:bg-rose-500 text-white'
                        : c.isSolved
                        ? 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
                        : 'bg-purple-600 hover:bg-purple-500 text-white'
                    }`}
                  >
                    <span>
                      {c.challengeType === 'output_prediction'
                        ? 'Predict'
                        : isBoss
                        ? 'Battle Boss'
                        : c.challengeType === 'debugging'
                        ? 'Fix Bug'
                        : c.challengeType === 'quick' || c.challengeType === 'speed'
                        ? 'Speedrun'
                        : c.isSolved
                        ? 'Review'
                        : 'Start'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. INTERACTIVE CHALLENGE RUNNER MODAL / ARENA */}
      {/* ========================================================================= */}
      {activeChallenge && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#0f1118] border border-neutral-200 dark:border-[#222634] w-full max-w-5xl rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-neutral-200 dark:border-[#222634] flex items-center justify-between gap-4 bg-neutral-50/50 dark:bg-[#13151f]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  {activeChallenge.challengeType === 'boss' ? (
                    <Swords className="w-5 h-5 text-rose-500" />
                  ) : activeChallenge.challengeType === 'debugging' ? (
                    <Bug className="w-5 h-5 text-emerald-500" />
                  ) : activeChallenge.challengeType === 'output_prediction' ? (
                    <Eye className="w-5 h-5 text-cyan-500" />
                  ) : (
                    <Zap className="w-5 h-5 text-amber-500" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono uppercase font-bold text-neutral-400">
                      {activeChallenge.challengeType?.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 font-bold">
                      +{activeChallenge.xpReward || 50} XP
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 truncate">
                    {activeChallenge.title}
                  </h2>
                </div>
              </div>

              {/* Countdown Timer or Close Button */}
              <div className="flex items-center gap-3 shrink-0">
                {timeLeft !== null && (
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold ${
                      timeLeft <= 15
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{timeLeft}s</span>
                  </div>
                )}

                <button
                  onClick={handleCloseRunner}
                  className="p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#1a1d28] transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {/* Boss Health Bar if Boss Challenge */}
              {activeChallenge.challengeType === 'boss' && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/60 via-purple-950/60 to-rose-950/60 border border-rose-500/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-rose-300">
                    <span className="flex items-center gap-1.5">
                      <Swords className="w-4 h-4 text-rose-400" />
                      <span>BOSS: {activeChallenge.title}</span>
                    </span>
                    <span>HP: {bossHp}%</span>
                  </div>
                  <div className="w-full bg-neutral-900 rounded-full h-3 overflow-hidden border border-rose-500/30">
                    <div
                      className="bg-gradient-to-r from-rose-600 to-amber-500 h-full transition-all duration-700"
                      style={{ width: `${bossHp}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Story / Lore Callout */}
              {activeChallenge.story && (
                <div className="p-3.5 rounded-2xl bg-purple-500/5 dark:bg-purple-950/20 border border-purple-500/20">
                  <p className="text-xs italic text-purple-900 dark:text-purple-300 leading-relaxed font-medium">
                    "{activeChallenge.story}"
                  </p>
                </div>
              )}

              {/* Problem Description */}
              <div className="space-y-1">
                <h4 className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold">
                  Objective & Spec
                </h4>
                <p className="text-xs leading-relaxed text-neutral-800 dark:text-neutral-200">
                  {activeChallenge.description}
                </p>
              </div>

              {/* ========================================================= */}
              {/* SUB-MODE A: OUTPUT PREDICTION RUNNER */}
              {/* ========================================================= */}
              {activeChallenge.challengeType === 'output_prediction' ? (
                <div className="space-y-5">
                  {/* Code Snippet to analyze */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono text-neutral-400 uppercase font-semibold">
                      Code Snippet to Analyze:
                    </span>
                    <pre className="p-4 rounded-2xl bg-[#090b10] border border-neutral-800 font-mono text-xs text-neutral-100 overflow-x-auto leading-relaxed">
                      {activeChallenge.codeSnippet}
                    </pre>
                  </div>

                  {/* Multiple Choice Options or Text Input */}
                  {activeChallenge.options && activeChallenge.options.length > 0 ? (
                    <div className="space-y-2">
                      <label className="text-[11px] font-mono text-neutral-400 uppercase font-semibold">
                        Select Predicted Output:
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {activeChallenge.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedPredictionOption(opt)}
                            className={`p-3 rounded-xl border text-left font-mono text-xs transition cursor-pointer flex items-center justify-between ${
                              selectedPredictionOption === opt
                                ? 'bg-purple-500/15 border-purple-500 text-purple-600 dark:text-purple-300 font-bold'
                                : 'bg-neutral-50 dark:bg-[#161822] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400'
                            }`}
                          >
                            <span>{opt}</span>
                            <span className="text-[10px] text-neutral-400 font-sans">Option {idx + 1}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono text-neutral-400 uppercase font-semibold">
                        Enter Predicted Console Output:
                      </label>
                      <input
                        type="text"
                        value={customPredictionInput}
                        onChange={(e) => setCustomPredictionInput(e.target.value)}
                        placeholder="e.g. 10 or [1, 2, 3] or true"
                        className="w-full px-4 py-2.5 rounded-xl font-mono text-xs bg-neutral-50 dark:bg-[#161822] border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  )}

                  {/* Submit Prediction Button */}
                  <div className="pt-2">
                    <button
                      onClick={handleSubmitChallenge}
                      disabled={runnerSubmitting || (!selectedPredictionOption && !customPredictionInput.trim())}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      {runnerSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Verifying Prediction...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Submit Prediction</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                /* ========================================================= */
                /* SUB-MODE B: CODE RUNNER (Debugging, Quick, Speed, Boss, DSA) */
                /* ========================================================= */
                <div className="space-y-4">
                  {/* Language Selector + Reset Button + AI Mentor */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-neutral-400">Language:</span>
                      <select
                        value={selectedLang.value}
                        onChange={(e) => handleLanguageChange(e.target.value)}
                        className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-bold rounded-xl px-2.5 py-1 focus:outline-none cursor-pointer"
                      >
                        {LANGUAGE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-white dark:bg-[#12141c] text-neutral-900 dark:text-neutral-100 font-mono">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setAiMentorOpen(true)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-[11px] font-mono font-bold transition cursor-pointer"
                      >
                        <Bot className="w-3.5 h-3.5 text-emerald-500" />
                        <span>AI Mentor</span>
                      </button>

                      <button
                        onClick={handleResetCode}
                        className="flex items-center gap-1 text-[11px] font-mono text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset Starter Code</span>
                      </button>
                    </div>
                  </div>

                  {/* Monaco Editor Container */}
                  <div className="h-64 sm:h-80 rounded-2xl overflow-hidden border border-neutral-200 dark:border-[#222634] shadow-inner">
                    <Editor
                      height="100%"
                      language={selectedLang.monaco}
                      value={code}
                      onChange={(newVal) => setCode(newVal || '')}
                      theme={isDark ? 'vs-dark' : 'light'}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 13,
                        lineNumbers: 'on',
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        tabSize: 4,
                        padding: { top: 12, bottom: 12 },
                      }}
                    />
                  </div>

                  {/* Standardized Test Cases Panel */}
                  <TestCasesPanel
                    sampleTestCases={activeChallenge.sampleTestCases}
                    testCases={activeChallenge.testCases}
                    testResults={submissionResult?.testResults || sampleRunResults || []}
                    isRunning={sampleRunLoading}
                    onRunSampleTests={handleRunSampleTests}
                    onRunCustomInput={handleRunCustomInput}
                    customInputResult={customInputResult}
                    isCustomRunning={isCustomRunning}
                  />

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between gap-3 pt-2 flex-wrap">
                    <div className="flex items-center gap-2 text-xs font-mono text-neutral-500">
                      <span>Shortcut:</span>
                      <kbd className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-[10px]">
                        Submit to complete challenge
                      </kbd>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleRunSampleTests}
                        disabled={sampleRunLoading || runnerSubmitting || !code.trim() || timeLeft === 0}
                        className="px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-50 text-neutral-800 dark:text-neutral-200 font-mono font-bold text-xs transition flex items-center gap-2 cursor-pointer"
                      >
                        {sampleRunLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                            <span>Testing Samples...</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Run Visible Tests</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleSubmitChallenge}
                        disabled={runnerSubmitting || !code.trim() || timeLeft === 0}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-mono font-bold text-xs transition flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        {runnerSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Evaluating Hidden Harness...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Submit Solution</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* FEEDBACK & RESULTS DISPLAY */}
              {/* ========================================================= */}
              {submissionResult && (
                <div
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    submissionResult.success
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/40 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold font-mono">
                    {submissionResult.success ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                    <span>{submissionResult.gamifiedMessage}</span>
                  </div>

                  {submissionResult.explanation && (
                    <div className="p-3 rounded-xl bg-white/60 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800 text-xs">
                      <span className="font-bold block mb-0.5">Execution Breakdown:</span>
                      <p className="leading-relaxed font-mono">{submissionResult.explanation}</p>
                    </div>
                  )}

                  {submissionResult.testResults && submissionResult.testResults.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-mono uppercase font-bold text-neutral-400 block">
                        Test Harness Results:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {submissionResult.testResults.map((tr, idx) => (
                          <div
                            key={idx}
                            className={`p-2.5 rounded-xl border text-[11px] font-mono flex items-center justify-between ${
                              tr.passed
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            <span>Test Case #{tr.testCase || idx + 1}</span>
                            <span className="font-bold">{tr.passed ? 'PASSED ✅' : 'FAILED ❌'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Next Challenge Action */}
                  {submissionResult.success && nextChallengeData?.nextChallenge && (
                    <div className="pt-3 border-t border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-emerald-600 dark:text-emerald-400 block font-bold">
                          Up Next in {nextChallengeData.sectionName || 'Challenges'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                            {nextChallengeData.nextChallenge.title}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                            {nextChallengeData.nextChallenge.difficulty}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenChallenge(nextChallengeData.nextChallenge)}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/25 transition flex items-center justify-center gap-2 cursor-pointer btn-press"
                      >
                        <span>Next Challenge</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {submissionResult.success && nextChallengeData?.allCompleted && (
                    <div className="pt-3 border-t border-emerald-500/20 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                        🎉 All challenges completed in this category!
                      </span>
                      <button
                        type="button"
                        onClick={handleCloseRunner}
                        className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-white text-xs font-bold transition"
                      >
                        Return to Hub
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Socratic AI Mentor Drawer */}
      <AIMentorDrawer
        isOpen={aiMentorOpen}
        onClose={() => setAiMentorOpen(false)}
        challengeTitle={activeChallenge?.title || 'Coding Challenge'}
        challengeDescription={activeChallenge?.description || activeChallenge?.mission || ''}
        code={code}
        language={selectedLang.label}
        recentError={submissionResult?.error || (submissionResult?.testResults?.find(t => !t.passed)?.error) || ''}
      />
    </div>
  );
};
