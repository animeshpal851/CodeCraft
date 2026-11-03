import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { questionsAPI, challengesAPI, questsAPI, submissionsAPI } from '../services/api';
import {
  normalizeProblem,
  fetchProblemWithFallback,
  STARTER_TEMPLATES,
} from '../utils/problemNormalizer';
import {
  Play,
  Send,
  RotateCcw,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lightbulb,
  Award,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  ArrowRight,
  Terminal,
  Brain,
  Code2,
  BookOpen,
  Flame,
  Sparkles,
  Gamepad2,
  Bot,
  RefreshCw,
  Clock,
  WifiOff,
  ServerCrash,
  Database,
} from 'lucide-react';
import { AIMentorDrawer } from '../components/AIMentorDrawer';
import { TestCasesPanel } from '../components/TestCasesPanel';

const LANGUAGE_OPTIONS = [
  { label: 'Python 3', value: 'python', judge0Id: 71, monaco: 'python' },
  { label: 'C', value: 'c', judge0Id: 50, monaco: 'c' },
  { label: 'C++', value: 'cpp', judge0Id: 54, monaco: 'cpp' },
];

export const QuestArena = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDark } = useTheme();

  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorInfo, setErrorInfo] = useState(null);

  // Next Question state
  const [nextQuestionData, setNextQuestionData] = useState(null);
  const [nextLoading, setNextLoading] = useState(false);

  // Editor and Execution state
  const [selectedLanguage, setSelectedLanguage] = useState(LANGUAGE_OPTIONS[0]);
  const [code, setCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [activeTab, setActiveTab] = useState('problem'); // 'problem', 'hints', 'tests'
  const [aiMentorOpen, setAiMentorOpen] = useState(false);

  // Progressive Hints state
  // 0: No hints used (100 pts)
  // 1: Hint 1 revealed (75 pts)
  // 2: Hint 2 revealed (50 pts)
  // 3: Hint 3 revealed (25 pts)
  const [currentHintLevel, setCurrentHintLevel] = useState(0);

  // Guided Syntax Error Handling state (separate from hints)
  const [syntaxAttemptsCount, setSyntaxAttemptsCount] = useState(0);
  const [syntaxGuidanceExhausted, setSyntaxGuidanceExhausted] = useState(false);
  const [customInputResult, setCustomInputResult] = useState(null);
  const [isCustomRunning, setIsCustomRunning] = useState(false);

  useEffect(() => {
    let isMounted = true;
    loadQuestion(isMounted);
    return () => {
      isMounted = false;
    };
  }, [id]);

  const loadNextQuestionMeta = async (problemDoc) => {
    if (!problemDoc) return;
    setNextLoading(true);
    try {
      const res = await questionsAPI.getNext(problemDoc._id, {
        topic: problemDoc.topic,
        stage: problemDoc.stage,
        difficulty: problemDoc.difficulty,
        isDSA: problemDoc.isDSA,
      });
      if (res.data?.success) {
        setNextQuestionData(res.data);
      }
    } catch (err) {
      try {
        const chalRes = await challengesAPI.getNext(problemDoc._id, {
          category: problemDoc.topic,
          difficulty: problemDoc.difficulty,
          isDSA: problemDoc.isDSA,
        });
        if (chalRes.data?.success) {
          setNextQuestionData({
            ...chalRes.data,
            nextQuestion: chalRes.data.nextChallenge,
          });
        }
      } catch (err2) {
        console.warn('[QuestArena] Could not fetch next question metadata:', err2.message);
      }
    } finally {
      setNextLoading(false);
    }
  };

  const loadQuestion = async (isMounted = true) => {
    setLoading(true);
    setErrorInfo(null);
    setExecutionResult(null);
    setCurrentHintLevel(0);
    setSyntaxAttemptsCount(0);
    setSyntaxGuidanceExhausted(false);

    try {
      const result = await fetchProblemWithFallback(id);
      if (!isMounted) return;

      if (result.success && result.problem) {
        const q = result.problem;
        setQuestion(q);

        // Auto select language based on user preference if available
        const preferredLangName = user?.currentLanguage?.toLowerCase() || 'python';
        const matched = LANGUAGE_OPTIONS.find(
          (l) => l.value === preferredLangName || l.label.toLowerCase() === preferredLangName
        ) || LANGUAGE_OPTIONS[0];
        setSelectedLanguage(matched);

        const initialCode = (q.starterTemplates && typeof q.starterTemplates[matched.value] === 'string' && q.starterTemplates[matched.value].trim())
          ? q.starterTemplates[matched.value]
          : STARTER_TEMPLATES[matched.value] || '';
        setCode(initialCode);

        // Load next question context
        loadNextQuestionMeta(q);
      } else {
        setQuestion(null);
        setErrorInfo({
          errorType: result.errorType || 'NOT_FOUND',
          message: result.message || 'Question not found.',
        });
      }
    } catch (err) {
      if (!isMounted) return;
      console.error('[QuestArena] Unexpected load failure:', err);
      setQuestion(null);
      setErrorInfo({
        errorType: 'SERVER_ERROR',
        message: err.message || 'An unexpected error occurred while loading the challenge.',
      });
    } finally {
      if (isMounted) setLoading(false);
    }
  };

  const handleLanguageChange = (langValue) => {
    const opt = LANGUAGE_OPTIONS.find((o) => o.value === langValue) || LANGUAGE_OPTIONS[0];
    setSelectedLanguage(opt);
    const starter = question?.starterTemplates?.[opt.value] || STARTER_TEMPLATES[opt.value] || '';
    setCode(starter);
    setExecutionResult(null);
  };

  // Reset clears editor to starter template state
  const handleResetCode = () => {
    const starter = question?.starterTemplates?.[selectedLanguage.value] || STARTER_TEMPLATES[selectedLanguage.value] || '';
    setCode(starter);
  };

  // Run visible test cases without saving official submission
  const handleRunCode = async () => {
    if (!code.trim() || isRunning || isSubmitting) return;
    setIsRunning(true);
    setExecutionResult(null);
    setActiveTab('tests');

    try {
      const res = await submissionsAPI.run({
        questionId: question._id,
        sourceCode: code,
        language: selectedLanguage.label,
        languageId: selectedLanguage.judge0Id,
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
        status: 'RUNTIME_ERROR',
        error: err.response?.data?.message || err.message,
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Run code against custom user input
  const handleRunCustomInput = async (customInput) => {
    if (!code.trim() || isCustomRunning) return;
    setIsCustomRunning(true);
    setCustomInputResult(null);
    try {
      const res = await submissionsAPI.run({
        questionId: question._id,
        sourceCode: code,
        language: selectedLanguage.label,
        languageId: selectedLanguage.judge0Id,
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

  // Submit all test cases and compute official score with progressive hint deduction
  const handleSubmit = async () => {
    if (!code.trim() || isRunning || isSubmitting) return;
    setIsSubmitting(true);
    setExecutionResult(null);
    setActiveTab('tests');

    try {
      const res = await submissionsAPI.submit({
        questionId: question._id,
        sourceCode: code,
        language: selectedLanguage.label,
        languageId: selectedLanguage.judge0Id,
        hintLevelUsed: currentHintLevel,
        syntaxAttemptsCount,
        syntaxGuidanceExhausted,
        isRunOnly: false,
      });
      setExecutionResult(res.data);
      if (res.data?.status === 'ACCEPTED' || res.data?.success) {
        // Refresh next question meta so newly solved challenge updates counts
        loadNextQuestionMeta(question);
      }
      if (res.data?.syntaxAttemptsCount !== undefined) {
        setSyntaxAttemptsCount(res.data.syntaxAttemptsCount);
      }
      if (res.data?.syntaxGuidanceExhausted !== undefined) {
        setSyntaxGuidanceExhausted(res.data.syntaxGuidanceExhausted);
      }
    } catch (err) {
      setExecutionResult({
        success: false,
        status: 'RUNTIME_ERROR',
        error: err.response?.data?.message || err.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Potential points calculation:
  // Level 0 -> 100, Level 1 -> 75, Level 2 -> 50, Level 3 -> 25
  const potentialPoints =
    currentHintLevel === 0 ? 100 : currentHintLevel === 1 ? 75 : currentHintLevel === 2 ? 50 : 25;

  // 1. Loading State
  if (loading) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center gap-4 bg-neutral-50 dark:bg-[#0c0d0e] px-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center animate-pulse">
            <Code2 className="w-8 h-8 text-emerald-500" />
          </div>
          <Loader2 className="w-6 h-6 text-emerald-500 animate-spin absolute -top-1 -right-1" />
        </div>
        <div className="text-center space-y-1">
          <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 font-mono">
            Calibrating Coding Environment...
          </h3>
          <p className="text-xs text-neutral-500 max-w-sm">
            Fetching problem specifications, starter templates, and test harnesses from CodeCraft servers.
          </p>
        </div>
      </div>
    );
  }

  // 2. Error States (Problem Not Found, Connection Error, Database Error, Timeout)
  if (!question || errorInfo) {
    const errorType = errorInfo?.errorType || 'NOT_FOUND';
    const message = errorInfo?.message || 'The requested coding problem could not be loaded.';

    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center p-6 bg-neutral-50 dark:bg-[#0c0d0e]">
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
                : 'Problem Not Found'}
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed font-mono">
              {message}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {errorType !== 'NOT_FOUND' && (
              <button
                type="button"
                onClick={() => loadQuestion(true)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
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
              to="/practice"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-[#222634] text-neutral-700 dark:text-neutral-300 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-[#1a1d28] transition flex items-center justify-center gap-1.5"
            >
              <span>Practice Library</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Successful Problem Loaded State
  return (
    <div className="h-[calc(100vh-60px)] flex flex-col overflow-hidden bg-neutral-50 dark:bg-[#0c0d0e]">
      {/* Top Problem Header Bar */}
      <div className="shrink-0 px-4 py-2.5 bg-white dark:bg-[#12141c] border-b border-neutral-200 dark:border-[#222634] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={question.isDSA ? "/dsa" : "/practice"}
            className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#1a1d28] transition"
            title={question.isDSA ? "Back to DSA Bank" : "Back to Practice"}
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">
                {question.title}
              </h1>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.2 rounded-full ${
                  question.difficulty === 'Easy'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : question.difficulty === 'Medium'
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                }`}
              >
                {question.difficulty}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-neutral-500 font-mono">
              <span>{question.topic} • {question.stage}</span>
              {nextQuestionData?.totalCount > 1 && (
                <span className="hidden md:inline px-1.5 py-0.2 rounded bg-neutral-100 dark:bg-[#1a1d28] text-neutral-600 dark:text-neutral-400">
                  Problem {nextQuestionData.currentIndex} of {nextQuestionData.totalCount}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Potential Score & Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Quick Next Question shortcut in header if available */}
          {nextQuestionData?.nextQuestion && (
            <button
              type="button"
              onClick={() => {
                const nextQ = nextQuestionData.nextQuestion;
                const targetUrl = nextQ.difficulty === 'Hard' && nextQ.guidedWorkflow
                  ? `/understand-solve/${nextQ._id}`
                  : `/quest/${nextQ._id}`;
                navigate(targetUrl);
              }}
              className="hidden lg:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-neutral-100 dark:bg-[#1a1d28] hover:bg-neutral-200 dark:hover:bg-[#25272c] text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-[#26272b] transition cursor-pointer"
              title={`Skip or jump to: ${nextQuestionData.nextQuestion.title}`}
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-500" />
            </button>
          )}

          {question.difficulty === 'Hard' && (
            <Link
              to={`/understand-solve/${question._id}`}
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 transition border border-purple-500/30"
              title="Step-by-step cognitive scaffolding"
            >
              <Brain className="w-3.5 h-3.5" />
              <span>Cognitive Mode</span>
            </Link>
          )}

          {/* Points Meter */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono">
            <Award className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-neutral-500">Max Points:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {potentialPoints} pts
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
        {/* LEFT COLUMN: Problem Spec & Progressive Hint Drawer */}
        <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-[#222634] bg-white dark:bg-[#12141c] overflow-hidden">
          {/* Segmented Tab Header */}
          <div className="shrink-0 flex items-center gap-1 p-2 border-b border-neutral-200 dark:border-[#222634] bg-neutral-50/50 dark:bg-[#0f1015]/50 text-xs font-medium">
            <button
              onClick={() => setActiveTab('problem')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'problem'
                  ? 'bg-white dark:bg-[#1a1d28] text-neutral-900 dark:text-neutral-100 shadow-sm font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              Description & Examples
            </button>
            <button
              onClick={() => setActiveTab('hints')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'hints'
                  ? 'bg-white dark:bg-[#1a1d28] text-emerald-600 dark:text-emerald-400 shadow-sm font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>Progressive Hints</span>
              {currentHintLevel > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('tests')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'tests'
                  ? 'bg-white dark:bg-[#1a1d28] text-neutral-900 dark:text-neutral-100 shadow-sm font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Test Results</span>
            </button>
          </div>

          {/* TAB 1: Problem Statement & Examples */}
          {activeTab === 'problem' && (
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-neutral-700 dark:text-neutral-300">
              {/* Professional Scenario Context Card */}
              {(question.isGamified || question.story) && (
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-[#151824] border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-mono text-[11px] font-semibold border border-blue-500/20">
                        <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                        <span>Scenario Context</span>
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      +{question.xpReward || 50} XP
                    </span>
                  </div>

                  {question.story && (
                    <div className="p-3 rounded-xl bg-white dark:bg-[#10121a] border border-neutral-200/80 dark:border-neutral-800/80">
                      <p className="text-xs leading-relaxed text-neutral-800 dark:text-neutral-200 font-normal">
                        {question.story}
                      </p>
                    </div>
                  )}

                  {question.concept && (
                    <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
                      <span className="font-semibold text-neutral-700 dark:text-neutral-300">Core Concepts:</span>
                      <span className="px-2 py-0.5 rounded bg-neutral-200/60 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200">
                        {question.concept}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400 font-bold">
                  Problem Statement
                </h3>
                <p className="text-sm leading-relaxed text-neutral-900 dark:text-neutral-100 font-normal">
                  {question.problemStatement}
                </p>
              </div>

              {question.inputDescription && (
                <div className="space-y-1">
                  <h4 className="font-mono text-neutral-400 uppercase font-semibold text-[11px]">
                    Input Format
                  </h4>
                  <p className="leading-relaxed">{question.inputDescription}</p>
                </div>
              )}

              {question.outputDescription && (
                <div className="space-y-1">
                  <h4 className="font-mono text-neutral-400 uppercase font-semibold text-[11px]">
                    Output Format
                  </h4>
                  <p className="leading-relaxed">{question.outputDescription}</p>
                </div>
              )}

              {question.constraints && (
                <div className="space-y-1">
                  <h4 className="font-mono text-neutral-400 uppercase font-semibold text-[11px]">
                    Constraints
                  </h4>
                  <p className="font-mono text-[11px] bg-neutral-50 dark:bg-[#1a1d28] p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
                    {question.constraints}
                  </p>
                </div>
              )}

              {/* Sample Examples */}
              {question.examples && question.examples.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-mono text-neutral-400 uppercase font-semibold text-[11px]">
                    Sample Examples
                  </h4>
                  {question.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-800 space-y-2 font-mono text-[11px]"
                    >
                      <div className="font-semibold text-neutral-500 text-[10px]">EXAMPLE {i + 1}</div>
                      <div>
                        <span className="text-neutral-400">Input: </span>
                        <span className="text-neutral-900 dark:text-neutral-100">{ex.input}</span>
                      </div>
                      <div>
                        <span className="text-neutral-400">Expected Output: </span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">{ex.output}</span>
                      </div>
                      {ex.explanation && (
                        <p className="font-sans text-xs text-neutral-500 pt-1 border-t border-neutral-200/50 dark:border-neutral-700/50">
                          {ex.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Visible Sample Test Cases Section */}
              {((question.sampleTestCases && question.sampleTestCases.length > 0) || (question.testCases && question.testCases.length > 0)) && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-mono text-neutral-400 uppercase font-semibold text-[11px] flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Visible Sample Test Cases</span>
                    </h4>
                    <button
                      onClick={() => setActiveTab('tests')}
                      className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <span>Interactive Test Runner</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  {(question.sampleTestCases && question.sampleTestCases.length > 0
                    ? question.sampleTestCases
                    : question.testCases.filter(tc => !tc.isHidden)
                  ).map((tc, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-800 space-y-2 font-mono text-[11px]"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-neutral-500 uppercase tracking-wide">Test Case {idx + 1}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          Sample Visible
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block mb-0.5">Input:</span>
                        <pre className="p-2 rounded-lg bg-white dark:bg-[#10121a] border border-neutral-200/80 dark:border-neutral-800/80 text-neutral-900 dark:text-neutral-100 whitespace-pre-wrap font-mono">
                          {tc.input !== undefined && tc.input !== '' ? tc.input : '<No input / void>'}
                        </pre>
                      </div>
                      <div>
                        <span className="text-neutral-400 block mb-0.5">Expected Output:</span>
                        <pre className="p-2 rounded-lg bg-white dark:bg-[#10121a] border border-neutral-200/80 dark:border-neutral-800/80 text-emerald-600 dark:text-emerald-400 font-bold whitespace-pre-wrap font-mono">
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
          )}

          {/* TAB 2: Progressive Hints Drawer */}
          {activeTab === 'hints' && (
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-neutral-700 dark:text-neutral-300 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-amber-600 dark:text-amber-400">
                  <Lightbulb className="w-4 h-4" />
                  <span>Progressive Hint System</span>
                </div>
                <p className="text-[11px] text-neutral-500">
                  Independent solving yields 100 points. Requesting hints gradually decreases potential points to encourage autonomous reasoning while unblocking you.
                </p>
              </div>

              {/* Hint Levels 1, 2, 3 */}
              <div className="space-y-4">
                {[1, 2, 3].map((lvl) => {
                  const hintObj = question.hints?.find((h) => h.level === lvl) || {
                    level: lvl,
                    title: lvl === 1 ? 'Conceptual Direction' : lvl === 2 ? 'Approach & Algorithm' : 'Detailed Guidance',
                    content: 'Consider how inputs map to the expected output under edge conditions.',
                    pointDeduction: lvl * 25,
                  };

                  const isRevealed = currentHintLevel >= lvl;
                  const ptsYield = 100 - lvl * 25;

                  return (
                    <div
                      key={lvl}
                      className={`p-4 rounded-2xl border transition-all ${
                        isRevealed
                          ? 'bg-white dark:bg-[#1a1d28] border-neutral-200 dark:border-neutral-700 shadow-sm'
                          : 'bg-neutral-50/50 dark:bg-[#151618]/50 border-neutral-200/60 dark:border-neutral-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                              isRevealed
                                ? 'bg-amber-500 text-white'
                                : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'
                            }`}
                          >
                            {lvl}
                          </span>
                          <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                            {hintObj.title}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-neutral-400">
                          {isRevealed ? `${ptsYield} pts yield` : `Costs ${hintObj.pointDeduction} pts`}
                        </span>
                      </div>

                      {isRevealed ? (
                        <div className="text-xs text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-[#12141c] p-3 rounded-xl border border-neutral-200/60 dark:border-neutral-800 font-mono whitespace-pre-wrap leading-relaxed">
                          {hintObj.content}
                        </div>
                      ) : (
                        <div className="flex items-center justify-between pt-2">
                          <p className="text-[11px] text-neutral-500">
                            Unlock Hint {lvl} to view {hintObj.title.toLowerCase()}
                          </p>
                          <button
                            onClick={() => setCurrentHintLevel(lvl)}
                            className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 transition cursor-pointer"
                          >
                            Reveal Hint {lvl} (-{hintObj.pointDeduction} pts)
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {currentHintLevel > 0 && (
                <div className="flex justify-end">
                  <button
                    onClick={() => setCurrentHintLevel(0)}
                    className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white underline cursor-pointer"
                  >
                    Reset Hints (Restore 100 pt potential)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Test Cases & Execution Diagnostics */}
          {activeTab === 'tests' && (
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Status Banner when submitted or run */}
              {executionResult && (
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between ${
                    executionResult.success
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {executionResult.success ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 shrink-0" />
                    )}
                    <div>
                      <div className="font-mono font-bold text-sm">
                        {executionResult.status}
                      </div>
                      <div className="text-[11px] text-neutral-500 font-mono">
                        Passed: {executionResult.passedTests} / {executionResult.totalTests} tests • Runtime: {executionResult.executionTime || '0.05s'}
                      </div>
                    </div>
                  </div>

                  {executionResult.success && executionResult.pointsAwarded !== undefined && (
                    <div className="text-right">
                      <span className="text-xs font-mono text-neutral-500 block">Score Earned:</span>
                      <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">
                        +{executionResult.pointsAwarded} pts
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Guided Syntax Error or Standard Error display */}
              {executionResult?.guidedSyntaxHelp ? (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 font-mono text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-400 font-bold">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Guided Syntax Assistance</span>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                      Attempt {executionResult.syntaxAttemptsCount} of {executionResult.allowedSyntaxAttempts}
                    </span>
                  </div>
                  <p className="text-amber-100 font-semibold">{executionResult.error}</p>
                  <p className="text-[11px] text-amber-300/80">
                    Check your line structure, colons, parentheses, or indentation.
                  </p>
                </div>
              ) : executionResult?.error ? (
                <div className="p-3.5 rounded-xl bg-neutral-900 border border-rose-500/40 text-rose-300 font-mono text-xs whitespace-pre-wrap">
                  {executionResult.error}
                </div>
              ) : null}

              {/* Next Question Navigation & Continuous Practice Banner */}
              {(executionResult?.status === 'ACCEPTED' || executionResult?.success) && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                        Challenge Completed! +{executionResult.score || executionResult.xpAwarded || question.basePoints} XP
                      </span>
                    </div>
                    {nextQuestionData?.totalCount > 0 && (
                      <span className="text-xs font-mono text-neutral-500">
                        Problem {nextQuestionData.currentIndex} of {nextQuestionData.totalCount}
                      </span>
                    )}
                  </div>

                  {nextQuestionData?.allCompleted ? (
                    <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold text-purple-700 dark:text-purple-300 block">
                          🎉 Section Mastered!
                        </span>
                        <span className="text-[11px] text-purple-600/80 dark:text-purple-300/80">
                          You solved all {nextQuestionData.totalCount} problems in {nextQuestionData.sectionName}!
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {question.isDSA ? (
                          <Link
                            to="/dsa"
                            className="px-3 py-1.5 rounded-lg bg-purple-600 text-white font-semibold text-xs hover:bg-purple-500 transition"
                          >
                            Back to DSA Bank
                          </Link>
                        ) : (
                          <Link
                            to="/practice"
                            className="px-3 py-1.5 rounded-lg bg-purple-600 text-white font-semibold text-xs hover:bg-purple-500 transition"
                          >
                            Practice More
                          </Link>
                        )}
                      </div>
                    </div>
                  ) : nextQuestionData?.nextQuestion ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                          UP NEXT IN {nextQuestionData.sectionName}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                            {nextQuestionData.nextQuestion.title}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                              nextQuestionData.nextQuestion.difficulty === 'Easy'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : nextQuestionData.nextQuestion.difficulty === 'Medium'
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {nextQuestionData.nextQuestion.difficulty}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextQ = nextQuestionData.nextQuestion;
                          const targetUrl = nextQ.difficulty === 'Hard' && nextQ.guidedWorkflow
                            ? `/understand-solve/${nextQ._id}`
                            : `/quest/${nextQ._id}`;
                          navigate(targetUrl);
                        }}
                        className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition cursor-pointer shrink-0"
                      >
                        <span>Next Question</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Standardized Test Cases Interactive Panel */}
              <TestCasesPanel
                sampleTestCases={question.sampleTestCases}
                testCases={question.testCases}
                testResults={executionResult?.testResults || []}
                isRunning={isRunning || isSubmitting}
                onRunSampleTests={handleRunCode}
                onRunCustomInput={handleRunCustomInput}
                customInputResult={customInputResult}
                isCustomRunning={isCustomRunning}
              />
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Monaco Code Editor */}
        <div className="flex flex-col bg-white dark:bg-[#0c0d0e] overflow-hidden">
          {/* Editor Header: Language selector, Reset, Run, Submit */}
          <div className="shrink-0 p-2.5 bg-neutral-100 dark:bg-[#12141c] border-b border-neutral-200 dark:border-[#222634] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {/* 5-Language Dropdown Selector */}
              <div className="relative">
                <select
                  value={selectedLanguage.value}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-bold rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-white dark:bg-[#12141c] text-neutral-900 dark:text-neutral-100 font-mono">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleResetCode}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
                title="Reset to Starter Template"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Run, Submit & AI Mentor Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAiMentorOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 transition cursor-pointer"
                title="Open AI Mentor"
              >
                <Bot className="w-3.5 h-3.5 text-emerald-500" />
                <span className="hidden sm:inline">AI Mentor</span>
              </button>

              <button
                type="button"
                onClick={handleRunCode}
                disabled={isRunning || isSubmitting}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition cursor-pointer disabled:opacity-50"
              >
                {isRunning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
                )}
                <span>Run</span>
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isRunning || isSubmitting}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Submit</span>
              </button>
            </div>
          </div>

          {/* Monaco Editor Pane */}
          <div className="flex-1 min-h-[300px]">
            <Editor
              height="100%"
              language={selectedLanguage.monaco}
              theme={isDark ? 'vs-dark' : 'light'}
              value={typeof code === 'string' ? code : ''}
              onChange={(val) => setCode(val || '')}
              options={{
                fontSize: 13,
                fontFamily: 'JetBrains Mono, Fira Code, Consolas, monospace',
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                tabSize: 4,
                automaticLayout: true,
              }}
            />
          </div>
        </div>
      </div>

      {/* Socratic AI Mentor Drawer */}
      <AIMentorDrawer
        isOpen={aiMentorOpen}
        onClose={() => setAiMentorOpen(false)}
        challengeTitle={question?.title || 'Coding Problem'}
        challengeDescription={question?.description || question?.story || ''}
        code={typeof code === 'string' ? code : ''}
        language={selectedLanguage.label}
        recentError={executionResult?.error || (executionResult?.testResults?.find(t => !t.passed)?.error) || ''}
      />
    </div>
  );
};
