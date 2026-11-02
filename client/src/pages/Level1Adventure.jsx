import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { questsAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CodeEditor } from '../components/CodeEditor';
import { TestResult } from '../components/TestResult';
import { TestCasesPanel } from '../components/TestCasesPanel';
import { ProgressRing } from '../components/ProgressRing';
import { MissionMap } from '../components/MissionMap';
import confetti from 'canvas-confetti';
import {
  Play,
  ChevronRight,
  ChevronLeft,
  Terminal,
  Zap,
  Radio,
  Cpu,
  RefreshCw,
  Loader2,
  Sparkles,
  Coins,
  ArrowRight,
  BatteryCharging,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const Level1Adventure = () => {
  const { user, updateUserStats } = useAuth();
  const navigate = useNavigate();

  // Campaign & Missions state
  const [quest, setQuest] = useState(null);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [currentStage, setCurrentStage] = useState(null);
  const [completedStageIds, setCompletedStageIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  // Persistent code memory per stage and language so valid code is never wiped
  const [savedCodeMap, setSavedCodeMap] = useState({});

  // View state: 'intro' | 'map' | 'briefing' | 'terminal' | 'success' | 'failure' | 'level_complete'
  const [screen, setScreen] = useState('intro');

  // Terminal state
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [lastRewards, setLastRewards] = useState(null);
  const [customInputResult, setCustomInputResult] = useState(null);
  const [isCustomRunning, setIsCustomRunning] = useState(false);

  // Hint Drawer state
  const [showHints, setShowHints] = useState(false);
  const [revealedHintIndex, setRevealedHintIndex] = useState(0);

  useEffect(() => {
    fetchCampaign();
  }, [user?.preferredLanguage]);

  const fetchCampaign = async () => {
    setLoading(true);
    try {
      let q = null;
      try {
        const res = await questsAPI.getOne('the-lost-power-core');
        if (res.data?.success) q = res.data.quest;
      } catch (err) {}

      if (!q) {
        const listRes = await questsAPI.getAll({ level: 1 });
        if (listRes.data?.quests?.length > 0) {
          const detailRes = await questsAPI.getOne(listRes.data.quests[0]._id);
          q = detailRes.data?.quest || listRes.data.quests[0];
        }
      }

      if (q) {
        setQuest(q);

        const steps = q.steps && q.steps.length > 0 ? q.steps : [
          {
            _id: q._id,
            title: q.title,
            objective: q.problemStatement || q.directSpec || q.storyLore,
            storyDialogue: q.storyLore,
            starterCode: q.starterTemplates || { python: '# Write code here\n' },
            sampleTestCases: q.sampleTestCases || (q.testCases || []).filter(tc => !tc.isHidden),
            testCases: q.testCases || [],
            hints: q.hints || [],
            isCompleted: false,
          }
        ];
        q.steps = steps;

        const completed = new Set();
        (steps || []).forEach((s) => {
          if (s.isCompleted) completed.add(s._id);
        });
        setCompletedStageIds(completed);

        // Determine next active stage
        const firstIncompleteIdx = (steps || []).findIndex((s) => !completed.has(s._id));
        const activeIdx = firstIncompleteIdx === -1 ? (steps?.length || 1) - 1 : firstIncompleteIdx;
        setActiveStageIndex(activeIdx);
        loadStageData(steps?.[activeIdx], activeIdx);

        if (completed.size === steps.length && steps.length > 0) {
          setScreen('map');
        }
      }
    } catch (err) {
      console.error('[Adventure] Error fetching campaign:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunCustomInput = async (customInput) => {
    if (!currentStage || !code.trim() || isCustomRunning) return;
    setIsCustomRunning(true);
    setCustomInputResult(null);
    try {
      const res = await submissionsAPI.run({
        challengeId: currentStage._id,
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

  const loadStageData = (stageObj, idx, lang) => {
    if (!stageObj) return;
    setCurrentStage(stageObj);
    setActiveStageIndex(idx);

    const userPreferred = (user?.preferredLanguage || 'python').toLowerCase();
    const normalizedUserLang = userPreferred === 'c#' ? 'c' : userPreferred;
    const targetLang = lang || selectedLanguage || normalizedUserLang || 'python';
    setSelectedLanguage(targetLang);

    // Retrieve saved user code or fallback to starter template
    const cacheKey = `${stageObj._id}_${targetLang}`;
    const existingCode = savedCodeMap[cacheKey];
    if (existingCode !== undefined && existingCode !== null) {
      setCode(existingCode);
    } else {
      setCode(stageObj.starterCode?.[targetLang] || '');
    }

    setExecutionResult(null);
    setShowHints(false);
    setRevealedHintIndex(0);
  };

  const handleSelectStage = (idx) => {
    const stageObj = quest?.steps?.[idx];
    if (!stageObj) return;

    const isUnlocked = idx === 0 || completedStageIds.has(quest.steps[idx - 1]._id);
    if (!isUnlocked) return;

    loadStageData(stageObj, idx);
    setScreen('briefing');
  };

  const handleLanguageChange = (rawLang) => {
    if (!currentStage) return;
    const lang = rawLang.toLowerCase() === 'c#' ? 'c' : rawLang.toLowerCase();

    // Save current code before switching
    const currentKey = `${currentStage._id}_${selectedLanguage}`;
    setSavedCodeMap((prev) => ({ ...prev, [currentKey]: code }));

    setSelectedLanguage(lang);

    // Load code for new language
    const newKey = `${currentStage._id}_${lang}`;
    if (savedCodeMap[newKey]) {
      setCode(savedCodeMap[newKey]);
    } else if (currentStage.starterCode?.[lang]) {
      setCode(currentStage.starterCode[lang]);
    } else {
      setCode('');
    }
  };

  const handleCodeChange = (newCode) => {
    setCode(newCode);
    if (currentStage) {
      const cacheKey = `${currentStage._id}_${selectedLanguage}`;
      setSavedCodeMap((prev) => ({ ...prev, [cacheKey]: newCode }));
    }
  };

  const handleResetCode = () => {
    if (!currentStage) return;
    const starter = currentStage.starterCode?.[selectedLanguage] || '';
    setCode(starter);
    const cacheKey = `${currentStage._id}_${selectedLanguage}`;
    setSavedCodeMap((prev) => ({ ...prev, [cacheKey]: starter }));
  };

  const handleRunCode = async () => {
    if (!currentStage || !code.trim() || isRunning || isSubmitting) return;
    setIsRunning(true);
    setExecutionResult(null);

    try {
      const res = await submissionsAPI.run({
        challengeId: currentStage._id,
        language: selectedLanguage,
        sourceCode: code,
      });
      if (res.data.success) {
        setExecutionResult(res.data.result);
      }
    } catch (err) {
      console.error('[Run Code Error]:', err);
    } finally {
      setIsRunning(false);
    }
  };

  const handleExecuteMission = async () => {
    if (!currentStage || !code.trim() || isSubmitting || isRunning) return;
    setIsSubmitting(true);
    setExecutionResult(null);

    // Save code to cache
    const cacheKey = `${currentStage._id}_${selectedLanguage}`;
    setSavedCodeMap((prev) => ({ ...prev, [cacheKey]: code }));

    try {
      const res = await submissionsAPI.submit({
        challengeId: currentStage._id,
        language: selectedLanguage,
        sourceCode: code,
      });

      if (res.data.success) {
        const { submission, gamification } = res.data;
        setExecutionResult(submission);
        setLastRewards(gamification);

        if (submission.status === 'Accepted') {
          updateUserStats(gamification);
          const nextCompleted = new Set(completedStageIds);
          nextCompleted.add(currentStage._id);
          setCompletedStageIds(nextCompleted);

          try {
            confetti({
              particleCount: 110,
              spread: 90,
              origin: { y: 0.6 },
              colors: ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981'],
            });
          } catch (e) {}

          if (nextCompleted.size === (quest?.steps?.length || 8)) {
            setScreen('level_complete');
          } else {
            setScreen('success');
          }
        } else {
          setScreen('failure');
        }
      }
    } catch (err) {
      console.error('[Submit Error]:', err);
      alert(err.response?.data?.message || 'Error executing mission code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueAfterSuccess = () => {
    const nextIdx = activeStageIndex + 1;
    if (quest?.steps && nextIdx < quest.steps.length) {
      loadStageData(quest.steps[nextIdx], nextIdx);
      setScreen('briefing');
    } else {
      setScreen('level_complete');
    }
  };

  const totalStages = quest?.steps?.length || 8;
  const completedCount = completedStageIds.size;
  const powerCoreCharge = Math.min(100, Math.round((completedCount / Math.max(1, totalStages)) * 100));

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  // 1. OPENING RUINS INTRO CINEMATIC SCREEN
  if (screen === 'intro') {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4 py-8">
        <div className="max-w-2xl w-full bg-white dark:bg-[#111728] border border-slate-200 dark:border-cyan-500/40 rounded-3xl p-7 sm:p-12 text-center space-y-8 shadow-sm dark:shadow-2xl relative overflow-hidden bg-grid-pattern">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 animate-pulse" />

          {/* Glowing Power Core Sphere */}
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-1 mx-auto shadow-glow-cyan animate-pulse flex items-center justify-center">
            <div className="w-full h-full bg-[#080C14] rounded-full flex items-center justify-center text-4xl animate-float">
              💎
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/30">
              LEVEL 01 // FOUNDATIONAL EXPEDITION
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              THE LOST POWER CORE
            </h1>
          </div>

          <div className="bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 text-slate-700 dark:text-slate-300 font-mono text-xs sm:text-sm leading-relaxed text-left space-y-3 shadow-inner">
            <p className="text-cyan-700 dark:text-cyan-300 font-bold">▶ SECTOR ENTRY: THE ABANDONED RUINS</p>
            <p>You step through the blast gates into the dark CodeCraft sector. The primary power grid is dead.</p>
            <p className="text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 p-3 rounded-xl">
              "ALERT: POWER CORE STOLEN. 8 SEQUENTIAL ALGORITHMIC BARRIERS ACTIVE. RESTORE SYSTEMS FROM SCRATCH TO RECOVER."
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              Start with basic output, master variables, loops, and functions, then bypass the final data pack array.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setScreen('map')}
            className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>OPEN MISSION MAP</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // 2. MISSION MAP SCREEN (QUEST JOURNEY)
  if (screen === 'map') {
    return (
      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 space-y-8 transition-colors duration-300">
        {/* Level Banner & Power Core Reactor Gauge */}
        <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm dark:shadow-2xl bg-grid-pattern">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                LEVEL 01 QUEST JOURNEY · ZONE 01: THE FOUNDATIONS
              </span>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                Stage {completedCount} / {totalStages}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
              The Lost Power Core
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              Travel the 8 connected checkpoints. Learn step by step from zero to reclaim the energy core.
            </p>
          </div>

          {/* Power Core Circular Progress Gauge */}
          <div className="bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 p-4 rounded-3xl flex items-center justify-center shrink-0">
            <ProgressRing
              progress={powerCoreCharge}
              size={95}
              strokeWidth={7}
              icon="💎"
              label="CORE CHARGE"
            />
          </div>
        </div>

        {/* Visual Connected Quest Tree Map */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-mono font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              // LEVEL 01 EXPEDITION PATHWAY
            </span>
            <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400 font-bold">
              {completedCount} of {totalStages} Complete
            </span>
          </div>

          <MissionMap
            steps={quest?.steps || []}
            completedIds={completedStageIds}
            activeStageIndex={activeStageIndex}
            onSelectStage={handleSelectStage}
          />
        </div>
      </div>
    );
  }

  // 3. CINEMATIC MISSION BRIEFING SCREEN
  if (screen === 'briefing' && currentStage) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4 py-8">
        <div className="max-w-2xl w-full bg-white dark:bg-[#111728] border border-slate-200 dark:border-cyan-500/40 rounded-3xl p-7 sm:p-10 space-y-7 shadow-sm dark:shadow-2xl relative bg-grid-pattern">
          {/* Back Action */}
          <button
            type="button"
            onClick={() => setScreen('map')}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Mission Map
          </button>

          {/* Mission Header */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 dark:bg-cyan-500/20 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-2xl shadow-glow-cyan shrink-0">
              💎
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider text-cyan-700 dark:text-cyan-400 bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
                  LEVEL 01 · MISSION 0{activeStageIndex + 1}
                </span>
                <span className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-300 uppercase">
                  {currentStage.concept || 'Fundamentals'}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                {currentStage.title}
              </h2>
            </div>
          </div>

          <div className="h-[1px] bg-slate-200 dark:bg-slate-800" />

          {/* Cinematic Lore Narrative Box */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
              // MISSION TRANSMISSION LORE
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#080C14] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 leading-relaxed italic">
              "{currentStage.story}"
            </p>
          </div>

          {/* Direct Objective Box */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase text-cyan-700 dark:text-cyan-400 font-bold block">
              // DIRECT RUN OBJECTIVE
            </span>
            <div className="text-xs sm:text-sm text-slate-900 dark:text-white bg-blue-50/70 dark:bg-blue-950/20 p-4 rounded-2xl border border-blue-200 dark:border-blue-500/30 leading-relaxed font-semibold">
              {currentStage.mission || currentStage.description}
            </div>
          </div>

          {/* Mission Rewards Yield */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800">
            <span className="text-xs font-mono font-bold uppercase text-slate-500">
              MISSION REWARD:
            </span>
            <div className="flex items-center gap-4 text-xs font-mono font-bold">
              <span className="text-purple-600 dark:text-purple-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-purple-500" /> +{currentStage.xpReward || 20} XP
              </span>
              <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-500" /> +{currentStage.coinReward || 25} Coins
              </span>
            </div>
          </div>

          {/* Launch Terminal CTA */}
          <button
            type="button"
            onClick={() => setScreen('terminal')}
            className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Terminal className="w-4 h-4" />
            <span>ENTER MISSION TERMINAL →</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. MISSION COMPLETE RESULT SCREEN
  if (screen === 'success') {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-[#111728] border-2 border-emerald-500/80 rounded-3xl p-8 text-center space-y-6 shadow-sm dark:shadow-2xl relative overflow-hidden bg-grid-pattern">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-cyan-400 to-purple-500 animate-pulse" />

          <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 dark:bg-emerald-950/80 border-2 border-emerald-500/40 text-emerald-500 flex items-center justify-center text-4xl mx-auto shadow-md shadow-emerald-500/20">
            ✓
          </div>

          <div className="space-y-1">
            <span className="text-xs font-mono font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              MISSION COMPLETE
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              SIGNAL DECODED ✓
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              All security verification checks passed successfully!
            </p>
          </div>

          {/* Reward Yield */}
          {lastRewards?.isFirstSolve ? (
            <div className="flex items-center justify-center gap-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/30 text-xs font-mono font-bold">
              <span className="text-purple-600 dark:text-purple-300 flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-purple-500" /> +{currentStage?.xpReward || 20} XP
              </span>
              <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Coins className="w-4 h-4 text-amber-500" /> +{currentStage?.coinReward || 25} Coins
              </span>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-500/30 text-xs font-mono text-emerald-700 dark:text-emerald-300">
              ✓ Telemetry Verified · Checkpoint Active
            </div>
          )}

          {/* Power Core Energy Gauge */}
          <div className="bg-slate-50 dark:bg-[#080C14] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-2">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-slate-500">Power Core Energy:</span>
              <span className="text-cyan-600 dark:text-cyan-300">{powerCoreCharge}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${powerCoreCharge}%` }}
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={handleContinueAfterSuccess}
              className="w-full py-4 rounded-2xl font-black text-xs bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>CONTINUE TO NEXT MISSION</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setScreen('terminal')}
              className="w-full py-3 rounded-2xl font-bold text-xs bg-slate-100 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            >
              Stay in Code Terminal
            </button>

            <button
              type="button"
              onClick={() => setScreen('map')}
              className="w-full py-2 text-xs font-mono font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Return to Mission Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. MISSION FAILED SCREEN
  if (screen === 'failure') {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-[#111728] border-2 border-rose-500/80 rounded-3xl p-8 text-center space-y-6 shadow-sm dark:shadow-2xl relative bg-grid-pattern">
          <div className="w-20 h-20 rounded-3xl bg-rose-500/10 dark:bg-rose-950/80 border-2 border-rose-500/40 text-rose-500 flex items-center justify-center text-4xl mx-auto">
            ✕
          </div>

          <div className="space-y-1">
            <span className="text-xs font-mono font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">
              MISSION FAILED
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              THE SIGNAL IS STILL UNSTABLE
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              The system could not stabilize with the current algorithm logic.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-[#080C14] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-2 text-left">
            <div className="flex justify-between">
              <span className="text-slate-500">Telemetry Passed:</span>
              <span className="text-rose-600 dark:text-rose-400 font-bold">
                {executionResult?.passedTests || 0} / {executionResult?.totalTests || 1} Checks
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status:</span>
              <span className="text-rose-600 dark:text-rose-400 font-bold">
                {executionResult?.status || 'Wrong Answer'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setScreen('terminal')}
            className="w-full py-4 rounded-2xl font-black text-xs bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white transition cursor-pointer flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>RETURN TO TERMINAL & DEBUG</span>
          </button>
        </div>
      </div>
    );
  }

  // 6. GRAND LEVEL 1 CONQUERED SCREEN
  if (screen === 'level_complete') {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4">
        <div className="max-w-xl w-full bg-white dark:bg-[#111728] border-2 border-amber-500/80 rounded-3xl p-8 sm:p-12 text-center space-y-8 shadow-sm dark:shadow-2xl relative overflow-hidden bg-grid-pattern">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-purple-500 to-cyan-400 animate-pulse" />

          {/* Fully Charged Core Trophy */}
          <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-purple-600 p-1 mx-auto shadow-glow-gold animate-bounce flex items-center justify-center">
            <div className="w-full h-full bg-[#080C14] rounded-full flex items-center justify-center text-5xl">
              💎
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
              LEVEL 01 CONQUERED!
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              POWER CORE RECOVERED
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono">
              The CodeCraft realm hums with restored energy! All 8 foundational algorithmic security barriers have been mastered.
            </p>
          </div>

          {/* Reward Yield */}
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/40 flex items-center justify-center gap-6 text-xs font-mono font-black">
            <span className="text-purple-600 dark:text-purple-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-500" /> +250 Total XP
            </span>
            <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-500" /> +250 Coins
            </span>
          </div>

          {/* Level 2 Teaser */}
          <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-500/30 text-xs font-mono text-left space-y-1">
            <span className="text-[10px] text-purple-700 dark:text-purple-400 uppercase font-bold">
              NEXT ADVENTURE ZONE UNLOCKED:
            </span>
            <p className="text-slate-900 dark:text-white font-bold">ZONE 02 — THE LOGIC FORGE (LEVEL 2)</p>
            <p className="text-slate-600 dark:text-slate-400 text-[11px]">
              Counters, accumulators, and nested logic patterns await in the next zone.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 hover:opacity-95 text-white shadow-glow-gold transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>RETURN TO THE CODE REALM →</span>
          </button>
        </div>
      </div>
    );
  }

  // 7. ACTIVE MISSION CONTROL TERMINAL SCREEN
  const hints = currentStage?.hints || [
    { level: 1, text: 'Review the problem constraints and variable definitions carefully.' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-6 space-y-6 transition-colors duration-300">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
        <button
          type="button"
          onClick={() => setScreen('map')}
          className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Mission Map
        </button>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-bold border border-cyan-500/30">
            LEVEL 01 // MISSION 0{activeStageIndex + 1}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-200 uppercase">
            {currentStage?.title}
          </span>
        </div>

        {/* Battery gauge */}
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-600 dark:text-cyan-300 font-bold">
          <BatteryCharging className="w-4 h-4" />
          <span>POWER CORE: {powerCoreCharge}%</span>
        </div>
      </div>

      {/* Mission Terminal Specs Card */}
      <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center font-black text-xs font-mono">
              M0{activeStageIndex + 1}
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-cyan-600 dark:text-cyan-400 font-bold">
                CONCEPT: {currentStage?.concept || 'FUNDAMENTALS'}
              </span>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {currentStage?.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-purple-600 dark:text-purple-300 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-500" /> +{currentStage?.xpReward || 20} XP
            </span>
            <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-500" /> +{currentStage?.coinReward || 25}
            </span>
          </div>
        </div>

        {/* Story Lore */}
        <p className="text-xs text-slate-600 dark:text-slate-300 font-mono italic">
          "{currentStage?.story}"
        </p>

        {/* Objective */}
        <div className="p-3.5 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-500/20 rounded-2xl text-xs font-mono">
          <span className="text-[10px] uppercase font-bold text-cyan-700 dark:text-cyan-400 block mb-1">
            OBJECTIVE:
          </span>
          <p className="text-slate-800 dark:text-slate-200 font-medium">
            {currentStage?.mission || currentStage?.description}
          </p>
        </div>

        {/* Telemetry Example */}
        {currentStage?.examples?.[0] && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono pt-1">
            <div className="p-2.5 bg-slate-50 dark:bg-[#080C14] rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Sample Input:</span>
              <pre className="text-slate-800 dark:text-slate-200 mt-0.5">{currentStage.examples[0].input || '[No Input Required]'}</pre>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-[#080C14] rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold">Expected Output:</span>
              <pre className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">{currentStage.examples[0].output}</pre>
            </div>
          </div>
        )}

        {/* Progressive Hint Drawer Toggle */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowHints(!showHints)}
            className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{showHints ? 'HIDE PROGRESSIVE HINTS' : `VIEW HINTS (${hints.length} AVAILABLE)`}</span>
            {showHints ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showHints && (
            <div className="mt-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-slate-800 space-y-3 animate-in fade-in">
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
                PROGRESSIVE HINTS (DO NOT REVEAL COMPLETE CODE):
              </span>
              <div className="space-y-2">
                {hints.map((hint, hIdx) => {
                  const isVisible = hIdx <= revealedHintIndex;
                  return (
                    <div key={hIdx} className="p-3 rounded-xl bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 text-xs font-mono">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-cyan-600 dark:text-cyan-400">
                          HINT {hIdx + 1}
                        </span>
                        {!isVisible && (
                          <button
                            type="button"
                            onClick={() => setRevealedHintIndex(hIdx)}
                            className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-bold text-[10px] hover:bg-cyan-500/20 cursor-pointer"
                          >
                            REVEAL HINT
                          </button>
                        )}
                      </div>
                      {isVisible ? (
                        <p className="mt-1 text-slate-700 dark:text-slate-300">{hint.text}</p>
                      ) : (
                        <p className="mt-1 text-slate-400 italic">Click Reveal to view this hint.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Code Terminal IDE */}
      <div className="space-y-4">
        <CodeEditor
          code={code}
          onChange={handleCodeChange}
          language="python"
          onResetCode={handleResetCode}
          supportedLanguages={['python']}
          onSubmit={handleExecuteMission}
          isSubmitting={isSubmitting}
          isRunning={isRunning}
          height="420px"
        />

        {/* Floating Action Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleRunCode}
            disabled={isRunning || isSubmitting || !code.trim()}
            className="px-6 py-3.5 rounded-2xl font-mono font-bold text-xs bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-cyan-500 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
          >
            {isRunning ? <Loader2 className="w-4 h-4 animate-spin text-cyan-500" /> : <Play className="w-4 h-4 text-cyan-500" />}
            <span>RUN TEST (SAMPLE TELEMETRY)</span>
          </button>

          <button
            type="button"
            onClick={handleExecuteMission}
            disabled={isRunning || isSubmitting || !code.trim()}
            className="px-8 py-3.5 rounded-2xl font-mono font-black text-xs bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            <span>EXECUTE MISSION →</span>
          </button>
        </div>

        {/* Standardized Visible Test Cases Panel */}
        <TestCasesPanel
          sampleTestCases={currentStage?.sampleTestCases || quest?.sampleTestCases}
          testCases={currentStage?.testCases || quest?.testCases}
          testResults={executionResult?.testResults || []}
          isRunning={isRunning}
          onRunSampleTests={handleRunCode}
          onRunCustomInput={handleRunCustomInput}
          customInputResult={customInputResult}
          isCustomRunning={isCustomRunning}
        />

        {/* Execution Output Component */}
        <TestResult
          submission={executionResult}
          gamification={lastRewards}
        />
      </div>
    </div>
  );
};
