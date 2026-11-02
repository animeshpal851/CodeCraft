import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { roadmapAPI } from '../services/api';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Loader2,
  Terminal,
  HelpCircle,
  Award,
  Zap,
  Lock,
  RotateCcw,
  Play,
  Lightbulb,
  Sparkles,
  Trophy,
  Check,
  Copy,
} from 'lucide-react';

export const TopicView = () => {
  const { topicId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { isDark } = useTheme();

  const language = searchParams.get('language') || 'Python';

  const [loading, setLoading] = useState(true);
  const [topicData, setTopicData] = useState(null);
  const [activeStep, setActiveStep] = useState('learn'); // 'learn' | 'quick-check' | 'try-it' | 'challenge'

  // Quick Check state
  const [selectedOption, setSelectedOption] = useState(null);
  const [qcSubmitting, setQcSubmitting] = useState(false);
  const [qcResult, setQcResult] = useState(null);

  // Try It state
  const [tryItCode, setTryItCode] = useState('');
  const [tryItSubmitting, setTryItSubmitting] = useState(false);
  const [tryItResult, setTryItResult] = useState(null);

  // Challenge state
  const [challengeCode, setChallengeCode] = useState('');
  const [challengeSubmitting, setChallengeSubmitting] = useState(false);
  const [challengeResult, setChallengeResult] = useState(null);
  const [unlockedHintLevel, setUnlockedHintLevel] = useState(0);

  // Copy code state
  const [copiedExample, setCopiedExample] = useState(false);

  useEffect(() => {
    loadTopic();
  }, [topicId, language]);

  const loadTopic = async () => {
    setLoading(true);
    setQcResult(null);
    setTryItResult(null);
    setChallengeResult(null);
    setSelectedOption(null);
    setUnlockedHintLevel(0);

    try {
      const res = await roadmapAPI.getTopic(topicId, language);
      if (res.data) {
        setTopicData(res.data);
        // Code editor starts completely empty: students write code from scratch
        setTryItCode('');
        setChallengeCode('');
      }
    } catch (err) {
      console.error('Failed to load topic:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyExample = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedExample(true);
    setTimeout(() => setCopiedExample(false), 2000);
  };

  // Submit Quick Check
  const handleSubmitQuickCheck = async () => {
    if (selectedOption === null || qcSubmitting) return;
    setQcSubmitting(true);
    try {
      const res = await roadmapAPI.submitQuickCheck(topicId, {
        answer: selectedOption,
        language,
      });
      setQcResult(res.data);
      if (res.data.isCorrect) {
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
        if (refreshUser) refreshUser();
      }
    } catch (err) {
      console.error(err);
      setQcResult({
        success: false,
        isCorrect: false,
        message: 'Network error submitting answer. Please try again.',
      });
    } finally {
      setQcSubmitting(false);
    }
  };

  // Submit Try It Yourself
  const handleSubmitTryIt = async () => {
    if (!tryItCode.trim() || tryItSubmitting) return;
    setTryItSubmitting(true);
    try {
      const res = await roadmapAPI.submitTryIt(topicId, {
        code: tryItCode,
        language: 'python',
      });
      setTryItResult(res.data);
      if (res.data.passed) {
        confetti({ particleCount: 40, spread: 70, origin: { y: 0.6 } });
        if (refreshUser) refreshUser();
      }
    } catch (err) {
      console.error(err);
      setTryItResult({
        success: false,
        passed: false,
        message: 'Execution error in sandbox. Check your syntax.',
      });
    } finally {
      setTryItSubmitting(false);
    }
  };

  // Submit Challenge
  const handleSubmitChallenge = async () => {
    if (!challengeCode.trim() || challengeSubmitting) return;
    setChallengeSubmitting(true);
    try {
      const res = await roadmapAPI.submitTopicChallenge(topicId, {
        code: challengeCode,
        language: 'python',
        selectedLang: language,
      });
      setChallengeResult(res.data);
      if (res.data.passed) {
        confetti({ particleCount: 80, spread: 90, origin: { y: 0.5 } });
        if (refreshUser) refreshUser();
      }
    } catch (err) {
      console.error(err);
      setChallengeResult({
        success: false,
        passed: false,
        message: 'Challenge test failed. Refine your code and try again.',
      });
    } finally {
      setChallengeSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-sm font-mono text-neutral-500">Loading topic details...</p>
      </div>
    );
  }

  // Handle Locked Topic
  if (topicData && !topicData.isUnlocked) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6 animate-in fade-in">
        <div className="w-16 h-16 rounded-3xl bg-neutral-100 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] flex items-center justify-center mx-auto text-neutral-400 shadow-sm">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            This Topic is Locked
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
            CodeCraft uses strict sequential learning. You must conquer the previous topic's challenge before unlocking{' '}
            <span className="font-semibold text-neutral-900 dark:text-white">
              {topicData.topic?.name || 'this topic'}
            </span>.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to={`/roadmap?language=${language}`}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Return to Roadmap</span>
          </Link>
          {topicData.prevTopicId && (
            <Link
              to={`/roadmap/topic/${topicData.prevTopicId}?language=${language}`}
              className="px-6 py-2.5 rounded-xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] text-neutral-800 dark:text-neutral-200 font-semibold text-xs hover:border-neutral-300 dark:hover:border-neutral-700 transition"
            >
              Go to Previous Topic
            </Link>
          )}
        </div>
      </div>
    );
  }

  const topic = topicData?.topic;
  const stage = topicData?.stage;
  const isQcDone = topicData?.isQuickCheckCompleted || qcResult?.isCorrect;
  const isTryItDone = topicData?.isTryItCompleted || tryItResult?.passed;
  const isChallengeDone = topicData?.isChallengeCompleted || challengeResult?.passed;
  const nextTopicId = challengeResult?.nextTopicId || topicData?.nextTopicId;

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* 1. TOPIC HEADER & BREADCRUMB */}
      {/* ========================================================================= */}
      <div>
        <Link
          to={`/roadmap?language=${language}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-emerald-500 transition mb-3"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to {language} Roadmap</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-[#222634]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-semibold">
                {stage?.name || 'Curriculum Stage'}
              </span>
              <span className="text-neutral-400">•</span>
              <span className="text-xs font-mono text-neutral-500">Track: {language}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
              <span>{topic?.name}</span>
              {isChallengeDone && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold">
                  ✓ Conquered
                </span>
              )}
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl">
              {topic?.description}
            </p>
          </div>

          {/* User Level and Topic XP Badge */}
          <div className="flex items-center gap-2 p-2 rounded-2xl bg-neutral-100 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] self-start sm:self-auto font-mono text-xs">
            <Trophy className="w-4 h-4 text-emerald-500" />
            <span className="text-neutral-500">Current XP:</span>
            <span className="font-bold text-neutral-900 dark:text-neutral-100">
              {user?.xp || 0} XP
            </span>
            <span className="text-neutral-400">|</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              Level {user?.level || 1}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. PROGRESS STEPPER NAVIGATION */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-neutral-100 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634]">
        {[
          { id: 'learn', label: '1. Learn Concept', icon: BookOpen, isDone: true, xp: null },
          { id: 'quick-check', label: '2. Quick Check', icon: Zap, isDone: isQcDone, xp: '+10 XP' },
          { id: 'try-it', label: '3. Try It Yourself', icon: Code2, isDone: isTryItDone, xp: '+20 XP' },
          { id: 'challenge', label: '4. Topic Challenge', icon: Award, isDone: isChallengeDone, xp: '+100 XP' },
        ].map((step) => {
          const Icon = step.icon;
          const isActive = activeStep === step.id;
          return (
            <button
              key={step.id}
              onClick={() => setActiveStep(step.id)}
              className={`p-3 rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                isActive
                  ? 'bg-white dark:bg-[#1a1d28] text-emerald-600 dark:text-emerald-400 shadow-sm border border-neutral-200 dark:border-neutral-700/60'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-xs font-bold">{step.label}</span>
                </div>
                {step.isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
              </div>
              {step.xp && (
                <span className="text-[10px] font-mono text-neutral-400">{step.xp}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 3. STEP CONTENT PANELS */}
      {/* ========================================================================= */}

      {/* STEP 1: LEARN (Concept + Code Example + Expected Output) */}
      {activeStep === 'learn' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Learning Objectives */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-500" />
              <span>Learning Objectives</span>
            </h2>
            <ul className="space-y-2">
              {(topic?.learningObjectives || [
                'Understand core syntax',
                'Write clean code with zero boilerplate',
              ]).map((obj, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Concept Explanation */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-500" />
              <span>Concept Explanation</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {topic?.conceptExplanation}
            </p>
          </div>

          {/* Code Example & Expected Output */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Example Code */}
            <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 pb-2 border-b border-neutral-800">
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Example Code (Python)</span>
                </span>
                <button
                  onClick={() => handleCopyExample(topic?.exampleCode || '')}
                  className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition cursor-pointer"
                >
                  {copiedExample ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedExample ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="text-xs font-mono p-2 overflow-x-auto text-emerald-300 whitespace-pre">
                {topic?.exampleCode || '# No code example'}
              </pre>
            </div>

            {/* Expected Output */}
            <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 pb-2 border-b border-neutral-800">
                <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Expected Terminal Output</span>
                </span>
                <span className="text-[10px] text-neutral-500 font-mono">stdout</span>
              </div>
              <pre className="text-xs font-mono p-2 overflow-x-auto text-neutral-200 whitespace-pre">
                {topic?.exampleOutput || '(No output)'}
              </pre>
            </div>
          </div>

          {/* Next Action Bar */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setActiveStep('quick-check')}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition flex items-center gap-2 cursor-pointer"
            >
              <span>Take Quick Check (+10 XP)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: QUICK CHECK (+10 XP) */}
      {activeStep === 'quick-check' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold">
                  Quick Check (+10 XP)
                </span>
                {isQcDone && (
                  <span className="text-xs font-mono text-emerald-500 font-semibold">
                    ✓ Completed
                  </span>
                )}
              </div>
              <span className="text-xs text-neutral-400 font-mono">1 Question</span>
            </div>

            <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              {topic?.quickCheck?.question}
            </h3>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(topic?.quickCheck?.options || []).map((opt, idx) => {
                const isSelected = selectedOption === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedOption(idx)}
                    className={`p-4 rounded-xl border text-left font-mono text-xs transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'bg-neutral-50 dark:bg-[#161822] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400'
                    }`}
                  >
                    <span>{opt}</span>
                    <span className="text-[10px] text-neutral-400 font-sans">Option {idx + 1}</span>
                  </button>
                );
              })}
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={handleSubmitQuickCheck}
                disabled={selectedOption === null || qcSubmitting}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs transition flex items-center gap-2 cursor-pointer shadow-sm"
              >
                {qcSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                <span>Submit Answer</span>
              </button>

              <button
                onClick={() => setActiveStep('try-it')}
                className="px-5 py-2.5 rounded-xl bg-neutral-100 dark:bg-[#1a1d28] hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold text-xs transition"
              >
                Skip to Try It Yourself →
              </button>
            </div>

            {/* Feedback Banner */}
            {qcResult && (
              <div
                className={`p-4 rounded-xl border space-y-1 animate-in fade-in ${
                  qcResult.isCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-800 dark:text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-xs font-mono">
                  {qcResult.isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <HelpCircle className="w-4 h-4 text-rose-500" />}
                  <span>{qcResult.message}</span>
                </div>
                {qcResult.explanation && (
                  <p className="text-xs font-mono pl-6 leading-relaxed opacity-90">
                    {qcResult.explanation}
                  </p>
                )}
                {qcResult.isCorrect && (
                  <div className="pt-2 pl-6">
                    <button
                      onClick={() => setActiveStep('try-it')}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition cursor-pointer"
                    >
                      Next: Try It Yourself (+20 XP) →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: TRY IT YOURSELF (+20 XP) */}
      {activeStep === 'try-it' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 text-xs font-mono font-bold">
                  Try It Yourself (+20 XP)
                </span>
                {isTryItDone && (
                  <span className="text-xs font-mono text-emerald-500 font-semibold">
                    ✓ Completed
                  </span>
                )}
              </div>
              <button
                onClick={() => setTryItCode(topic?.tryItYourself?.starterCode || '')}
                className="flex items-center gap-1 text-[11px] font-mono text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Code</span>
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                {topic?.tryItYourself?.title || 'Interactive Practice'}
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                {topic?.tryItYourself?.instructions}
              </p>
            </div>

            {/* Structured Test Case for Try It */}
            {topic?.tryItYourself?.expectedOutput && (
              <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#161822] border border-neutral-200 dark:border-neutral-800 space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Test Case 1</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
                    Sample Visible
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 text-[10px] block mb-0.5">Expected Output:</span>
                  <pre className="p-2 rounded-lg bg-white dark:bg-[#10121a] border border-neutral-200 dark:border-neutral-800 text-emerald-600 dark:text-emerald-400 font-bold whitespace-pre-wrap font-mono">
                    {topic.tryItYourself.expectedOutput}
                  </pre>
                </div>
                <p className="font-sans text-xs text-neutral-500 pt-0.5">
                  <span className="font-semibold text-neutral-600 dark:text-neutral-400">Explanation: </span>
                  Write code producing the exact expected string in standard output.
                </p>
              </div>
            )}

            {/* Monaco Sandbox Editor */}
            <div className="h-48 sm:h-60 rounded-2xl overflow-hidden border border-neutral-200 dark:border-[#222634] shadow-inner">
              <Editor
                height="100%"
                language="python"
                value={tryItCode}
                onChange={(val) => setTryItCode(val || '')}
                theme={isDark ? 'vs-dark' : 'light'}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 10, bottom: 10 },
                }}
              />
            </div>

            {/* Run Button */}
            <div className="flex items-center justify-between pt-1">
              <div className="text-[11px] font-mono text-neutral-400">
                Target Output: <code className="text-neutral-700 dark:text-neutral-300 font-bold">{topic?.tryItYourself?.expectedOutput}</code>
              </div>

              <button
                onClick={handleSubmitTryIt}
                disabled={tryItSubmitting || !tryItCode.trim()}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs transition flex items-center gap-2 cursor-pointer shadow-sm"
              >
                {tryItSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>Run in Python Sandbox</span>
              </button>
            </div>

            {/* Terminal Result */}
            {tryItResult && (
              <div
                className={`p-4 rounded-xl border space-y-2 animate-in fade-in ${
                  tryItResult.passed
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-800 dark:text-rose-300'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-xs font-bold">
                  <div className="flex items-center gap-2">
                    {tryItResult.passed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Terminal className="w-4 h-4 text-rose-500" />}
                    <span>{tryItResult.message}</span>
                  </div>
                  <span>{tryItResult.passed ? 'PASSED ✅' : 'FAILED ❌'}</span>
                </div>

                <div className="p-3 rounded-lg bg-neutral-900 text-neutral-200 font-mono text-xs overflow-x-auto">
                  <div className="text-[10px] text-neutral-400 mb-1">Actual Console stdout:</div>
                  <pre className="whitespace-pre">{tryItResult.output || '(No output)'}</pre>
                </div>

                {tryItResult.passed && (
                  <div className="pt-2">
                    <button
                      onClick={() => setActiveStep('challenge')}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition cursor-pointer"
                    >
                      Next: Topic Challenge (+100 XP) →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 4: TOPIC CHALLENGE (+100 XP) */}
      {activeStep === 'challenge' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 text-xs font-mono font-bold">
                  Topic Challenge (+100 XP)
                </span>
                {isChallengeDone && (
                  <span className="text-xs font-mono text-emerald-500 font-semibold">
                    ✓ Conquered
                  </span>
                )}
              </div>
              <span className="text-xs font-mono text-emerald-500 font-bold">Unlocks Next Topic</span>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                {topic?.challenge?.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 whitespace-pre-line leading-relaxed">
                {topic?.challenge?.description}
              </p>
            </div>

            {/* Progressive Hints Accordion */}
            {topic?.challenge?.hints && topic.challenge.hints.length > 0 && (
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-[#161822] border border-neutral-200 dark:border-neutral-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-1.5 font-bold text-neutral-700 dark:text-neutral-300">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                    <span>Progressive Hints (No Code Dumps)</span>
                  </span>
                  <span className="text-[10px] text-neutral-500">
                    {unlockedHintLevel} of {topic.challenge.hints.length} hints unlocked
                  </span>
                </div>

                <div className="space-y-2">
                  {topic.challenge.hints.map((hint, idx) => {
                    const isUnlocked = unlockedHintLevel >= idx + 1;
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border text-xs font-mono transition ${
                          isUnlocked
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                            : 'bg-neutral-100 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-800 text-neutral-400'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold">Hint {idx + 1}</span>
                          {!isUnlocked && (
                            <button
                              onClick={() => setUnlockedHintLevel(idx + 1)}
                              className="text-[10px] text-emerald-500 hover:underline cursor-pointer"
                            >
                              Unlock Hint
                            </button>
                          )}
                        </div>
                        {isUnlocked && <p className="mt-1 leading-relaxed">{hint.text}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Structured Sample Test Case Display for Topic Challenge */}
            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-[#161822] border border-neutral-200 dark:border-neutral-800 space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Test Case 1</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
                  Sample Visible
                </span>
              </div>
              {topic?.challenge?.input && (
                <div>
                  <span className="text-neutral-400 text-[11px] block mb-1">Sample Input:</span>
                  <pre className="p-2.5 rounded-lg bg-white dark:bg-[#10121a] border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 whitespace-pre-wrap font-mono">
                    {topic.challenge.input}
                  </pre>
                </div>
              )}
              <div>
                <span className="text-neutral-400 text-[11px] block mb-1">Expected Output:</span>
                <pre className="p-2.5 rounded-lg bg-white dark:bg-[#10121a] border border-neutral-200 dark:border-neutral-800 text-emerald-600 dark:text-emerald-400 font-bold whitespace-pre-wrap font-mono">
                  {topic?.challenge?.expectedOutput || 'Correct execution and verified output'}
                </pre>
              </div>
              <p className="font-sans text-xs text-neutral-500 pt-1 border-t border-neutral-200/50 dark:border-neutral-800/50">
                <span className="font-semibold text-neutral-600 dark:text-neutral-400">Explanation: </span>
                Your code will be evaluated in the sandbox to verify exact match with expected output.
              </p>
            </div>

            {/* Monaco Challenge Editor */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-500">
                <span>Write Python Solution:</span>
                <button
                  onClick={() => setChallengeCode('')}
                  className="flex items-center gap-1 text-[11px] hover:text-neutral-800 dark:hover:text-neutral-200 transition cursor-pointer"
                  title="Clear Editor"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset / Clear Editor</span>
                </button>
              </div>

              <div className="h-56 sm:h-72 rounded-2xl overflow-hidden border border-neutral-200 dark:border-[#222634] shadow-inner">
                <Editor
                  height="100%"
                  language="python"
                  value={challengeCode}
                  onChange={(val) => setChallengeCode(val || '')}
                  theme={isDark ? 'vs-dark' : 'light'}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 10, bottom: 10 },
                  }}
                />
              </div>
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-end pt-1">
              <button
                onClick={handleSubmitChallenge}
                disabled={challengeSubmitting || !challengeCode.trim()}
                className="px-7 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs transition flex items-center gap-2 cursor-pointer shadow-md"
              >
                {challengeSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Evaluating Test Harness...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Submit Challenge Solution (+100 XP)</span>
                  </>
                )}
              </button>
            </div>

            {/* Evaluation Result */}
            {challengeResult && (
              <div
                className={`p-5 rounded-2xl border space-y-3 animate-in fade-in ${
                  challengeResult.passed
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-800 dark:text-rose-300'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-sm font-bold">
                  <div className="flex items-center gap-2">
                    {challengeResult.passed ? <Trophy className="w-5 h-5 text-emerald-500" /> : <Terminal className="w-5 h-5 text-rose-500" />}
                    <span>{challengeResult.message}</span>
                  </div>
                  <span>{challengeResult.passed ? 'SOLVED 🏆' : 'RETRY ❌'}</span>
                </div>

                <div className="p-3 rounded-xl bg-neutral-900 text-neutral-200 font-mono text-xs overflow-x-auto">
                  <div className="text-[10px] text-neutral-400 mb-1">Execution stdout:</div>
                  <pre className="whitespace-pre">{challengeResult.output || '(No output)'}</pre>
                </div>

                {/* UNLOCKED NEXT TOPIC BANNER */}
                {challengeResult.passed && nextTopicId && (
                  <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono uppercase font-bold text-emerald-600 dark:text-emerald-400">
                        Next Topic Unlocked!
                      </span>
                      <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                        You can now proceed to the next topic in the Python track.
                      </p>
                    </div>

                    <Link
                      to={`/roadmap/topic/${nextTopicId}?language=${language}`}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <span>Continue to Next Topic</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. PRACTICE QUESTIONS SECTION */}
      {/* ========================================================================= */}
      {topicData?.groupedQuestions && (
        <div className="space-y-4 pt-4 border-t border-neutral-200 dark:border-[#222634]">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-emerald-500" />
              <span>Supplementary Practice Problems</span>
            </h2>
            <p className="text-xs text-neutral-500">
              Additional independent practice questions related to {topic?.name}.
            </p>
          </div>

          <div className="space-y-3">
            {['Easy', 'Medium', 'Hard'].map((diff) => {
              const list = topicData.groupedQuestions[diff] || [];
              if (list.length === 0) return null;

              return (
                <div
                  key={diff}
                  className="p-4 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-2"
                >
                  <div className="flex items-center justify-between pb-1 text-xs">
                    <span
                      className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] ${
                        diff === 'Easy'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : diff === 'Medium'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {diff}
                    </span>
                    <span className="text-neutral-400 font-mono">
                      {list.filter((q) => q.isSolved).length} / {list.length} Solved
                    </span>
                  </div>

                  <div className="divide-y divide-neutral-100 dark:divide-[#1a1d28]">
                    {list.map((q) => (
                      <div
                        key={q._id}
                        className="py-2.5 flex items-center justify-between gap-3 hover:bg-neutral-50/50 dark:hover:bg-[#151722]/50 px-2 rounded-xl transition"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {q.isSolved ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-neutral-300 dark:border-neutral-700 shrink-0" />
                          )}
                          <Link
                            to={`/quest/${q._id}`}
                            className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:text-emerald-500 transition truncate"
                          >
                            {q.title}
                          </Link>
                        </div>

                        <Link
                          to={`/quest/${q._id}`}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-neutral-100 dark:bg-[#1a1d28] hover:bg-emerald-600 hover:text-white text-neutral-700 dark:text-neutral-300 transition"
                        >
                          {q.isSolved ? 'Review' : 'Solve'}
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
