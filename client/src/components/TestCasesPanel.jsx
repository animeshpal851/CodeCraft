import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Copy,
  Check,
  Terminal,
  HelpCircle,
  Clock,
  Cpu,
  Sparkles,
  AlertTriangle,
  Layers,
  Code2,
} from 'lucide-react';

/**
 * Reusable, Consistent Test Cases Display & Interactive Runner Panel
 * Supports visible sample test cases, custom input, and real-time pass/fail diffing.
 */
export const TestCasesPanel = ({
  testCases = [],
  sampleTestCases = [],
  testResults = [],
  isRunning = false,
  onRunSampleTests = null,
  onRunCustomInput = null,
  customInputResult = null,
  isCustomRunning = false,
  showCustomInputTab = true,
  className = '',
}) => {
  // Consolidate visible sample test cases
  const visibleCases = (sampleTestCases && sampleTestCases.length > 0)
    ? sampleTestCases
    : (testCases || []).filter((tc) => !tc.isHidden).map((tc, idx) => ({
        index: tc.index || idx + 1,
        input: tc.input !== undefined ? tc.input : '',
        expectedOutput: tc.expectedOutput !== undefined ? tc.expectedOutput : (tc.output !== undefined ? tc.output : ''),
        explanation: tc.explanation || '',
      }));

  const [activeTab, setActiveTab] = useState(0); // 0, 1, 2... or 'custom'
  const [customInputText, setCustomInputText] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopy = (text, idx) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const handleExecuteCustom = () => {
    if (onRunCustomInput && !isCustomRunning) {
      onRunCustomInput(customInputText);
    }
  };

  // Find execution result corresponding to current test case index
  const getCaseResult = (caseIndex) => {
    if (!testResults || testResults.length === 0) return null;
    return testResults.find((r) => (r.testCaseIndex === caseIndex + 1) || (r.testCase === caseIndex + 1)) || testResults[caseIndex] || null;
  };

  return (
    <div className={`flex flex-col bg-white dark:bg-[#12141c] rounded-2xl border border-neutral-200 dark:border-[#222634] shadow-sm overflow-hidden transition-all ${className}`}>
      {/* 1. Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-neutral-50 dark:bg-[#161822] border-b border-neutral-200 dark:border-[#222634]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-neutral-900 dark:text-neutral-100">
                Test Cases
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold bg-neutral-200/60 dark:bg-[#1f2330] text-neutral-600 dark:text-neutral-400">
                {visibleCases.length} Visible {visibleCases.length === 1 ? 'Sample' : 'Samples'}
              </span>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 hidden sm:block">
              Verify your program's behavior with verified sample inputs before submission
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {onRunSampleTests && (
            <button
              type="button"
              onClick={onRunSampleTests}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-90 disabled:opacity-50 text-xs font-mono font-bold transition shadow-sm cursor-pointer"
              title="Run code against visible sample test cases without submitting"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>{isRunning ? 'Running Samples...' : 'Run Visible Tests'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Tabs Selector (Case 1, Case 2, ... + Custom Input) */}
      <div className="flex items-center gap-1.5 px-4 pt-3 pb-2 border-b border-neutral-100 dark:border-[#1a1d28] overflow-x-auto bg-neutral-50/50 dark:bg-[#141620]/50">
        {visibleCases.map((tc, idx) => {
          const res = getCaseResult(idx);
          const isPassed = res?.passed;
          const isFailed = res && !res.passed;
          const isActive = activeTab === idx;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveTab(idx)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-white dark:bg-[#1a1d28] border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              {isPassed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
              {isFailed && <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
              {!res && <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600" />}
              <span>Case {idx + 1}</span>
            </button>
          );
        })}

        {showCustomInputTab && (
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition cursor-pointer shrink-0 ${
              activeTab === 'custom'
                ? 'bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-400 font-bold shadow-sm'
                : 'text-neutral-500 hover:text-purple-600 dark:hover:text-purple-400'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Custom Input</span>
          </button>
        )}
      </div>

      {/* 3. Tab Body: Sample Test Case or Custom Input */}
      <div className="p-4 sm:p-5">
        {activeTab === 'custom' ? (
          /* ============================================================= */
          /* CUSTOM INPUT TAB                                              */
          /* ============================================================= */
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300 flex items-center gap-1.5">
                  <span>Custom Standard Input (stdin):</span>
                </label>
                <span className="text-[11px] font-mono text-neutral-400">
                  Type any custom inputs to test edge cases
                </span>
              </div>
              <textarea
                rows={3}
                value={customInputText}
                onChange={(e) => setCustomInputText(e.target.value)}
                placeholder="Enter input parameters here (e.g., 5 10 or [1, 2, 3])..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0e1017] border border-neutral-200 dark:border-[#222634] font-mono text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-purple-500 transition resize-y"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleExecuteCustom}
                disabled={isCustomRunning || !onRunCustomInput}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-mono text-xs font-bold transition shadow-sm cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isCustomRunning ? 'Executing Custom Input...' : 'Run With Custom Input'}</span>
              </button>

              {customInputResult && (
                <span className="text-[11px] font-mono text-neutral-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{customInputResult.executionTime || '0.02s'}</span>
                </span>
              )}
            </div>

            {/* Custom Input Output Display */}
            {customInputResult && (
              <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#0e1017] border border-neutral-200 dark:border-[#222634] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-neutral-500 dark:text-neutral-400 uppercase">
                    Actual Console Output:
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                      customInputResult.status === 'RUNTIME_ERROR' || customInputResult.status === 'COMPILATION_ERROR'
                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {customInputResult.status || 'EXECUTED'}
                  </span>
                </div>

                <pre className="p-3 rounded-lg bg-white dark:bg-[#161822] border border-neutral-200 dark:border-neutral-800 text-xs font-mono text-neutral-900 dark:text-neutral-100 whitespace-pre-wrap overflow-x-auto leading-relaxed">
                  {customInputResult.actualOutput || customInputResult.error || '(No output produced)'}
                </pre>
              </div>
            )}
          </div>
        ) : (
          /* ============================================================= */
          /* SAMPLE TEST CASE TAB                                          */
          /* ============================================================= */
          (() => {
            const currentCase = visibleCases[activeTab] || visibleCases[0];
            if (!currentCase) {
              return (
                <div className="py-6 text-center text-xs font-mono text-neutral-400">
                  No sample test cases specified for this problem.
                </div>
              );
            }

            const caseResult = getCaseResult(activeTab);
            const isExecuted = Boolean(caseResult);
            const isPassed = caseResult?.passed;
            const isMismatch = isExecuted && !isPassed && caseResult.status === 'WRONG_ANSWER';

            return (
              <div className="space-y-4">
                {/* Case Title & Result Pill */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wide">
                      Test Case {activeTab + 1}
                    </span>
                    {isExecuted && (
                      <span
                        className={`flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full font-bold ${
                          isPassed
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {isPassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{isPassed ? 'PASSED' : (caseResult.status || 'FAILED')}</span>
                      </span>
                    )}
                  </div>

                  {isExecuted && caseResult.executionTime && (
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-400">
                      <Clock className="w-3 h-3 text-neutral-400" />
                      <span>{caseResult.executionTime}</span>
                    </div>
                  )}
                </div>

                {/* Input / Expected Output Side-by-Side (or stacked on mobile) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 1. Input */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-neutral-500 uppercase tracking-wider">
                        Input
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(currentCase.input, `in-${activeTab}`)}
                        className="text-[10px] font-mono text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 inline-flex items-center gap-1 transition"
                        title="Copy input to clipboard"
                      >
                        {copiedIndex === `in-${activeTab}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedIndex === `in-${activeTab}` ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-neutral-50 dark:bg-[#0e1017] border border-neutral-200 dark:border-[#222634] font-mono text-xs text-neutral-900 dark:text-neutral-100 whitespace-pre-wrap overflow-x-auto min-h-[52px]">
                      {currentCase.input !== '' && currentCase.input !== undefined ? currentCase.input : '(Empty Input / No args)'}
                    </pre>
                  </div>

                  {/* 2. Expected Output */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-neutral-500 uppercase tracking-wider">
                        Expected Output
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(currentCase.expectedOutput, `out-${activeTab}`)}
                        className="text-[10px] font-mono text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 inline-flex items-center gap-1 transition"
                        title="Copy expected output to clipboard"
                      >
                        {copiedIndex === `out-${activeTab}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedIndex === `out-${activeTab}` ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-neutral-50 dark:bg-[#0e1017] border border-neutral-200 dark:border-[#222634] font-mono text-xs text-emerald-600 dark:text-emerald-400 font-bold whitespace-pre-wrap overflow-x-auto min-h-[52px]">
                      {currentCase.expectedOutput !== '' && currentCase.expectedOutput !== undefined ? currentCase.expectedOutput : '(Empty Output)'}
                    </pre>
                  </div>
                </div>

                {/* 3. Explanation Card (if present) */}
                {currentCase.explanation && (
                  <div className="p-3 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div className="leading-relaxed">
                      <span className="font-bold text-amber-700 dark:text-amber-400 font-mono text-[11px] block mb-0.5">
                        Explanation
                      </span>
                      <p className="font-sans text-xs">{currentCase.explanation}</p>
                    </div>
                  </div>
                )}

                {/* 4. Actual Output & Diagnostic Diff (when code was executed) */}
                {isExecuted && (
                  <div
                    className={`p-4 rounded-xl border space-y-2.5 transition-all ${
                      isPassed
                        ? 'bg-emerald-500/5 border-emerald-500/30'
                        : 'bg-rose-500/5 border-rose-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                        {isPassed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                        <span>Actual Output from Your Program:</span>
                      </span>

                      {isMismatch && (
                        <span className="text-[10px] font-mono font-bold text-rose-500 px-2 py-0.5 rounded bg-rose-500/10">
                          Output Mismatch
                        </span>
                      )}
                    </div>

                    <pre className="p-3 rounded-lg bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-neutral-800 text-xs font-mono text-neutral-900 dark:text-neutral-100 whitespace-pre-wrap overflow-x-auto leading-relaxed">
                      {caseResult.actualOutput || caseResult.rawActual || caseResult.error || '(No output produced)'}
                    </pre>

                    {caseResult.error && (
                      <div className="p-2.5 rounded-lg bg-neutral-900 border border-rose-500/40 text-rose-300 font-mono text-[11px] whitespace-pre-wrap">
                        {caseResult.error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()
        )}
      </div>
    </div>
  );
};
