import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { questionsAPI, challengesAPI, questsAPI, submissionsAPI } from '../services/api';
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
} from 'lucide-react';
import { AIMentorDrawer } from '../components/AIMentorDrawer';

const LANGUAGE_OPTIONS = [
  { label: 'Python 3', value: 'python', judge0Id: 71, monaco: 'python' },
  { label: 'Java', value: 'java', judge0Id: 62, monaco: 'java' },
  { label: 'C', value: 'c', judge0Id: 50, monaco: 'c' },
  { label: 'C++', value: 'cpp', judge0Id: 54, monaco: 'cpp' },
  { label: 'JavaScript', value: 'javascript', judge0Id: 63, monaco: 'javascript' },
];

const STARTER_TEMPLATES = {
  python: `# Write your Python 3 solution here\ndef solve():\n    pass\n`,
  java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}\n`,
  c: `#include <stdio.h>\n\nint main() {\n    // Write your C solution here\n    return 0;\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    // Write your C++ solution here\n    return 0;\n}\n`,
  javascript: `const fs = require('fs');\n\nfunction solve() {\n    // Read standard input\n    const input = fs.readFileSync(0, 'utf-8').trim();\n    // Write your JavaScript solution here\n}\n\nsolve();\n`,
};

export const QuestArena = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDark } = useTheme();

  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    loadQuestion();
  }, [id]);

  const loadQuestion = async () => {
    setLoading(true);
    setExecutionResult(null);
    setCurrentHintLevel(0);
    setSyntaxAttemptsCount(0);
    setSyntaxGuidanceExhausted(false);
    try {
      let q = null;
      try {
        const res = await questionsAPI.getOne(id);
        if (res.data?.question) q = res.data.question;
      } catch (e) {}

      if (!q) {
        try {
          const cRes = await challengesAPI.getOne(id);
          if (cRes.data?.challenge) {
            const c = cRes.data.challenge;
            q = {
              _id: c._id,
              title: c.title,
              problemStatement: c.description || c.story || c.title,
              stage: 'Data Structures & Algorithms',
              topic: c.category || c.topic || 'DSA',
              difficulty: c.difficulty || 'Easy',
              inputDescription: c.inputDescription || '',
              outputDescription: c.outputDescription || '',
              constraints: c.constraints || '',
              examples: c.examples || [],
              starterTemplates: c.starterTemplates || (c.starterCode ? { python: c.starterCode } : {}),
              testCases: (c.testCases || []).map((tc) => ({
                input: tc.input,
                expectedOutput: tc.output || tc.expectedOutput,
                isHidden: Boolean(tc.isHidden),
              })),
              hints: (c.hints || []).map((h, i) => ({
                level: h.level || i + 1,
                title: h.title || `Hint ${h.level || i + 1}`,
                content: h.text || h.content || '',
                pointDeduction: (h.level || i + 1) * 25,
              })),
              basePoints: c.points || 100,
              isDSA: true,
              xpReward: c.xpReward || 100,
            };
          }
        } catch (e) {}
      }

      if (!q) {
        const questRes = await questsAPI.getOne(id);
        if (questRes.data?.quest) {
          const legacy = questRes.data.quest;
          q = {
            _id: legacy._id,
            title: legacy.title,
            problemStatement: legacy.problemStatement || legacy.directSpec || legacy.storyLore,
            stage: legacy.stage || legacy.levelName || 'Programming Fundamentals',
            topic: legacy.topic || legacy.technicalTopic || 'Basics',
            difficulty: legacy.difficulty || 'Easy',
            inputDescription: legacy.inputDescription || legacy.formalSpec?.inputFormat,
            outputDescription: legacy.outputDescription || legacy.formalSpec?.outputFormat,
            constraints: legacy.constraints || legacy.formalSpec?.constraints,
            examples: legacy.examples || legacy.formalSpec?.examples || [],
            starterTemplates: legacy.starterTemplates || {},
            testCases: legacy.testCases || [],
            hints: legacy.hints || [
              { level: 1, title: 'Conceptual Direction', content: 'Break the problem down and consider edge cases.', pointDeduction: 25 },
              { level: 2, title: 'Algorithmic Approach', content: 'Use the standard iteration or condition evaluation pattern.', pointDeduction: 50 },
              { level: 3, title: 'Detailed Guidance & Pseudocode', content: 'Review the starter function signature and return the calculated result.', pointDeduction: 75 },
            ],
            basePoints: 100,
            guidedWorkflow: legacy.guidedWorkflow,
          };
        }
      }

      if (q) {
        setQuestion(q);

        // Auto select language based on user preference if available
        const preferredLangName = user?.currentLanguage?.toLowerCase() || 'python';
        const matched = LANGUAGE_OPTIONS.find((l) => l.value === preferredLangName || l.label.toLowerCase() === preferredLangName) || LANGUAGE_OPTIONS[0];
        setSelectedLanguage(matched);

        const initialCode = q.starterTemplates?.[matched.value] || STARTER_TEMPLATES[matched.value] || '';
        setCode(initialCode);
      }
    } catch (err) {
      console.error('Failed to load question:', err);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-sm font-mono text-neutral-500">Loading coding environment...</p>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="py-24 text-center space-y-3">
        <p className="text-base font-bold text-neutral-900 dark:text-neutral-100">
          Question not found.
        </p>
        <Link to="/practice" className="text-xs font-semibold text-emerald-500 hover:underline">
          Return to Practice Library
        </Link>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-60px)] flex flex-col overflow-hidden bg-neutral-50 dark:bg-[#0c0d0e]">
      {/* Top Problem Header Bar */}
      <div className="shrink-0 px-4 py-2.5 bg-white dark:bg-[#12141c] border-b border-neutral-200 dark:border-[#222634] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/practice"
            className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#1a1d28] transition"
            title="Back to Practice"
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
            <span className="text-[11px] text-neutral-500 font-mono">
              {question.topic} • {question.stage}
            </span>
          </div>
        </div>

        {/* Potential Score & Hard Problem Mode Link */}
        <div className="flex items-center gap-3 shrink-0">
          {question.difficulty === 'Hard' && (
            <Link
              to={`/understand-solve/${question._id}`}
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 transition border border-purple-500/30"
              title="Step-by-step cognitive scaffolding"
            >
              <Brain className="w-3.5 h-3.5" />
              <span>Hard Problem Mode</span>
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

          {/* TAB 3: Test Execution Diagnostics */}
          {activeTab === 'tests' && (
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isRunning || isSubmitting ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                  <p className="text-xs font-mono text-neutral-500">
                    {isSubmitting ? 'Evaluating all test cases on Judge sandbox...' : 'Executing code against public cases...'}
                  </p>
                </div>
              ) : !executionResult ? (
                <div className="py-20 text-center space-y-2 text-neutral-400">
                  <Terminal className="w-8 h-8 mx-auto text-neutral-400" />
                  <p className="text-xs font-mono">No execution results yet.</p>
                  <p className="text-[11px] text-neutral-500">
                    Click "Run Code" to test sample cases or "Submit" to evaluate solution.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in">
                  {/* Status Banner */}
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
                        {executionResult.autonomyIndex !== undefined && (
                          <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 block font-semibold">
                            Autonomy: {executionResult.autonomyIndex}%
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Guided Syntax Error or Standard Error display */}
                  {executionResult.guidedSyntaxHelp ? (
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
                        Check your line structure, colons, parentheses, or indentation. Syntax guidance does not reduce your score if fixed within allowed attempts.
                      </p>
                    </div>
                  ) : executionResult.syntaxGuidanceExhausted && executionResult.isSyntaxError ? (
                    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-200 font-mono text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-rose-400 font-bold">
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>Syntax Guidance Exhausted ({executionResult.syntaxAttemptsCount}/{executionResult.allowedSyntaxAttempts} attempts)</span>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                          Traceback Revealed
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 text-rose-300 whitespace-pre-wrap">
                        {executionResult.error}
                      </div>
                      <p className="text-[11px] text-rose-300/70">
                        Full standard traceback revealed. If solved now, a slight reward reduction will apply.
                      </p>
                    </div>
                  ) : executionResult.error ? (
                    <div className="p-3.5 rounded-xl bg-neutral-900 border border-rose-500/40 text-rose-300 font-mono text-xs whitespace-pre-wrap">
                      {executionResult.error}
                    </div>
                  ) : null}

                  {/* Test Cases Details */}
                  {executionResult.testResults && (
                    <div className="space-y-2">
                      <div className="text-xs font-mono font-semibold text-neutral-400">
                        Test Case Breakdown:
                      </div>
                      {executionResult.testResults.map((tc, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border text-xs font-mono space-y-1.5 ${
                            tc.passed
                              ? 'bg-neutral-50 dark:bg-[#1a1d28] border-neutral-200 dark:border-neutral-800'
                              : 'bg-rose-500/5 border-rose-500/30'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-neutral-500">
                              CASE {tc.testCaseIndex || idx + 1} {tc.isHidden ? '(Hidden)' : ''}
                            </span>
                            <span
                              className={`font-bold ${
                                tc.passed ? 'text-emerald-500' : 'text-rose-500'
                              }`}
                            >
                              {tc.passed ? 'PASSED' : 'FAILED'}
                            </span>
                          </div>

                          {!tc.isHidden && (
                            <>
                              <div className="text-neutral-400">
                                <span>Input: </span>
                                <span className="text-neutral-900 dark:text-neutral-100">{tc.input}</span>
                              </div>
                              <div className="text-neutral-400">
                                <span>Expected: </span>
                                <span className="text-emerald-500">{tc.expectedOutput}</span>
                              </div>
                              <div className="text-neutral-400">
                                <span>Output: </span>
                                <span className={tc.passed ? 'text-emerald-500' : 'text-rose-400 font-bold'}>
                                  {tc.actualOutput || '(No output)'}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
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
              value={code}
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
        code={code}
        language={selectedLanguage.label}
        recentError={executionResult?.error || (executionResult?.testResults?.find(t => !t.passed)?.error) || ''}
      />
    </div>
  );
};
