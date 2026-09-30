import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Check, ChevronLeft, Clock3, Code2, Flame, Loader2, Play, RotateCcw, Send, SunMoon, Terminal, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { questsAPI, submissionsAPI } from '../services/api';
import { VictoryModal } from '../components/VictoryModal';

const LANGUAGES = [
  { value: 'python', label: 'Python', id: 71, editor: 'python' },
  { value: 'java', label: 'Java', id: 62, editor: 'java' },
  { value: 'cpp', label: 'C++', id: 54, editor: 'cpp' },
  { value: 'c', label: 'C', id: 50, editor: 'c' },
];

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

  useEffect(() => {
    let active = true;
    questsAPI.getOne(id).then((response) => {
      if (!active) return;
      const nextQuest = response.data.quest;
      setQuest(nextQuest);
      setCode(nextQuest.starterTemplates?.python || '');
    }).catch(() => setQuest(null)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const changeLanguage = (value) => {
    const next = LANGUAGES.find((item) => item.value === value) || LANGUAGES[0];
    setLanguage(next);
    setCode(quest?.starterTemplates?.[next.value] || '');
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

  const xp = user?.xp || 0;
  const level = user?.level || Math.floor(xp / 100) + 1;
  const levelProgress = xp % 100;
  const streak = typeof user?.streak === 'object' ? user.streak?.count || 0 : user?.streak || 0;

  if (loading) return <div className="min-h-[80vh] grid place-items-center text-emerald-500"><Loader2 className="animate-spin" /></div>;
  if (!quest) return <div className="min-h-[70vh] grid place-items-center text-center"><div><X className="mx-auto mb-3 text-rose-500" /><p>That quest is not available.</p><Link className="text-emerald-500 text-sm" to="/dashboard">Back to quests</Link></div></div>;

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0c0d0e] text-neutral-900 dark:text-neutral-100 transition-colors">
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-[#0c0d0e]/90 backdrop-blur px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-4 justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 font-black tracking-tight"><span className="grid place-items-center size-9 bg-emerald-500 text-[#0c0d0e] rounded-lg font-mono">&lt;/&gt;</span><span>Hilt &amp; Brackets <b className="text-emerald-500">CodeCraft</b></span></Link>
          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="hidden sm:block w-40"><div className="flex justify-between mb-1"><span>Level {level}</span><span>{levelProgress}/100 XP</span></div><div className="h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${levelProgress}%` }} /></div></div>
            <span className="text-amber-500 flex items-center gap-1"><Flame className="size-4 fill-current" /> {streak} DAYS</span>
            <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800"><SunMoon className="size-4" /></button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 lg:p-6">
        <div className="mb-5"><Link to="/dashboard" className="text-xs text-neutral-500 flex items-center gap-1 mb-3"><ChevronLeft className="size-3" /> Quest map</Link><div className="flex flex-wrap gap-3 items-end justify-between"><div><p className="text-[11px] uppercase tracking-widest text-emerald-500 font-bold">Tier {quest.tier} / {quest.technicalTopic}</p><h1 className="text-2xl sm:text-3xl font-black tracking-tight">{quest.title}</h1></div><div className="text-xs font-mono text-amber-500">+{quest.xpReward} XP &nbsp; +{quest.coinReward} coins</div></div></div>
        <div className="grid lg:grid-cols-[.9fr_1.1fr] gap-5 items-start">
          <section className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12141c] rounded-xl overflow-hidden">
            <div className="flex border-b border-neutral-200 dark:border-neutral-800"><button onClick={() => setView('story')} className={`flex-1 py-3 text-xs font-bold flex justify-center gap-2 ${view === 'story' ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-neutral-500'}`}><BookOpen className="size-4" /> Story Lore</button><button onClick={() => setView('spec')} className={`flex-1 py-3 text-xs font-bold flex justify-center gap-2 ${view === 'spec' ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-neutral-500'}`}><Code2 className="size-4" /> Direct Spec</button></div>
            <div className="p-5 space-y-5"><p className="leading-7 text-sm text-neutral-600 dark:text-neutral-300">{view === 'story' ? quest.storyLore : quest.directSpec}</p><div><p className="text-[10px] uppercase tracking-widest text-neutral-500 mb-2">Try these examples</p><div className="space-y-2">{(quest.testCases || []).filter((item) => !item.isHidden).map((test, index) => <div key={index} className="flex justify-between gap-4 p-3 rounded-lg bg-neutral-50 dark:bg-[#0c0d0e] font-mono text-xs"><span>input: <b>{test.input || '(empty)'}</b></span><span className="text-emerald-500">output: <b>{test.expectedOutput}</b></span></div>)}</div></div></div>
          </section>
          <section className="space-y-3"><div className="flex justify-between items-center gap-3"><select value={language.value} onChange={(event) => changeLanguage(event.target.value)} className="bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm font-bold">{LANGUAGES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><button type="button" onClick={() => setCode(quest.starterTemplates?.[language.value] || '')} className="text-xs text-neutral-500 flex gap-1 items-center"><RotateCcw className="size-3" /> Reset starter</button></div><div className="overflow-hidden rounded-xl border border-neutral-800 shadow-xl"><Editor height="390px" language={language.editor} theme={isDark ? 'vs-dark' : 'light'} value={code} onChange={(value) => setCode(value || '')} options={{ minimap: { enabled: false }, fontSize: 14, automaticLayout: true, padding: { top: 16, bottom: 16 }, scrollBeyondLastLine: false }} /></div><div className="flex justify-end gap-2"><button onClick={() => execute(false)} disabled={Boolean(busy) || !code.trim()} className="px-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-sm font-bold flex gap-2 items-center disabled:opacity-50">{busy === 'run' ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4 text-emerald-500" />} Run Code</button><button onClick={() => execute(true)} disabled={Boolean(busy) || !code.trim()} className="px-4 py-2 rounded-lg bg-emerald-500 text-[#07130e] text-sm font-black flex gap-2 items-center disabled:opacity-50">{busy === 'submit' ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Submit Quest</button></div>{result && <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12141c] rounded-xl p-4"><div className="flex justify-between items-center mb-3"><span className="text-xs font-bold flex items-center gap-2"><Terminal className="size-4 text-emerald-500" /> Output Console</span><span className={`text-[10px] font-mono font-bold ${result.success ? 'text-emerald-500' : 'text-rose-500'}`}>{result.status} <Clock3 className="inline size-3 ml-1" /> {result.executionTime || '0.00s'}</span></div><div className="flex flex-wrap gap-2">{(result.testResults || []).map((test, index) => <span key={index} className={`px-2 py-1 rounded-full text-[10px] font-bold ${test.passed ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'}`}>{test.passed ? <Check className="inline size-3" /> : <X className="inline size-3" />} Test {test.testCaseIndex || index + 1}</span>)}</div>{result.testResults?.some((test) => !test.passed) && <p className="mt-3 text-xs text-rose-500">{result.testResults.find((test) => !test.passed)?.error || 'That output did not match yet. Check the expected value and try again.'}</p>}</div>}</section>
        </div>
      </main>
      <VictoryModal isOpen={Boolean(victory)} onClose={() => setVictory(null)} result={victory} />
    </div>
  );
};
