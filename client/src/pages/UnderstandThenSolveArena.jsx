import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { questsAPI, questionsAPI, submissionsAPI } from '../services/api';
import {
  fetchProblemWithFallback,
  normalizeProblem,
  STARTER_TEMPLATES,
} from '../utils/problemNormalizer';
import { VictoryModal } from '../components/VictoryModal';
import { TestCasesPanel } from '../components/TestCasesPanel';
import {
  Brain,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Play,
  Send,
  Loader2,
  Terminal,
  Lightbulb,
  Cpu,
  Layers,
  Sparkles,
  Coins,
  ShieldCheck,
  AlertTriangle,
  Code2,
  BookOpen,
  HelpCircle,
  RotateCcw,
  XCircle,
  RefreshCw,
  Clock,
  ServerCrash,
  Database,
} from 'lucide-react';

const LANGUAGES = [
  { id: 'python', label: 'Python 3', judge0Id: 71, monacoLang: 'python' },
  { id: 'c', label: 'C (GCC 11.2)', judge0Id: 50, monacoLang: 'c' },
  { id: 'cpp', label: 'C++ (G++ 11.2)', judge0Id: 54, monacoLang: 'cpp' },
];

export const UnderstandThenSolveArena = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { isDark } = useTheme();

  const [quest, setQuest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorInfo, setErrorInfo] = useState(null);
  const [nextQuestData, setNextQuestData] = useState(null);
  const [currentStep, setCurrentStep] = useState(1); // 1 to 5

  // Coding state
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [customInputResult, setCustomInputResult] = useState(null);
  const [isCustomRunning, setIsCustomRunning] = useState(false);

  // Guided Syntax Error state
  const [syntaxAttemptsCount, setSyntaxAttemptsCount] = useState(0);
  const [syntaxGuidanceExhausted, setSyntaxGuidanceExhausted] = useState(false);

  // Progressive hints state
  const [revealedHints, setRevealedHints] = useState([1]); // Hint 1 revealed by default
  const [checkedConcepts, setCheckedConcepts] = useState({});

  // Victory modal state
  const [victoryModalOpen, setVictoryModalOpen] = useState(false);
  const [rewardData, setRewardData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    fetchQuest(isMounted);
    return () => {
      isMounted = false;
    };
  }, [id]);

  const loadNextQuestMeta = async (questDoc) => {
    if (!questDoc) return;
    try {
      const res = await questsAPI.getNext(questDoc._id, { mode: 'understand-then-solve' });
      if (res.data?.success) {
        setNextQuestData(res.data);
      }
    } catch (e) {
      try {
        const qRes = await questionsAPI.getNext(questDoc._id, { isDSA: true, difficulty: 'Hard' });
        if (qRes.data?.success) {
          setNextQuestData({
            ...qRes.data,
            nextQuest: qRes.data.nextQuestion,
          });
        }
      } catch (err2) {
        console.warn('[UnderstandThenSolveArena] Next quest meta error:', err2.message);
      }
    }
  };

  const fetchQuest = async (isMounted = true) => {
    setLoading(true);
    setErrorInfo(null);
    setSyntaxAttemptsCount(0);
    setSyntaxGuidanceExhausted(false);
    try {
      const result = await fetchProblemWithFallback(id);
      if (!isMounted) return;

      if (result.success && result.problem) {
        const q = result.problem;
        setQuest(q);

        // Auto select language from user preference
        const preferredLangName = user?.currentLanguage?.toLowerCase() || 'python';
        const matched = LANGUAGES.find(
          (l) => l.id === preferredLangName || l.label.toLowerCase().includes(preferredLangName)
        ) || LANGUAGES[0];
        setSelectedLang(matched);

        const initialCode = (q.starterTemplates && typeof q.starterTemplates[matched.id] === 'string' && q.starterTemplates[matched.id].trim())
          ? q.starterTemplates[matched.id]
          : STARTER_TEMPLATES[matched.id] || '';
        setCode(initialCode);

        loadNextQuestMeta(q);
      } else {
        setQuest(null);
        setErrorInfo({
          errorType: result.errorType || 'NOT_FOUND',
          message: result.message || 'Challenge not found.',
        });
      }
    } catch (err) {
      if (!isMounted) return;
      console.error('[UnderstandThenSolveArena] Error loading quest:', err);
      setQuest(null);
      setErrorInfo({
        errorType: 'SERVER_ERROR',
        message: err.message || 'An unexpected error occurred while loading this challenge.',
      });
    } finally {
      if (isMounted) setLoading(false);
    }
  };

  const handleLanguageChange = (langId) => {
    const nextLang = LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
    setSelectedLang(nextLang);
    const starter = (quest?.starterTemplates && typeof quest.starterTemplates[nextLang.id] === 'string' && quest.starterTemplates[nextLang.id].trim())
      ? quest.starterTemplates[nextLang.id]
      : STARTER_TEMPLATES[nextLang.id] || '';
    setCode(starter);
    setExecutionResult(null);
  };

  const handleRevealNextHint = () => {
    const nextHintNum = revealedHints.length + 1;
    if (nextHintNum <= (quest?.guidedWorkflow?.progressiveHints?.length || 3)) {
      setRevealedHints([...revealedHints, nextHintNum]);
    }
  };

  const toggleConceptCheck = (idx) => {
    setCheckedConcepts((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleRunCode = async () => {
    setRunning(true);
    setExecutionResult(null);
    setConsoleOpen(true);
    try {
      const res = await submissionsAPI.run({
        questId: quest._id,
        code,
        sourceCode: code,
        languageId: selectedLang.judge0Id,
        syntaxAttemptsCount,
        syntaxGuidanceExhausted,
        isRunOnly: true,
      });
      setExecutionResult(res.data);
      if (res.data?.syntaxAttemptsCount !== undefined) {
        setSyntaxAttemptsCount(res.data.syntaxAttemptsCount);
      }
      if (res.data?.syntaxGuidanceExhausted !== undefined) {
        setSyntaxGuidanceExhausted(res.data.syntaxGuidanceExhausted);
      }
    } catch (err) {
      setExecutionResult({
        success: false,
        status: 'ERROR',
        testResults: [{ error: err.response?.data?.message || 'Execution error' }],
      });
    } finally {
      setRunning(false);
    }
  };

  const handleRunCustomInput = async (customInput) => {
    if (!quest || !code.trim() || isCustomRunning) return;
    setIsCustomRunning(true);
    setCustomInputResult(null);
    setConsoleOpen(true);
    try {
      const res = await submissionsAPI.run({
        questId: quest._id,
        code,
        sourceCode: code,
        languageId: selectedLang.judge0Id,
        customInput,
        isRunOnly: true,
      });
      setCustomInputResult(res.data);
    } catch (err) {
      setCustomInputResult({
        status: 'RUNTIME_ERROR',
        error: err.response?.data?.message || err.message,
      });
    } finally {
      setIsCustomRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    setSubmitting(true);
    setExecutionResult(null);
    setConsoleOpen(true);
    try {
      const res = await submissionsAPI.run({
        questId: quest._id,
        code,
        sourceCode: code,
        languageId: selectedLang.judge0Id,
        syntaxAttemptsCount,
        syntaxGuidanceExhausted,
        isRunOnly: false,
      });

      setExecutionResult(res.data);
      if (res.data?.syntaxAttemptsCount !== undefined) {
        setSyntaxAttemptsCount(res.data.syntaxAttemptsCount);
      }
      if (res.data?.syntaxGuidanceExhausted !== undefined) {
        setSyntaxGuidanceExhausted(res.data.syntaxGuidanceExhausted);
      }

      if (res.data.success) {
        setRewardData({
          xpEarned: res.data.xpAwarded,
          coinsEarned: res.data.coinsAwarded,
          currentLevel: res.data.currentLevel,
          isLevelUp: res.data.isLevelUp,
          streak: res.data.currentStreak,
          isFirstSolve: res.data.isFirstSolve,
        });

        if (updateUser) {
          updateUser({
            xp: res.data.totalXp,
            coins: res.data.totalCoins,
            level: res.data.currentLevel,
            streak: { count: res.data.currentStreak, maxStreak: res.data.maxStreak },
            completedQuests: [...(user?.completedQuests || []), quest._id],
          });
        }

        setVictoryModalOpen(true);
        setCurrentStep(5); // Jump to Step 5: Complexity & Solve
      }
    } catch (err) {
      setExecutionResult({
        success: false,
        status: 'ERROR',
        testResults: [{ error: err.response?.data?.message || 'Submission error' }],
      });
    } finally {
      setSubmitting(false);
    }
  };

  // 1. Loading State
  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4 bg-[#f8f9fa] dark:bg-[#0c0d0e] px-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center animate-pulse">
            <Brain className="w-8 h-8 text-purple-500" />
          </div>
          <Loader2 className="w-6 h-6 text-purple-500 animate-spin absolute -top-1 -right-1" />
        </div>
        <div className="text-center space-y-1">
          <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 font-mono">
            Calibrating Cognitive Scaffolding...
          </h3>
          <p className="text-xs text-neutral-500 max-w-sm">
            Synthesizing problem mental models, invariant breakdowns, and progressive hints.
          </p>
        </div>
      </div>
    );
  }

  // 2. Error States (Problem Not Found, Database Error, Timeout, Server Error)
  if (!quest || errorInfo) {
    const errorType = errorInfo?.errorType || 'NOT_FOUND';
    const message = errorInfo?.message || 'Challenge not found.';

    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 bg-[#f8f9fa] dark:bg-[#0c0d0e]">
        <div className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-xl text-center space-y-6">
          {errorType === 'DATABASE_ERROR' ? (
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto">
              <Database className="w-7 h-7" />
            </div>
          ) : errorType === 'TIMEOUT' ? (
            <div className="w-14 h-14 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-orange-500 flex items-center justify-center mx-auto">
              <Clock className="w-7 h-7" />
            </div>
          ) : errorType === 'NETWORK_ERROR' || errorType === 'SERVER_ERROR' ? (
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center justify-center mx-auto">
              <ServerCrash className="w-7 h-7" />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-neutral-100 dark:bg-[#1a1d28] border border-neutral-200 dark:border-[#222634] text-neutral-400 flex items-center justify-center mx-auto">
              <BookOpen className="w-7 h-7" />
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
              {errorType === 'DATABASE_ERROR'
                ? 'Database Connection Interrupted'
                : errorType === 'TIMEOUT'
                ? 'API Request Timed Out'
                : errorType === 'NETWORK_ERROR'
                ? 'Backend Connection Failed'
                : errorType === 'SERVER_ERROR'
                ? 'Server Processing Error'
                : 'Challenge Not Found'}
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed font-mono">
              {message}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {errorType !== 'NOT_FOUND' && (
              <button
                type="button"
                onClick={() => fetchQuest(true)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Connection</span>
              </button>
            )}
            <Link
              to="/dsa"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-[#222634] text-neutral-700 dark:text-neutral-300 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-[#1a1d28] transition flex items-center justify-center gap-1.5"
            >
              <span>DSA Bank</span>
            </Link>
            <Link
              to="/hard-challenges"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-[#222634] text-neutral-700 dark:text-neutral-300 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-[#1a1d28] transition flex items-center justify-center gap-1.5"
            >
              <span>Hard Challenges</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const gw = quest.guidedWorkflow || {};
  const stepsList = [
    { num: 1, label: 'Understand' },
    { num: 2, label: 'Analyze' },
    { num: 3, label: 'Plan' },
    { num: 4, label: 'Code & Test' },
    { num: 5, label: 'Complexity & Solve' },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0c0d0e] text-neutral-900 dark:text-neutral-100 font-sans pb-16 transition-colors duration-200">
      {/* 1. TOP STAGE BAR */}
      <div className="sticky top-12 z-40 bg-white/90 dark:bg-[#121316]/90 backdrop-blur-md border-b border-neutral-200 dark:border-[#26272b] px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/hard-challenges"
              className="p-1.5 rounded-lg border border-neutral-200 dark:border-[#26272b] text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition"
              title="Back to Challenges"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.2 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  UNDERSTAND-THEN-SOLVE
                </span>
                <span className="text-xs font-mono text-neutral-500">{quest.technicalTopic || quest.topic || 'DSA'}</span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100">
                {quest.title}
              </h1>
            </div>
          </div>

          {/* Stepper Navigation & Mode Switching */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-neutral-100 dark:bg-[#1c1d20] rounded-xl border border-neutral-200 dark:border-[#26272b]">
              {stepsList.map((st) => {
                const active = currentStep === st.num;
                const isPast = currentStep > st.num;

                return (
                  <button
                    key={st.num}
                    type="button"
                    onClick={() => setCurrentStep(st.num)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono font-medium transition cursor-pointer ${
                      active
                        ? 'bg-purple-600 text-white shadow-sm font-bold'
                        : isPast
                        ? 'text-purple-600 dark:text-purple-400 hover:bg-neutral-200 dark:hover:bg-[#25272c]'
                        : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-[10px]">
                      {isPast ? '✓' : st.num}
                    </span>
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Toggle to Standard Full-Screen IDE */}
            <Link
              to={`/quest/${quest._id}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-neutral-100 dark:bg-[#1c1d20] hover:bg-neutral-200 dark:hover:bg-[#25272c] text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-[#26272b] transition"
              title="Open problem in Standard Code Arena IDE"
            >
              <Code2 className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden sm:inline">Standard Arena</span>
            </Link>

            {/* Header Next Challenge shortcut */}
            {nextQuestData?.nextQuest && (
              <button
                type="button"
                onClick={() => {
                  const nextQ = nextQuestData.nextQuest;
                  navigate(`/understand-solve/${nextQ._id}`);
                }}
                className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-sm transition cursor-pointer"
                title={`Next: ${nextQuestData.nextQuest.title}`}
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. MAIN STEP CONTENT CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* STEP 1: UNDERSTAND */}
        {currentStep === 1 && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
            {/* Header */}
            <div className="rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded border border-purple-500/20">
                  STEP 01 // UNDERSTAND THE PROBLEM
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                Problem Statement & Mental Model
              </h2>
              <p className="text-xs sm:text-sm font-mono text-neutral-600 dark:text-neutral-300 leading-relaxed bg-neutral-50 dark:bg-[#1c1d20] p-4 rounded-xl border border-neutral-200 dark:border-[#26272b]">
                "{quest.storyLore}"
              </p>

              {gw.problemInterpretation && (
                <div className="space-y-1.5 pt-2">
                  <h4 className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    Plain-English Interpretation:
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 font-mono leading-relaxed">
                    {gw.problemInterpretation}
                  </p>
                </div>
              )}
            </div>

            {/* Formal Spec & Examples */}
            <div className="rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] p-6 space-y-4">
              <h3 className="text-sm font-mono font-bold text-neutral-900 dark:text-neutral-100 uppercase">
                Input / Output Format & Constraints
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] space-y-1">
                  <span className="text-neutral-400 font-bold uppercase text-[10px]">Input Format</span>
                  <p className="text-neutral-800 dark:text-neutral-200">{quest.formalSpec?.inputFormat}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] space-y-1">
                  <span className="text-neutral-400 font-bold uppercase text-[10px]">Output Format</span>
                  <p className="text-neutral-800 dark:text-neutral-200">{quest.formalSpec?.outputFormat}</p>
                </div>
              </div>

              {/* Constraints Breakdown with Big-O Implications */}
              {Array.isArray(gw.constraintsBreakdown) && gw.constraintsBreakdown.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100">
                    Constraints & Performance Implications:
                  </span>
                  <div className="space-y-2">
                    {gw.constraintsBreakdown.map((cb, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-purple-500/5 dark:bg-purple-950/20 border border-purple-500/20 text-xs font-mono space-y-1"
                      >
                        <span className="text-purple-600 dark:text-purple-400 font-bold">
                          Constraint: {cb.constraint}
                        </span>
                        <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                          ⚡ <strong>Implication:</strong> {cb.implication}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Visible Sample Test Cases */}
              {((quest.sampleTestCases && quest.sampleTestCases.length > 0) || (quest.testCases && quest.testCases.length > 0)) && (
                <div className="space-y-3 pt-4 border-t border-neutral-100 dark:border-[#202226]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5 uppercase">
                      <Terminal className="w-4 h-4 text-emerald-500" />
                      <span>Visible Sample Test Cases</span>
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500">
                      Standard Verified Test Input & Output
                    </span>
                  </div>

                  {(quest.sampleTestCases && quest.sampleTestCases.length > 0
                    ? quest.sampleTestCases
                    : quest.testCases.filter(tc => !tc.isHidden)
                  ).map((tc, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] space-y-2 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-neutral-500 uppercase">Test Case {idx + 1}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
                          Sample Visible
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-400 text-[10.5px] block mb-0.5">Input:</span>
                        <pre className="p-2 rounded-lg bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 whitespace-pre-wrap font-mono">
                          {tc.input !== undefined && tc.input !== '' ? tc.input : '<No input / void>'}
                        </pre>
                      </div>
                      <div>
                        <span className="text-neutral-400 text-[10.5px] block mb-0.5">Expected Output:</span>
                        <pre className="p-2 rounded-lg bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-neutral-800 text-emerald-600 dark:text-emerald-400 font-bold whitespace-pre-wrap font-mono">
                          {tc.expectedOutput !== undefined ? tc.expectedOutput : (tc.output !== undefined ? tc.output : '')}
                        </pre>
                      </div>
                      {tc.explanation && (
                        <p className="font-sans text-xs text-neutral-500 pt-1 border-t border-neutral-200/50 dark:border-neutral-700/50">
                          <span className="font-semibold text-neutral-600 dark:text-neutral-400">Explanation: </span>
                          {tc.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Step 1 Footer Action */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-6 py-2.5 rounded-xl text-xs font-mono font-bold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-2 shadow-sm btn-press"
              >
                <span>Proceed to Step 02: Analyze & Walkthrough</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: ANALYZE */}
        {currentStep === 2 && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
            <div className="rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded border border-purple-500/20">
                  STEP 02 // ANALYZE & TRACE INVARIANTS
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                Visual State Walkthrough & Invariants
              </h2>

              {/* Key Concepts */}
              {Array.isArray(gw.keyConcepts) && gw.keyConcepts.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100">
                    Core Invariants to Maintain:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {gw.keyConcepts.map((kc, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] text-xs font-mono flex items-start gap-2"
                      >
                        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-neutral-700 dark:text-neutral-300">{kc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Example Step-by-Step Walkthrough */}
              {Array.isArray(gw.exampleWalkthrough) && gw.exampleWalkthrough.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100">
                    Execution State Simulation:
                  </h4>
                  <div className="space-y-3">
                    {gw.exampleWalkthrough.map((ew, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] space-y-2 text-xs font-mono"
                      >
                        <div className="flex items-center justify-between font-bold text-purple-600 dark:text-purple-400">
                          <span>{ew.title}</span>
                          <span className="text-neutral-400">Step {ew.step}</span>
                        </div>
                        <div className="p-2.5 rounded bg-white dark:bg-[#121316] border border-neutral-200 dark:border-[#202226] text-emerald-600 dark:text-emerald-400">
                          <code>{ew.stateVisual}</code>
                        </div>
                        <p className="text-neutral-600 dark:text-neutral-400">{ew.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Step 2 Footer Navigation */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2 rounded-xl text-xs font-mono border border-neutral-200 dark:border-[#26272b] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
              >
                ← Back to Step 01
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-6 py-2.5 rounded-xl text-xs font-mono font-bold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-2 shadow-sm btn-press"
              >
                <span>Proceed to Step 03: Plan & Architecture</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PLAN */}
        {currentStep === 3 && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
            <div className="rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded border border-purple-500/20">
                  STEP 03 // PLAN & EVALUATE TRADE-OFFS
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                Algorithmic Strategy & Trade-Off Matrix
              </h2>

              {/* Approach Trade-Offs Matrix */}
              {Array.isArray(gw.approachTradeoffs) && gw.approachTradeoffs.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100">
                    Comparative Approach Trade-Offs:
                  </h4>
                  <div className="space-y-3">
                    {gw.approachTradeoffs.map((ap, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] space-y-2 text-xs font-mono"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="font-bold text-neutral-900 dark:text-neutral-100 text-sm">
                            {ap.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20">
                              Time: {ap.timeComplexity}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-neutral-200 dark:bg-[#202226] text-neutral-700 dark:text-neutral-300">
                              Space: {ap.spaceComplexity}
                            </span>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                          <div className="text-emerald-600 dark:text-emerald-400">
                            <strong>✓ Pros:</strong> {ap.pros}
                          </div>
                          <div className="text-amber-600 dark:text-amber-400">
                            <strong>✗ Cons:</strong> {ap.cons}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Progressive Hints Accordion */}
              {Array.isArray(gw.progressiveHints) && gw.progressiveHints.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-neutral-100 dark:border-[#202226]">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-500" />
                      <span>Progressive Hints (Revealed: {revealedHints.length} of {gw.progressiveHints.length})</span>
                    </h4>

                    {revealedHints.length < gw.progressiveHints.length && (
                      <button
                        type="button"
                        onClick={handleRevealNextHint}
                        className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                      >
                        + Unlock Next Hint
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {gw.progressiveHints.map((hint) => {
                      const isRevealed = revealedHints.includes(hint.level);

                      return (
                        <div
                          key={hint.level}
                          className={`p-3.5 rounded-xl border text-xs font-mono transition-all ${
                            isRevealed
                              ? 'bg-amber-500/5 border-amber-500/25'
                              : 'bg-neutral-50 dark:bg-[#1c1d20] border-neutral-200 dark:border-[#26272b] opacity-60'
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold text-amber-600 dark:text-amber-400">
                            <span>{hint.title}</span>
                            {!isRevealed && <span className="text-[10px] text-neutral-400 font-normal">Locked</span>}
                          </div>
                          {isRevealed ? (
                            <p className="mt-1.5 text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
                              {hint.content}
                            </p>
                          ) : (
                            <p className="mt-1 text-[11px] text-neutral-400 italic">
                              Click "+ Unlock Next Hint" to reveal this clue.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Step 3 Footer Navigation */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-4 py-2 rounded-xl text-xs font-mono border border-neutral-200 dark:border-[#26272b] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
              >
                ← Back to Step 02
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="px-6 py-2.5 rounded-xl text-xs font-mono font-bold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-2 shadow-sm btn-press"
              >
                <span>Proceed to Step 04: Code & Test</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: CODE & TEST */}
        {currentStep === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in">
            {/* Left Column: Quick Reference Drawer (Spec / Blueprint / Hints) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase text-purple-600 dark:text-purple-400">
                    Algorithmic Reference
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">
                    Reward: +{quest.xpReward} XP
                  </span>
                </div>

                {gw.pseudocodeGuide && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100">
                      Blueprint Pseudocode:
                    </span>
                    <pre className="p-3 rounded-xl bg-neutral-900 text-emerald-400 text-[11px] font-mono overflow-x-auto border border-neutral-800 leading-relaxed">
                      {gw.pseudocodeGuide}
                    </pre>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] text-xs font-mono space-y-1">
                  <span className="text-neutral-400 font-bold uppercase text-[10px]">Expected Time & Space</span>
                  <div className="text-purple-600 dark:text-purple-400 font-bold">
                    {gw.complexityAnalysis?.time || 'O(N)'} · {gw.complexityAnalysis?.space || 'O(1)'}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Code Editor & Execution Runner */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] overflow-hidden flex flex-col shadow-subtle">
                {/* Editor Header Bar */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-neutral-200 dark:border-[#26272b] bg-neutral-50 dark:bg-[#18191c]">
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedLang.id}
                      onChange={(e) => handleLanguageChange(e.target.value)}
                      className="bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-400 text-xs font-mono font-bold rounded-lg px-2.5 py-1 focus:outline-none cursor-pointer"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.id} value={l.id} className="bg-white dark:bg-[#151618] text-neutral-900 dark:text-neutral-100 font-mono">
                          {l.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const starter = (quest?.starterTemplates && typeof quest.starterTemplates[selectedLang.id] === 'string' && quest.starterTemplates[selectedLang.id].trim())
                          ? quest.starterTemplates[selectedLang.id]
                          : STARTER_TEMPLATES[selectedLang.id] || '';
                        setCode(starter);
                      }}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
                      title="Reset to Starter Template"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRunCode}
                      disabled={running || submitting}
                      className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-neutral-100 hover:bg-neutral-200 dark:bg-[#202226] dark:hover:bg-[#282a30] text-neutral-700 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 text-emerald-500" />}
                      <span>Run Sample</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSubmitCode}
                      disabled={running || submitting}
                      className="px-4 py-1.5 rounded-lg text-xs font-mono font-bold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50 btn-press"
                    >
                      {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      <span>Submit Solution</span>
                    </button>
                  </div>
                </div>

                {/* Monaco Editor */}
                <div className="h-[420px] w-full">
                  <Editor
                    height="100%"
                    language={selectedLang.monacoLang || 'python'}
                    theme={isDark ? 'vs-dark' : 'light'}
                    value={typeof code === 'string' ? code : ''}
                    onChange={(val) => setCode(val || '')}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 13,
                      fontFamily: 'JetBrains Mono, Fira Code, monospace',
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 4,
                    }}
                  />
                </div>

                {/* Console Drawer */}
                {consoleOpen && (
                  <div className="border-t border-neutral-200 dark:border-[#26272b] p-4 bg-neutral-900 text-neutral-100 font-mono text-xs space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-neutral-400">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-3.5 h-3.5 text-purple-400" />
                        <span>Execution Console</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setConsoleOpen(false)}
                        className="text-neutral-400 hover:text-white"
                      >
                        ✕ Close
                      </button>
                    </div>

                    {running || submitting ? (
                      <div className="py-4 flex items-center justify-center gap-2 text-neutral-400">
                        <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                        <span>Evaluating test cases via Judge0 runner...</span>
                      </div>
                    ) : executionResult ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded font-bold text-[10px] uppercase border ${
                                executionResult.status === 'ACCEPTED' || executionResult.status === 'Accepted'
                                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                  : executionResult.status === 'WRONG_ANSWER' || executionResult.status === 'Wrong Answer'
                                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 shadow-sm'
                                  : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                              }`}
                            >
                              {executionResult.status === 'WRONG_ANSWER' ? 'Wrong Answer' : executionResult.status || (executionResult.success ? 'ACCEPTED' : 'FAILED')}
                            </span>
                            <span className="text-neutral-400 text-[11px]">
                              Passed {executionResult.passedTests || 0} / {executionResult.totalTests || 0} tests
                            </span>
                          </div>
                          {!executionResult.success && (
                            <span className="text-[10px] text-rose-400 font-bold uppercase">
                              Evaluation Halted
                            </span>
                          )}
                        </div>

                        {/* Guided Syntax Help or Standard Error Display */}
                        {executionResult.guidedSyntaxHelp ? (
                          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 font-mono text-xs space-y-1.5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-amber-400 font-bold">
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                <span>Guided Syntax Assistance</span>
                              </div>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                                Attempt {executionResult.syntaxAttemptsCount} of {executionResult.allowedSyntaxAttempts}
                              </span>
                            </div>
                            <p className="text-amber-100 font-semibold">{executionResult.error}</p>
                            <p className="text-[10.5px] text-amber-300/80">
                              Check line indentation, colons, or parentheses. Syntax guidance does not penalize your score if fixed within allowed attempts.
                            </p>
                          </div>
                        ) : executionResult.syntaxGuidanceExhausted && executionResult.isSyntaxError ? (
                          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-200 font-mono text-xs space-y-1.5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-rose-400 font-bold">
                                <XCircle className="w-4 h-4 shrink-0" />
                                <span>Syntax Guidance Exhausted ({executionResult.syntaxAttemptsCount}/{executionResult.allowedSyntaxAttempts} attempts)</span>
                              </div>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                                Traceback Revealed
                              </span>
                            </div>
                            <div className="p-2 rounded bg-neutral-950 border border-neutral-800 text-rose-300 whitespace-pre-wrap">
                              {executionResult.error}
                            </div>
                            <p className="text-[10.5px] text-rose-300/70">
                              Full standard traceback revealed. If solved now, a slight reward reduction will apply.
                            </p>
                          </div>
                        ) : executionResult.error ? (
                          <div className="p-3 rounded-xl bg-neutral-950 border border-rose-500/40 text-rose-300 font-mono text-xs whitespace-pre-wrap">
                            {executionResult.error}
                          </div>
                        ) : null}

                        {/* Test details */}
                        <div className="max-h-56 overflow-y-auto space-y-2 text-[11px] pr-1">
                          {(executionResult.testResults || []).map((tr, i) => (
                            <div
                              key={i}
                              className={`p-3 rounded-xl border space-y-2 ${
                                tr.passed
                                  ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-300'
                                  : 'bg-rose-950/40 border-rose-500/30 text-rose-300 shadow-sm'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span>Test #{tr.testCaseIndex || i + 1}</span>
                                <span className={`px-2 py-0.2 rounded text-[10px] font-mono uppercase ${tr.passed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                  {tr.passed ? 'PASSED ✓' : (tr.status === 'WRONG_ANSWER' ? 'Wrong Answer' : tr.status || 'FAILED')}
                                </span>
                              </div>

                              {!tr.passed && (
                                <div className="space-y-2 pt-1">
                                  {tr.error && (
                                    <div className="p-2 rounded-lg bg-rose-950/80 border border-rose-500/40 text-rose-300 font-mono text-[10.5px]">
                                      <strong className="text-rose-400 block uppercase text-[9.5px]">Error:</strong>
                                      {tr.error}
                                    </div>
                                  )}
                                  {tr.input && (
                                    <div className="p-2 rounded-lg bg-neutral-800/80 border border-neutral-700 text-neutral-200">
                                      <span className="text-[9.5px] font-bold text-neutral-400 uppercase block">Input:</span>
                                      <pre className="font-mono mt-0.5 whitespace-pre-wrap">{tr.input}</pre>
                                    </div>
                                  )}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/25">
                                      <span className="text-[9.5px] font-bold text-emerald-400 uppercase block">Expected:</span>
                                      <pre className="font-mono mt-0.5 text-emerald-300 font-bold whitespace-pre-wrap">{tr.expectedOutput || '(empty)'}</pre>
                                    </div>
                                    <div className="p-2 rounded-lg bg-rose-950/40 border border-rose-500/25">
                                      <span className="text-[9.5px] font-bold text-rose-400 uppercase block">Received:</span>
                                      <pre className={`font-mono mt-0.5 font-bold whitespace-pre-wrap ${tr.actualOutput?.includes('No output produced') ? 'text-amber-400 italic text-[10px]' : 'text-rose-300'}`}>
                                        {tr.actualOutput || '(No output produced. Did you forget to print/output the result?)'}
                                      </pre>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Standardized Test Cases Interactive Panel */}
              <TestCasesPanel
                sampleTestCases={quest?.sampleTestCases}
                testCases={quest?.testCases}
                testResults={executionResult?.testResults || []}
                isRunning={running || submitting}
                onRunSampleTests={handleRunCode}
                onRunCustomInput={handleRunCustomInput}
                customInputResult={customInputResult}
                isCustomRunning={isCustomRunning}
              />
            </div>
          </div>
        )}

        {/* STEP 5: SOLVE & COMPLEXITY RETROSPECTIVE */}
        {currentStep === 5 && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
            <div className="rounded-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  STEP 05 // MISSION COMPLETE & RETROSPECTIVE
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                  Algorithmic Mastery & Complexity Analysis
                </h2>
                <p className="text-xs font-mono text-neutral-500">
                  You have successfully implemented and verified the optimal solution for this challenge.
                </p>
              </div>

              {/* Complexity Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-purple-500/5 dark:bg-purple-950/20 border border-purple-500/20 space-y-1">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase">Time Complexity</span>
                  <div className="text-base font-bold font-mono text-purple-600 dark:text-purple-400">
                    {gw.complexityAnalysis?.time || 'O(N)'}
                  </div>
                  <p className="text-[11px] font-mono text-neutral-500 leading-tight">
                    {gw.complexityAnalysis?.explanation || 'Linear time scan per element.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-purple-500/5 dark:bg-purple-950/20 border border-purple-500/20 space-y-1">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase">Space Complexity</span>
                  <div className="text-base font-bold font-mono text-purple-600 dark:text-purple-400">
                    {gw.complexityAnalysis?.space || 'O(1)'}
                  </div>
                  <p className="text-[11px] font-mono text-neutral-500 leading-tight">
                    Optimal auxiliary state footprint.
                  </p>
                </div>
              </div>

              {/* AI Algorithmic Takeaways */}
              {Array.isArray(gw.aiTakeaways) && gw.aiTakeaways.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100">
                    Key Algorithmic Takeaways:
                  </h4>
                  <div className="space-y-2">
                    {gw.aiTakeaways.map((at, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] text-xs font-mono flex items-start gap-2"
                      >
                        <span className="text-purple-500 font-bold">💡</span>
                        <span className="text-neutral-700 dark:text-neutral-300">{at}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Back to Challenges & Next Challenge Navigation */}
              <div className="pt-4 border-t border-neutral-100 dark:border-[#202226] flex flex-col sm:flex-row items-center justify-between gap-3">
                <Link
                  to="/hard-challenges"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-mono font-bold border border-neutral-200 dark:border-[#26272b] hover:bg-neutral-100 dark:hover:bg-[#1a1d28] text-neutral-700 dark:text-neutral-300 transition flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Hard Challenges</span>
                </Link>

                {nextQuestData?.nextQuest ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nq = nextQuestData.nextQuest;
                      navigate(`/understand-solve/${nq._id}`);
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-mono font-bold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 btn-press cursor-pointer"
                  >
                    <span>Next Challenge: {nextQuestData.nextQuest.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <Link
                    to="/dsa"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-mono font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span>Return to DSA Bank</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Victory Celebration Modal */}
      <VictoryModal
        isOpen={victoryModalOpen}
        onClose={() => setVictoryModalOpen(false)}
        rewardData={rewardData}
        nextQuestSlug={null}
      />
    </div>
  );
};
