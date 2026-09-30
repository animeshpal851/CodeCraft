import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Cpu,
  Terminal,
  Sparkles,
  Coins,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

export const TestResult = ({ submission, gamification, onContinue, onRetry }) => {
  const [selectedTab, setSelectedTab] = useState(0);

  if (!submission) {
    return (
      <div className="bg-slate-50 dark:bg-[#0C101C] rounded-3xl border border-slate-200 dark:border-slate-800/80 p-6 flex flex-col items-center justify-center text-center min-h-[140px] transition-all">
        <Terminal className="w-7 h-7 text-slate-400 dark:text-slate-600 mb-2" />
        <p className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          // AWAITING MISSION EXECUTION
        </p>
        <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-0.5">
          Run sample telemetry or execute algorithm logic to evaluate.
        </p>
      </div>
    );
  }

  const { status, passedTests = 0, totalTests = 0, results = [], testResults = [], executionTime, memory } = submission;
  const finalResults = results.length > 0 ? results : testResults;
  const isAccepted = status === 'Accepted' || status === 'ACCEPTED';
  const isWrongAnswer = status === 'WRONG_ANSWER' || status === 'Wrong Answer';
  const currentResult = finalResults[selectedTab] || finalResults[0];

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* 1. Main Mission Result Card */}
      <div
        className={`rounded-3xl border p-5 sm:p-6 transition-all ${
          isAccepted
            ? 'bg-gradient-to-r from-emerald-500/10 via-cyan-500/5 to-emerald-500/10 dark:from-emerald-950/40 dark:via-[#101726] dark:to-emerald-950/30 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
            : 'bg-gradient-to-r from-rose-500/10 via-amber-500/5 to-rose-500/10 dark:from-rose-950/40 dark:via-[#101726] dark:to-rose-950/30 border-rose-500/50 shadow-lg shadow-rose-500/10'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                isAccepted
                  ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'bg-rose-500/20 border border-rose-500/40 text-rose-600 dark:text-rose-400'
              }`}
            >
              {isAccepted ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
            </div>

            <div className="space-y-0.5">
              <span
                className={`text-[10px] font-mono font-black uppercase tracking-widest ${
                  isAccepted ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isAccepted ? 'MISSION COMPLETE' : isWrongAnswer ? 'WRONG ANSWER' : 'MISSION FAILED'}
              </span>

              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                {isAccepted ? 'SIGNAL DECODED ✓' : isWrongAnswer ? 'OUTPUT MISMATCH / WRONG ANSWER' : 'THE SIGNAL IS STILL UNSTABLE'}
              </h3>

              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {passedTests} / {totalTests} Checks Passed · {executionTime || '0.04s'} · {memory || '1200 KB'}
              </p>
            </div>
          </div>

          {/* Gamification Yield Pills */}
          {isAccepted && gamification && (
            <div className="flex items-center gap-2 bg-white/80 dark:bg-black/40 border border-emerald-500/30 px-3.5 py-2 rounded-2xl">
              <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-purple-500" />+{gamification.xpEarned || 25} XP
              </span>
              <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-500" />+{gamification.coinsEarned || 20}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Telemetry Checks Tabs */}
      {results.length > 0 && (
        <div className="bg-white dark:bg-[#101626] rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800/80">
            {results.map((res, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedTab(idx)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition cursor-pointer shrink-0 ${
                  selectedTab === idx
                    ? 'bg-slate-100 dark:bg-[#131B2E] text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                {res.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-500" />
                )}
                <span>Check #{res.testCaseIndex || idx + 1}</span>
              </button>
            ))}
          </div>

          {currentResult && (
            <div className="space-y-3">
              {/* Telemetry Input */}
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                  TELEMETRY INPUT:
                </span>
                <pre className="mt-1 p-3 bg-slate-50 dark:bg-[#070B12] rounded-xl border border-slate-200 dark:border-slate-800/80 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">
                  {currentResult.input || '(empty)'}
                </pre>
              </div>

              {/* Target vs Actual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase font-bold">
                    TARGET OUTPUT:
                  </span>
                  <pre className="mt-1 p-3 bg-slate-50 dark:bg-[#070B12] rounded-xl border border-slate-200 dark:border-slate-800/80 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold overflow-x-auto">
                    {currentResult.expectedOutput || '(empty)'}
                  </pre>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                    YOUR OUTPUT:
                  </span>
                  <pre
                    className={`mt-1 p-3 bg-slate-50 dark:bg-[#070B12] rounded-xl border text-xs font-mono font-bold overflow-x-auto ${
                      currentResult.passed
                        ? 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                        : 'border-rose-500/30 text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {currentResult.actualOutput || '(empty)'}
                  </pre>
                </div>
              </div>

              {/* Stderr Console Log if present */}
              {currentResult.error && (
                <div>
                  <span className="text-[10px] font-mono text-rose-500 uppercase font-bold">
                    EXECUTION ERROR / STDERR:
                  </span>
                  <pre className="mt-1 p-3 bg-rose-50/50 dark:bg-rose-950/30 rounded-xl border border-rose-500/30 text-xs font-mono text-rose-700 dark:text-rose-300 overflow-x-auto whitespace-pre-wrap">
                    {currentResult.error}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
