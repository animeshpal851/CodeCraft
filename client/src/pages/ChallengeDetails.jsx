import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { challengesAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CodeEditor } from '../components/CodeEditor';
import { TestResult } from '../components/TestResult';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { LevelUpModal } from '../components/LevelUpModal';
import confetti from 'canvas-confetti';
import {
  Sword,
  Shield,
  Sparkles,
  Coins,
  ChevronLeft,
  ChevronRight,
  FileText,
  Terminal,
  Play,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Info,
  Bug,
} from 'lucide-react';

export const ChallengeDetails = () => {
  const { idOrSlug } = useParams();
  const { user, updateUserStats } = useAuth();

  const [challenge, setChallenge] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [activeTab, setActiveTab] = useState('description');
  const [customInput, setCustomInput] = useState('');
  const [useCustomInput, setUseCustomInput] = useState(false);

  // Execution states
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [gamificationResult, setGamificationResult] = useState(null);
  const [levelUpData, setLevelUpData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallenge();
  }, [idOrSlug]);

  const fetchChallenge = async () => {
    setLoading(true);
    setExecutionResult(null);
    setGamificationResult(null);
    try {
      const res = await challengesAPI.getOne(idOrSlug);
      if (res.data.success) {
        const chal = res.data.challenge;
        setChallenge(chal);

        const defaultLang = chal.supportedLanguages?.[0] || 'python';
        setSelectedLanguage(defaultLang);
        setCode(chal.starterCode?.[defaultLang] || '');
      }
    } catch (err) {
      console.error('[Challenge Details] Error fetching challenge:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    if (challenge?.starterCode?.[lang]) {
      setCode(challenge.starterCode[lang]);
    }
  };

  const handleRunCode = async () => {
    if (!challenge || !code.trim() || isRunning) return;
    setIsRunning(true);
    setExecutionResult(null);

    try {
      const res = await submissionsAPI.run({
        challengeId: challenge._id,
        language: selectedLanguage,
        sourceCode: code,
        customInput: useCustomInput ? customInput : null,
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

  const handleSubmitCode = async () => {
    if (!challenge || !code.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setExecutionResult(null);
    setGamificationResult(null);

    try {
      const res = await submissionsAPI.submit({
        challengeId: challenge._id,
        language: selectedLanguage,
        sourceCode: code,
      });

      if (res.data.success) {
        const { submission, gamification } = res.data;
        setExecutionResult(submission);
        setGamificationResult(gamification);

        if (submission.status === 'Accepted') {
          updateUserStats(gamification);

          if (gamification.levelUpData?.didLevelUp) {
            setLevelUpData(gamification.levelUpData);
          }

          try {
            confetti({
              particleCount: 120,
              spread: 80,
              origin: { y: 0.6 },
              colors: ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981'],
            });
          } catch (e) {}
        }
      }
    } catch (err) {
      console.error('[Submit Code Error]:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Challenge Not Found</h2>
        <Link to="/challenges" className="text-xs font-mono text-cyan-400 hover:underline">
          Return to Challenge Grid
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      {/* Level Up Celebration Modal */}
      {levelUpData && (
        <LevelUpModal
          levelUpData={levelUpData}
          onClose={() => setLevelUpData(null)}
        />
      )}

      {/* Top Breadcrumb & Metadata */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <Link
          to="/challenges"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Quests
        </Link>

        <div className="flex items-center gap-3">
          <DifficultyBadge difficulty={challenge.difficulty} isBoss={challenge.isBoss} />
          {challenge.isDebugging && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-950/60 border border-amber-500/40 text-amber-300 flex items-center gap-1">
              <Bug className="w-3 h-3" /> Bug Hunt
            </span>
          )}
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-purple-300 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> +{challenge.xpReward} XP
            </span>
            <span className="text-amber-300 font-bold flex items-center gap-1">
              <Coins className="w-3.5 h-3.5" /> +{challenge.coinReward} Coins
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 Cols): Story, Mission, Specs */}
        <div className="lg:col-span-5 bg-[#121826] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[750px]">
          {/* Tabs */}
          <div className="flex items-center border-b border-slate-800 bg-[#0E1524] px-4 pt-3 gap-2">
            <button
              onClick={() => setActiveTab('description')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-xl transition ${
                activeTab === 'description'
                  ? 'bg-[#121826] text-cyan-300 border-t-2 border-cyan-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Quest Lore & Specs</span>
            </button>
            <button
              onClick={() => setActiveTab('examples')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-xl transition ${
                activeTab === 'examples'
                  ? 'bg-[#121826] text-cyan-300 border-t-2 border-cyan-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Examples & I/O</span>
            </button>
          </div>

          {/* Tab Contents */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
            {activeTab === 'description' ? (
              <>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">
                    {challenge.problemId || 'CC-QUEST'} • {challenge.category}
                  </span>
                  <h1 className="text-xl font-black text-white">{challenge.title}</h1>
                </div>

                {/* Story Lore */}
                {challenge.story && (
                  <div className="bg-[#090D14] border border-slate-800/80 rounded-2xl p-4 text-slate-300 italic leading-relaxed">
                    "{challenge.story}"
                  </div>
                )}

                {/* Mission Objective */}
                {challenge.mission && (
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-cyan-300 uppercase tracking-wider text-[11px] font-mono">
                      Mission Objective
                    </h3>
                    <p className="text-slate-200 leading-relaxed bg-blue-950/20 border border-blue-500/20 p-3.5 rounded-xl">
                      {challenge.mission}
                    </p>
                  </div>
                )}

                {/* Description */}
                <div className="space-y-2">
                  <h3 className="font-bold text-slate-300 uppercase tracking-wider text-[11px] font-mono">
                    Problem Specification
                  </h3>
                  <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                    {challenge.description}
                  </p>
                </div>

                {/* Topics */}
                {challenge.topics && challenge.topics.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                      Algorithm Topics:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {challenge.topics.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-mono"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Input & Output Format */}
                {challenge.inputFormat && (
                  <div className="space-y-1.5">
                    <h4 className="font-mono text-[11px] font-bold text-slate-400 uppercase">
                      Input Format
                    </h4>
                    <p className="text-slate-300 bg-[#090D14] p-3 rounded-xl border border-slate-800 font-mono">
                      {challenge.inputFormat}
                    </p>
                  </div>
                )}

                {challenge.outputFormat && (
                  <div className="space-y-1.5">
                    <h4 className="font-mono text-[11px] font-bold text-slate-400 uppercase">
                      Output Format
                    </h4>
                    <p className="text-slate-300 bg-[#090D14] p-3 rounded-xl border border-slate-800 font-mono">
                      {challenge.outputFormat}
                    </p>
                  </div>
                )}

                {/* Constraints */}
                {challenge.constraints && (
                  <div className="space-y-1.5">
                    <h4 className="font-mono text-[11px] font-bold text-slate-400 uppercase">
                      Constraints
                    </h4>
                    <pre className="text-slate-300 bg-[#090D14] p-3 rounded-xl border border-slate-800 font-mono whitespace-pre-wrap">
                      {challenge.constraints}
                    </pre>
                  </div>
                )}

                {/* Examples */}
                {(challenge.examples || []).map((ex, idx) => (
                  <div key={idx} className="space-y-2 bg-[#090D14] p-4 rounded-2xl border border-slate-800 font-mono">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase">
                      Example {idx + 1}
                    </span>
                    <div className="space-y-1">
                      <span className="text-slate-500 text-[10px]">INPUT:</span>
                      <pre className="text-slate-200">{ex.input}</pre>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-500 text-[10px]">OUTPUT:</span>
                      <pre className="text-emerald-400">{ex.output}</pre>
                    </div>
                    {ex.explanation && (
                      <div className="space-y-1 pt-1 border-t border-slate-800 text-[11px] text-slate-400">
                        <span>Explanation: {ex.explanation}</span>
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Right Column (7 Cols): Monaco Editor & Test Runner */}
        <div className="lg:col-span-7 space-y-4">
          <CodeEditor
            code={code}
            onChange={setCode}
            language={selectedLanguage}
            onLanguageChange={handleLanguageChange}
            supportedLanguages={challenge.supportedLanguages}
            onSubmit={handleSubmitCode}
            isSubmitting={isSubmitting}
            height="460px"
          />

          {/* Action Row: Custom Input Toggle + Run Code + Submit Code */}
          <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-mono text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useCustomInput}
                  onChange={(e) => setUseCustomInput(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                />
                <span>Custom Test Input</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRunCode}
                disabled={isRunning || isSubmitting || !code.trim()}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Run Code</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitCode}
                disabled={isRunning || isSubmitting || !code.trim()}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>Submit Solution</span>
              </button>
            </div>
          </div>

          {/* Custom Input Textarea if checked */}
          {useCustomInput && (
            <div className="space-y-1 animate-in fade-in">
              <span className="text-[10px] font-mono text-slate-400 uppercase">
                Custom Standard Input (stdin):
              </span>
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Enter input here..."
                rows={3}
                className="w-full bg-[#090D14] border border-slate-800 rounded-xl p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>
          )}

          {/* Test Results Output */}
          <TestResult
            submission={executionResult}
            gamification={gamificationResult}
          />
        </div>
      </div>
    </div>
  );
};
