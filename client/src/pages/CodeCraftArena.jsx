import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  Check,
  ChevronLeft,
  Clock3,
  Code2,
  Flame,
  Loader2,
  Play,
  RotateCcw,
  Send,
  SunMoon,
  Terminal,
  X,
  Bot,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { questsAPI, submissionsAPI } from '../services/api';
import { VictoryModal } from '../components/VictoryModal';
import { AIMentorDrawer } from '../components/AIMentorDrawer';

const LANGUAGES = [
  { value: 'python', label: 'Python 3', id: 71, editor: 'python' },
  { value: 'java', label: 'Java', id: 62, editor: 'java' },
  { value: 'c', label: 'C', id: 50, editor: 'c' },
  { value: 'cpp', label: 'C++', id: 54, editor: 'cpp' },
  { value: 'javascript', label: 'JavaScript', id: 63, editor: 'javascript' },
];

const STARTER_TEMPLATES = {
  python: `# Write your Python 3 solution below\ndef solve():\n    pass\n`,
  java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}\n`,
  c: `#include <stdio.h>\n\nint main() {\n    // Write your C solution here\n    return 0;\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    // Write your C++ solution here\n    return 0;\n}\n`,
  javascript: `const fs = require('fs');\n\nfunction solve() {\n    const input = fs.readFileSync(0, 'utf-8').trim();\n    // Write your JavaScript solution here\n}\n\nsolve();\n`,
};

