import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dailyChallengeAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CodeEditor } from '../components/CodeEditor';
import { TestResult } from '../components/TestResult';
import { TestCasesPanel } from '../components/TestCasesPanel';
import { LevelUpModal } from '../components/LevelUpModal';
import confetti from 'canvas-confetti';
import {
  Clock,
  Swords,
  Sparkles,
  Coins,
  Play,
  Loader2,
  AlertTriangle,
  Zap,
  Target,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';

export const DailyBattle = () => {
  const { user, updateUserStats } = useAuth();

  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Timer State
  const [remainingSeconds, setRemainingSeconds] = useState(30 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [gamificationResult, setGamificationResult] = useState(null);
  const [levelUpData, setLevelUpData] = useState(null);
  const [customInputResult, setCustomInputResult] = useState(null);
  const [isCustomRunning, setIsCustomRunning] = useState(false);

  useEffect(() => {
    fetchDailyChallenge();
  }, [user?.preferredLanguage]);

  const fetchDailyChallenge = async () => {
    setLoading(true);
    try {
      const res = await dailyChallengeAPI.getToday();
      if (res.data.success) {
        setDailyData(res.data);

        const daily = res.data.dailyChallenge;
        const chal = daily.challengeId;

        const lang = (daily.language || user?.preferredLanguage || 'python').toLowerCase();
        const normLang = lang === 'c#' ? 'c' : lang;
        setSelectedLanguage(normLang);
        setCode(chal.starterCode?.[normLang] || chal.starterCode?.python || '');

        if (res.data.timer) {
          setRemainingSeconds(res.data.timer.remainingSeconds);
          if (res.data.timer.hasStarted && !res.data.timer.hasCompleted) {
            setTimerActive(true);
          }
          if (res.data.timer.isExpired) {
            setIsExpired(true);
          }
        }
      }
    } catch (err) {
      console.error('[Daily Challenge] Error fetching:', err);
    } finally {
      setLoading(false);
    }
  };

  // Countdown timer effect
  useEffect(() => {
    let interval = null;
    if (timerActive && remainingSeconds > 0) {
      interval = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            setTimerActive(false);
            setIsExpired(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, remainingSeconds]);

  const handleStartChallenge = async () => {
    if (!dailyData?.dailyChallenge) return;
    try {
      const res = await dailyChallengeAPI.start(dailyData.dailyChallenge._id);
      if (res.data.success) {
        setRemainingSeconds(res.data.durationMinutes * 60);
        setTimerActive(true);
      }
    } catch (err) {
      console.error('[Start Challenge Error]:', err);
    }
  };

  const handleLanguageChange = (rawLang) => {
    const lang = rawLang.toLowerCase() === 'c#' ? 'c' : rawLang.toLowerCase();
    setSelectedLanguage(lang);
    if (dailyData?.dailyChallenge?.challengeId?.starterCode?.[lang]) {
      setCode(dailyData.dailyChallenge.challengeId.starterCode[lang]);
    }
  };

  const handleRunCode = async () => {
    const chal = dailyData?.dailyChallenge?.challengeId;
    if (!chal || !code.trim() || isRunning) return;
    setIsRunning(true);
    setExecutionResult(null);
    try {
      const res = await submissionsAPI.run({
        challengeId: chal._id,
        language: selectedLanguage,
        sourceCode: code,
        isRunOnly: true,
      });
      if (res.data?.success) {
        setExecutionResult(res.data.result || res.data);
      }
    } catch (err) {
      console.error(err);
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
    const chal = dailyData?.dailyChallenge?.challengeId;
    if (!chal || !code.trim() || isCustomRunning) return;
    setIsCustomRunning(true);
    setCustomInputResult(null);
    try {
      const res = await submissionsAPI.run({
        challengeId: chal._id,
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

  const handleSubmitChallenge = async () => {
    const daily = dailyData?.dailyChallenge;
    if (!daily || !code.trim() || isSubmitting || isExpired) return;
    setIsSubmitting(true);
    setExecutionResult(null);

    try {
      const res = await dailyChallengeAPI.submit({
        dailyChallengeId: daily._id,
        language: selectedLanguage,
        sourceCode: code,
      });

      if (res.data.success) {
        const { submission, rewards } = res.data;
        setExecutionResult(submission);
        setGamificationResult(rewards);

        if (rewards.isAccepted) {
          setTimerActive(false);
          updateUserStats(rewards);

          if (rewards.levelUpData?.didLevelUp) {
            setLevelUpData(rewards.levelUpData);
          }

          try {
            confetti({
              particleCount: 120,
              spread: 90,
              origin: { y: 0.5 },
              colors: ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981'],
            });
          } catch (e) {}
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit code');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  const daily = dailyData?.dailyChallenge;
  const chal = daily?.challengeId;
  const skillProfile = dailyData?.skillProfile || {};
  const improvementPct = skillProfile?.improvementPercentage || 0;

  if (!daily || !chal) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <Target className="w-12 h-12 text-cyan-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Generating Personalized Challenge...</h2>
      </div>
    );
  }

  const hasStarted = timerActive || daily.status === 'started' || daily.status === 'completed';

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-8 transition-colors duration-300">
      {/* Level Up Modal */}
      {levelUpData && (
        <LevelUpModal
          levelUpData={levelUpData}
          onClose={() => setLevelUpData(null)}
        />
      )}

      {/* Adaptive Event Poster Banner */}
      <div className="relative rounded-3xl border-2 border-cyan-500/50 bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-purple-500/10 dark:from-cyan-950/40 dark:via-[#111728] dark:to-purple-950/30 p-8 sm:p-10 shadow-sm dark:shadow-2xl overflow-hidden bg-grid-pattern">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300 bg-cyan-500/20 px-3 py-1 rounded-full border border-cyan-500/40">
                DAILY CODE CHALLENGE · {daily.language || 'PYTHON'}
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Improvement: {improvementPct >= 0 ? `+${improvementPct}%` : `${improvementPct}%`}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white">
              {chal.title || 'THE BROKEN SENSOR'}
            </h1>

            <p className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300">
              Targeted skill reinforcement based on your recent algorithm runs.
            </p>

            <div className="flex items-center gap-4 text-xs font-mono pt-1">
              <span className="text-cyan-700 dark:text-cyan-300 font-bold flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-cyan-500" /> Focus: <strong className="capitalize">{daily.concept || 'Fundamentals'}</strong>
              </span>
              <span className="text-purple-700 dark:text-purple-300 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-purple-500" /> +{daily.xpReward + (daily.bonusXpReward || 0)} XP
              </span>
              <span className="text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-500" /> +{daily.coinReward} Coins
              </span>
            </div>
          </div>

          {/* Live Urgency Countdown Timer */}
          <div className="bg-white dark:bg-[#080C14] border-2 border-cyan-500/40 p-6 rounded-3xl text-center shadow-lg shadow-cyan-500/10 shrink-0">
            <div className="flex items-center justify-center gap-2 text-cyan-500 mb-1">
              <Clock className={`w-5 h-5 ${remainingSeconds < 300 ? 'animate-bounce text-rose-500' : ''}`} />
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                EVENT TIMER
              </span>
            </div>

            <div className={`text-3xl sm:text-4xl font-black font-mono tracking-wider ${
              remainingSeconds < 300 ? 'text-rose-600 dark:text-rose-400' : 'text-cyan-600 dark:text-cyan-400'
            }`}>
              {formatTimer(remainingSeconds)}
            </div>
          </div>
        </div>
      </div>

      {/* Pre-Challenge CTA if Not Started */}
      {!hasStarted && (
        <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-sm dark:shadow-2xl max-w-xl mx-auto">
          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Start Your 30-Minute Run</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono leading-relaxed">
              Once initiated, your session timer activates. Submit your algorithm solution before the timer expires to claim your daily reward!
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartChallenge}
            className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Swords className="w-4 h-4" />
            <span>START CHALLENGE →</span>
          </button>
        </div>
      )}

      {/* Expired Notice */}
      {isExpired && daily.status !== 'completed' && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/50 flex items-center gap-3 text-xs text-rose-700 dark:text-rose-300 font-mono">
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>TIME EXPIRED — The daily challenge countdown has ended.</span>
        </div>
      )}

      {/* Daily Challenge Workspace */}
      {hasStarted && (
        <div className="space-y-6">
          {/* Briefing Spec Card */}
          <div className="bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
            <span className="text-[10px] font-mono uppercase font-bold text-cyan-600 dark:text-cyan-400">
              MISSION BRIEFING // {chal.title}
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-mono italic">
              "{chal.story || 'A rogue telemetry transmission must be processed to stabilize the radar array.'}"
            </p>
            <div className="p-3.5 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-500/20 rounded-2xl text-xs font-mono text-slate-900 dark:text-white font-semibold">
              {chal.mission || chal.description}
            </div>
          </div>

          {/* Monaco Editor Terminal */}
          <div className="space-y-4">
            <CodeEditor
              code={code}
              onChange={setCode}
              language={selectedLanguage}
              onLanguageChange={handleLanguageChange}
              supportedLanguages={['python']}
              onSubmit={handleSubmitChallenge}
              isSubmitting={isSubmitting}
              isRunning={isRunning}
              height="440px"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleRunCode}
                disabled={isRunning || isSubmitting || !code.trim()}
                className="px-6 py-3.5 rounded-2xl font-mono font-bold text-xs bg-white dark:bg-[#111728] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-cyan-500 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
              >
                {isRunning ? <Loader2 className="w-4 h-4 animate-spin text-cyan-500" /> : <Play className="w-4 h-4 text-cyan-500" />}
                <span>RUN SAMPLE TEST</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitChallenge}
                disabled={isRunning || isSubmitting || isExpired || !code.trim()}
                className="px-8 py-3.5 rounded-2xl font-mono font-black text-xs bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-glow-cyan transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                <span>EXECUTE DAILY MISSION →</span>
              </button>
            </div>

            <TestCasesPanel
              sampleTestCases={chal.sampleTestCases}
              testCases={chal.testCases}
              testResults={executionResult?.testResults || []}
              isRunning={isRunning}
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
              <div className="p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 block font-mono">
                    DAILY CHALLENGE COMPLETED
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Keep your momentum going! Practice the next challenge or dive into DSA problems.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to="/challenges"
                    className="px-5 py-2.5 rounded-xl font-mono font-bold text-xs bg-cyan-600 hover:bg-cyan-500 text-white transition flex items-center gap-2 shadow-sm"
                  >
                    <span>Practice Next Challenge</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
