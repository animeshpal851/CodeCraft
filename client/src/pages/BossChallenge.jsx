import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { challengesAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BossHealthBar } from '../components/BossHealthBar';
import { CodeEditor } from '../components/CodeEditor';
import { TestResult } from '../components/TestResult';
import { TestCasesPanel } from '../components/TestCasesPanel';
import { LevelUpModal } from '../components/LevelUpModal';
import confetti from 'canvas-confetti';
import {
  Skull,
  Shield,
  Sparkles,
  Coins,
  ChevronLeft,
  Flame,
  Swords,
  Play,
  CheckCircle2,
  Loader2,
  Trophy,
  ArrowRight,
} from 'lucide-react';

export const BossChallenge = () => {
  const { slug } = useParams();
  const { user, updateUserStats } = useAuth();

  const [bosses, setBosses] = useState([]);
  const [selectedBoss, setSelectedBoss] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [bossHp, setBossHp] = useState(100);
  const [maxHp, setMaxHp] = useState(100);

  // Execution states
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [gamificationResult, setGamificationResult] = useState(null);
  const [levelUpData, setLevelUpData] = useState(null);
  const [customInputResult, setCustomInputResult] = useState(null);
  const [isCustomRunning, setIsCustomRunning] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBossData();
  }, [slug]);

  const fetchBossData = async () => {
    setLoading(true);
    setExecutionResult(null);
    setGamificationResult(null);
    try {
      const res = await challengesAPI.getAll({ limit: 50 });
      if (res.data.success) {
        const bossList = res.data.challenges.filter((c) => c.isBoss);
        setBosses(bossList);

        let activeBoss = bossList[0];
        if (slug) {
          activeBoss = bossList.find((b) => b.slug === slug) || bossList[0];
        }

        if (activeBoss) {
          const detailRes = await challengesAPI.getOne(activeBoss.slug || activeBoss._id);
          if (detailRes.data.success) {
            const chal = detailRes.data.challenge;
            setSelectedBoss(chal);
            const mHp = chal.bossMetadata?.maxHp || 100;
            setMaxHp(mHp);
            setBossHp(mHp);

            const defaultLang = 'python';
            setSelectedLanguage('python');
            setCode(chal.starterCode?.python || chal.starterCode?.[defaultLang] || '');
          }
        }
      }
    } catch (err) {
      console.error('[Boss Battle] Error fetching boss data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    if (selectedBoss?.starterCode?.[lang]) {
      setCode(selectedBoss.starterCode[lang]);
    }
  };

  const handleRunCode = async () => {
    if (!selectedBoss || !code.trim() || isRunning) return;
    setIsRunning(true);
    setExecutionResult(null);

    try {
      const res = await submissionsAPI.run({
        challengeId: selectedBoss._id,
        language: selectedLanguage,
        sourceCode: code,
        isRunOnly: true,
      });

      if (res.data?.success) {
        setExecutionResult(res.data.result || res.data);
      }
    } catch (err) {
      console.error('[Boss Run Error]:', err);
      setExecutionResult({
        success: false,
        status: 'RUNTIME_ERROR',
        error: err.response?.data?.message || err.message,
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunCustomInput = async (customInput) => {
    if (!selectedBoss || !code.trim() || isCustomRunning) return;
    setIsCustomRunning(true);
    setCustomInputResult(null);

    try {
      const res = await submissionsAPI.run({
        challengeId: selectedBoss._id,
        language: selectedLanguage,
        sourceCode: code,
        customInput,
        isRunOnly: true,
      });

      setCustomInputResult(res.data?.result || res.data);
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
    if (!selectedBoss || !code.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setExecutionResult(null);
    setGamificationResult(null);

    try {
      const res = await submissionsAPI.submit({
        challengeId: selectedBoss._id,
        language: selectedLanguage,
        sourceCode: code,
      });

      if (res.data.success) {
        const { submission, gamification } = res.data;
        setExecutionResult(submission);
        setGamificationResult(gamification);

        const total = submission.totalTests || 1;
        const passed = submission.passedTests || 0;
        const damagePercent = Math.round((passed / total) * 100);
        const remainingHp = Math.max(0, maxHp - (maxHp * (damagePercent / 100)));
        setBossHp(remainingHp);

        if (submission.status === 'Accepted') {
          setBossHp(0);
          updateUserStats(gamification);

          if (gamification.levelUpData?.didLevelUp) {
            setLevelUpData(gamification.levelUpData);
          }

          try {
            confetti({
              particleCount: 150,
              spread: 100,
              origin: { y: 0.5 },
              colors: ['#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4'],
            });
          } catch (e) {}
        }
      }
    } catch (err) {
      console.error('[Boss Submit Error]:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
      </div>
    );
  }

  if (!selectedBoss) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <Skull className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Mythic Boss Encountered</h2>
        <Link to="/challenges" className="text-xs font-mono text-cyan-400 hover:underline">
          Return to Quests
        </Link>
      </div>
    );
  }

  const meta = selectedBoss.bossMetadata || {};

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      {/* Level Up Celebratory Modal */}
      {levelUpData && (
        <LevelUpModal
          levelUpData={levelUpData}
          onClose={() => setLevelUpData(null)}
        />
      )}

      {/* Top Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white"
        >
          <ChevronLeft className="w-4 h-4" /> Exit Boss Arena
        </Link>

        {/* Boss Switcher */}
        <div className="flex items-center gap-2">
          {bosses.map((b) => (
            <Link
              key={b._id}
              to={`/boss-battles/${b.slug}`}
              className={`px-3 py-1 rounded-xl text-xs font-mono transition ${
                b._id === selectedBoss._id
                  ? 'bg-red-950/80 border border-red-500/60 text-red-300 shadow-glow-red font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {b.bossMetadata?.bossName || b.title}
            </Link>
          ))}
        </div>
      </div>

      {/* Mythic Boss HUD Arena Card */}
      <div className="bg-gradient-to-r from-red-950/60 via-[#15101A] to-purple-950/60 border border-red-900/60 rounded-3xl p-6 sm:p-8 space-y-6 shadow-glow-red relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-red-900/30 border border-red-500/50 flex items-center justify-center text-4xl shadow-glow-red shrink-0 animate-bounce">
              {meta.avatar || '🐉'}
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-mono font-bold uppercase text-red-400 bg-red-950/80 border border-red-500/40 px-2.5 py-0.5 rounded-lg flex items-center gap-1.5 w-fit">
                <Skull className="w-3.5 h-3.5" />
                MYTHIC BOSS ENCOUNTER
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {meta.bossName || selectedBoss.title}
              </h1>
              <p className="text-xs text-red-300 font-mono">
                {meta.bossTitle || 'High Lord of Algorithms'} • Slay Reward: +{selectedBoss.xpReward} XP / +{selectedBoss.coinReward} Coins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-purple-300 font-bold flex items-center gap-1">
              <Sparkles className="w-4 h-4" /> +{selectedBoss.xpReward} XP
            </span>
            <span className="text-amber-300 font-bold flex items-center gap-1">
              <Coins className="w-4 h-4" /> +{selectedBoss.coinReward} Coins
            </span>
          </div>
        </div>

        {/* Dynamic Boss HP Bar */}
        <div className="pt-2">
          <BossHealthBar
            currentHp={bossHp}
            maxHp={maxHp}
            bossName={meta.bossName || 'Ignis the Dreaded'}
          />
        </div>
      </div>

      {/* Main 2-Column Battle Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 Cols): Boss Lore & Objective */}
        <div className="lg:col-span-5 bg-[#121826] border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl">
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              Boss Lore
            </h3>
            <p className="text-xs text-slate-300 italic bg-[#090D14] p-4 rounded-2xl border border-slate-800 leading-relaxed">
              "{meta.lore || selectedBoss.story}"
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
              Battle Mission
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed bg-[#090D14] p-4 rounded-2xl border border-slate-800">
              {selectedBoss.mission || selectedBoss.description}
            </p>
          </div>

          {/* Visible Sample Test Cases */}
          {((selectedBoss.sampleTestCases && selectedBoss.sampleTestCases.length > 0) || (selectedBoss.examples && selectedBoss.examples.length > 0)) && (
            <div className="space-y-3 pt-3 border-t border-slate-800">
              <h4 className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Visible Sample Spell Cases:
              </h4>
              {(selectedBoss.sampleTestCases && selectedBoss.sampleTestCases.length > 0
                ? selectedBoss.sampleTestCases
                : selectedBoss.examples
              ).map((tc, idx) => (
                <div key={idx} className="bg-[#090D14] p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-slate-500 uppercase">Test Case {idx + 1}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[9px] font-semibold border border-emerald-500/20">
                      Sample Visible
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block mb-0.5">INPUT:</span>
                    <pre className="p-2 rounded bg-slate-900/60 border border-slate-800 text-slate-200 whitespace-pre-wrap font-mono">
                      {tc.input !== undefined && tc.input !== '' ? tc.input : '<No input / void>'}
                    </pre>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block mb-0.5">EXPECTED OUTPUT:</span>
                    <pre className="p-2 rounded bg-slate-900/60 border border-slate-800 text-emerald-400 font-bold whitespace-pre-wrap font-mono">
                      {tc.expectedOutput !== undefined ? tc.expectedOutput : (tc.output !== undefined ? tc.output : '')}
                    </pre>
                  </div>
                  {tc.explanation && (
                    <p className="font-sans text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                      {tc.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column (7 Cols): Monaco Editor & Battle Runner */}
        <div className="lg:col-span-7 space-y-4">
          <CodeEditor
            code={code}
            onChange={setCode}
            language="python"
            supportedLanguages={['python']}
            onSubmit={handleSubmitCode}
            isSubmitting={isSubmitting}
            height="460px"
          />

          {/* Action Row: Run Code vs Attack Boss */}
          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleRunCode}
              disabled={isRunning || isSubmitting || !code.trim()}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>Test Spell (Sample Cases)</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitCode}
              disabled={isRunning || isSubmitting || !code.trim()}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-glow-red text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Swords className="w-3.5 h-3.5" />}
              <span>Cast Strike (Attack Boss)</span>
            </button>
          </div>

          {/* Standardized Test Cases Interactive Panel */}
          <TestCasesPanel
            sampleTestCases={selectedBoss.sampleTestCases}
            testCases={selectedBoss.testCases}
            testResults={executionResult?.testResults || []}
            isRunning={isRunning || isSubmitting}
            onRunSampleTests={handleRunCode}
            onRunCustomInput={handleRunCustomInput}
            customInputResult={customInputResult}
            isCustomRunning={isCustomRunning}
          />

          <TestResult
            submission={executionResult}
            gamification={gamificationResult}
          />

          {gamificationResult && (
            <div className="p-5 rounded-2xl bg-red-950/40 border border-red-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-glow-red">
              <div>
                <span className="text-xs font-bold text-red-400 block font-mono">
                  MYTHIC BOSS SLAIN!
                </span>
                <p className="text-xs text-slate-300">
                  {meta.bossName || 'The Boss'} has fallen before your algorithmic prowess!
                </p>
              </div>
              <div className="flex items-center gap-2">
                {(() => {
                  const currentIdx = bosses.findIndex((b) => b._id === selectedBoss._id);
                  const nextB = currentIdx !== -1 && currentIdx + 1 < bosses.length ? bosses[currentIdx + 1] : null;
                  return nextB ? (
                    <Link
                      to={`/boss-battles/${nextB.slug}`}
                      className="px-5 py-2.5 rounded-xl font-mono font-bold text-xs bg-red-600 hover:bg-red-500 text-white transition flex items-center gap-2 shadow-lg shadow-red-600/30"
                    >
                      <span>Challenge Next Boss</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <Link
                      to="/challenges"
                      className="px-5 py-2.5 rounded-xl font-mono font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center gap-2 shadow-sm"
                    >
                      <span>All Bosses Defeated · More Challenges</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