export const CodeCraftArena = () => {
  const { id } = useParams();
  const { user, updateUserStats } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [quest, setQuest] = useState(null);
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [code, setCode] = useState('');
  const [view, setView] = useState('story');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [victory, setVictory] = useState(null);
  const [aiMentorOpen, setAiMentorOpen] = useState(false);

  useEffect(() => {
    let active = true;
    questsAPI.getOne(id).then((response) => {
      if (!active) return;
      const nextQuest = response.data.quest;
      setQuest(nextQuest);
      const pref = user?.currentLanguage?.toLowerCase() || 'python';
      const matched = LANGUAGES.find((l) => l.value === pref || l.label.toLowerCase() === pref) || LANGUAGES[0];
      setLanguage(matched);
      setCode(nextQuest.starterTemplates?.[matched.value] || STARTER_TEMPLATES[matched.value] || '');
    }).catch(() => setQuest(null)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id, user]);

  const changeLanguage = (value) => {
    const next = LANGUAGES.find((item) => item.value === value) || LANGUAGES[0];
    setLanguage(next);
    setCode(quest?.starterTemplates?.[next.value] || STARTER_TEMPLATES[next.value] || '');
    setResult(null);
  };

  const execute = async (submit) => {
    if (!quest || !code.trim() || busy) return;
    setBusy(submit ? 'submit' : 'run');
    setResult(null);
    try {
      const response = await submissionsAPI.run({ questId: quest._id, sourceCode: code, languageId: language.id, isRunOnly: !submit });
      setResult(response.data);
      if (submit && response.data.success) {
        updateUserStats({ ...response.data, questId: quest._id });
        setVictory(response.data);
      }
    } catch (error) {
      setResult({ success: false, status: 'RUNTIME_ERROR', testResults: [{ passed: false, error: error.response?.data?.message || 'The runner could not execute this attempt.' }] });
    } finally {
      setBusy('');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070b11] text-emerald-400 font-mono">
        <Loader2 className="animate-spin size-6 mr-2" /> Syncing quest arena...
      </div>
    );
  }

  if (!quest) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <p className="text-base text-neutral-400 mb-4">Quest not found or could not be loaded.</p>
        <Link to="/dashboard" className="px-4 py-2 rounded-lg bg-emerald-500 text-black font-bold">Return to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#070b11] text-neutral-900 dark:text-neutral-100 flex flex-col font-sans transition-colors duration-200">
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/70 dark:bg-[#070b11]/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-xs font-mono font-bold hover:text-emerald-500">
            <ChevronLeft className="size-4" /> Exit to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAiMentorOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-500/20 cursor-pointer transition"
            >
              <Bot className="size-3.5 text-emerald-500" /> AI Mentor
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 cursor-pointer">
              <SunMoon className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 lg:p-6 flex-1 w-full">
        <div className="mb-5">
          <Link to="/dashboard" className="text-xs text-neutral-500 flex items-center gap-1 mb-3">
            <ChevronLeft className="size-3" /> Quest map
          </Link>
          <div className="flex flex-wrap gap-3 items-end justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-emerald-500 font-bold">
                Tier {quest.tier} / {quest.technicalTopic}
              </p>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{quest.title}</h1>
            </div>
            <div className="text-xs font-mono text-amber-500 font-bold">
              +{quest.xpReward} XP &nbsp; +{quest.coinReward} coins
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[.9fr_1.1fr] gap-5 items-start">
          <section className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12141c] rounded-xl overflow-hidden shadow-sm">
            <div className="flex border-b border-neutral-200 dark:border-neutral-800">
              <button
                onClick={() => setView('story')}
                className={`flex-1 py-3 text-xs font-bold flex justify-center gap-2 cursor-pointer ${
                  view === 'story' ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-neutral-500'
                }`}
              >
                <BookOpen className="size-4" /> Story Lore
              </button>
              <button
                onClick={() => setView('spec')}
                className={`flex-1 py-3 text-xs font-bold flex justify-center gap-2 cursor-pointer ${
                  view === 'spec' ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-neutral-500'
                }`}
              >
                <Code2 className="size-4" /> Direct Spec
              </button>
            </div>
            <div className="p-5 space-y-5">
              <p className="leading-7 text-sm text-neutral-600 dark:text-neutral-300 whitespace-pre-line">
                {view === 'story' ? quest.storyLore : quest.directSpec}
              </p>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-neutral-500 mb-2 font-mono">
                  Sample Test Cases
                </p>
                <div className="space-y-2">
                  {(quest.testCases || []).filter((item) => !item.isHidden).map((test, index) => (
                    <div key={index} className="flex justify-between gap-4 p-3 rounded-lg bg-neutral-50 dark:bg-[#0c0d0e] font-mono text-xs border border-neutral-200 dark:border-neutral-800/60">
                      <span>input: <b>{test.input || '(empty)'}</b></span>
                      <span className="text-emerald-500">output: <b>{test.expectedOutput}</b></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex justify-between items-center gap-3">
              {/* 5-Language Dropdown Selector */}
              <select
                value={language.value}
                onChange={(e) => changeLanguage(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value} className="bg-white dark:bg-[#12141c] text-neutral-900 dark:text-neutral-100 font-mono">
                    {l.label}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCode(quest.starterTemplates?.[language.value] || STARTER_TEMPLATES[language.value] || '')}
                  className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex gap-1 items-center font-mono cursor-pointer"
                >
                  <RotateCcw className="size-3" /> Reset starter
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xl">
              <Editor
                height="390px"
                language={language.editor}
                theme={isDark ? 'vs-dark' : 'light'}
                value={code}
                onChange={(value) => setCode(value || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  automaticLayout: true,
                  padding: { top: 16, bottom: 16 },
                  scrollBeyondLastLine: false,
                }}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => execute(false)}
                disabled={Boolean(busy) || !code.trim()}
                className="px-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-sm font-bold flex gap-2 items-center disabled:opacity-50 cursor-pointer"
              >
                {busy === 'run' ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4 text-emerald-500" />} Run Code
              </button>
              <button
                onClick={() => execute(true)}
                disabled={Boolean(busy) || !code.trim()}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#07130e] text-sm font-black flex gap-2 items-center disabled:opacity-50 cursor-pointer transition shadow-sm"
              >
                {busy === 'submit' ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Submit Quest
              </button>
            </div>

            {result && (
              <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12141c] rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold flex items-center gap-2">
                    <Terminal className="size-4 text-emerald-500" /> Output Console
                  </span>
                  <span className={`text-[10px] font-mono font-bold ${result.success ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {result.status} <Clock3 className="inline size-3 ml-1" /> {result.executionTime || '0.00s'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(result.testResults || []).map((test, index) => (
                    <span
                      key={index}
                      className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                        test.passed ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'
                      }`}
                    >
                      {test.passed ? <Check className="inline size-3" /> : <X className="inline size-3" />} Test {test.testCaseIndex || index + 1}
                    </span>
                  ))}
                </div>
                {result.testResults?.some((test) => !test.passed) && (
                  <p className="mt-3 text-xs text-rose-500 font-mono">
                    {result.testResults.find((test) => !test.passed)?.error || 'Output did not match expected result. Click AI Mentor for guidance!'}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <VictoryModal isOpen={Boolean(victory)} onClose={() => setVictory(null)} result={victory} />

      <AIMentorDrawer
        isOpen={aiMentorOpen}
        onClose={() => setAiMentorOpen(false)}
        challengeTitle={quest.title}
        challengeDescription={quest.directSpec || quest.storyLore || ''}
        code={code}
        language={language.label}
        recentError={result?.testResults?.find(t => !t.passed)?.error || result?.error || ''}
      />
    </div>
  );
};
