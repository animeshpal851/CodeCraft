import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  Send,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Cpu,
  Server,
  Zap,
  Copy,
  Check,
  FileCode,
  Sparkles,
} from 'lucide-react';

/**
 * Clean Starter Templates for Learners (Removes I/O syntax fatigue)
 */
export const CLEAN_STARTER_TEMPLATES = {
  c: `const char* checkBattery(int level) {
    // Write logic here
    return "";
}`,
  cpp: `class Solution {
public:
    string checkBattery(int level) {
        // Write logic here
        return "";
    }
};`,
  java: `class Solution {
    public String checkBattery(int level) {
        // Write logic here
        return "";
    }
}`,
  python: `class Solution:
    def checkBattery(self, level: int) -> str:
        # Write logic here
        return ""
`,
};

/**
 * Sanitizes compiler and runtime error paths on the client side
 * Stripping internal server paths (C:\\...\\AppData\\Local\\Temp\\...) and highlighting "Line X: error"
 */
export function sanitizeClientErrorPaths(errorStr) {
  if (!errorStr || typeof errorStr !== 'string') return '';
  return errorStr
    .replace(/(?:[A-Za-z]:\\[^:\n]+\\|(?:\/[^:\n\/]+)+\/)?(?:codecraft_[^:\n/\\\s]+|Solution|Main|solution)\.(?:java|cpp|c|py):(\d+):?/gi, 'Line $1:')
    .replace(/File "(?:[A-Za-z]:\\[^"\n]+\/|(?:\/[^"\n\/]+)+\/)?(?:codecraft_[^"\n/\\\s]+|solution)\.py", line (\d+)/gi, 'Line $1')
    .replace(/(?:[A-Za-z]:\\[^\s:\n]+\\AppData\\Local\\Temp\\[^\s:\n]+)/gi, '[compiler]')
    .replace(/(?:\/tmp\/[^\s:\n]+)/gi, '[compiler]')
    .trim();
}

/**
 * Extracts line number from sanitized error string for visual highlighting
 */
export function extractErrorLine(errorStr) {
  if (!errorStr) return null;
  const match = errorStr.match(/Line\s+(\d+)/i);
  return match ? parseInt(match[1], 10) : null;
}

export const CodingArena = ({
  quest,
  theme = 'dark',
  onRunCode,
  onSubmitSolution,
  isRunning = false,
  isSubmitting = false,
  diagnostics = null,
  testResults = null,
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [copiedSample, setCopiedSample] = useState(false);

  // Sync templates on language change
  const handleLanguageChange = (newLang) => {
    setSelectedLanguage(newLang);
  };

  const handleReset = () => {
    setCode('');
  };

  const handleCopyInput = (inputVal) => {
    navigator.clipboard?.writeText(inputVal);
    setCopiedSample(true);
    setTimeout(() => setCopiedSample(false), 2000);
  };

  const isDark = theme === 'dark';
  const errorLine = diagnostics?.error ? extractErrorLine(diagnostics.error) : null;
  const sanitizedError = diagnostics?.error ? sanitizeClientErrorPaths(diagnostics.error) : null;

  return (
    <div className="flex flex-col rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] shadow-sm overflow-hidden">
      {/* 1. Window Frame Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-[#222634] bg-slate-100/80 dark:bg-[#151722]">
        {/* Terminal Dots & Active Filename */}
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm" />
          <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm" />
          <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm" />
          <span className="ml-2 font-mono text-xs text-slate-500 dark:text-slate-400 font-medium">
            Solution.py
          </span>
        </div>

        {/* Language Selector & Controls */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Python 3</span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-[#222634] text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition cursor-pointer"
            title="Reset to clean starter template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Monaco Code Editor */}
      <div className="h-[360px] w-full bg-[#1e1e1e]">
        <Editor
          height="100%"
          language="python"
          theme={isDark ? 'vs-dark' : 'light'}
          value={code}
          onChange={(val) => setCode(val || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: 'JetBrains Mono, Fira Code, Consolas, monospace',
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
            tabSize: 4,
          }}
        />
      </div>

      {/* 3. Guidance Micro-Copy Helper Badge */}
      <div className="px-4 py-2 bg-slate-50 dark:bg-[#0e1017] border-t border-slate-200 dark:border-[#1e2230] flex items-center justify-between text-[11px] font-mono">
        <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
          <span>⚡ Freeform Mode: You can name your class anything, or just write the Solution class.</span>
        </span>
        <span className="text-slate-400 hidden sm:inline">Automatic I/O Harness Active</span>
      </div>

      {/* 4. Action Bar */}
      <div className="p-3.5 border-t border-slate-200 dark:border-[#222634] bg-slate-100/70 dark:bg-[#151722] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
          <Server className="w-3.5 h-3.5 text-[#10b981]" />
          <span>Judge0 Multi-Language Sandbox Connected</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onRunCode?.(code, selectedLanguage)}
            disabled={isRunning || isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold border border-slate-300 dark:border-[#2b3145] hover:border-[#10b981] bg-white dark:bg-[#12141c] text-slate-800 dark:text-slate-200 hover:text-[#10b981] transition cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {isRunning ? (
              <RotateCcw className="w-3.5 h-3.5 animate-spin text-[#10b981]" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSubmitSolution?.(code, selectedLanguage)}
            disabled={isRunning || isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-mono font-bold bg-[#10b981] hover:bg-emerald-400 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? (
              <RotateCcw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{isSubmitting ? 'Evaluating Suite...' : 'Submit Solution'}</span>
          </button>
        </div>
      </div>

      {/* 5. Error Diagnostics & Output Drawer */}
      <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-[#222634] bg-slate-50/70 dark:bg-[#0c0d0e] space-y-3 font-mono text-xs">
        {diagnostics ? (
          <div className="space-y-3">
            {/* Status Verdict Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-[#1e2230]">
              <div className="flex items-center gap-2">
                {diagnostics.status === 'ACCEPTED' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#10b981]/15 text-[#10b981] font-bold border border-[#10b981]/30">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>VERDICT: ACCEPTED // 200 OK</span>
                  </span>
                ) : diagnostics.status === 'NO_OUTPUT' || diagnostics.verdict === 'NO_OUTPUT' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500 font-bold border border-amber-500/30">
                    <AlertTriangle className="w-4 h-4" />
                    <span>VERDICT: NO_OUTPUT</span>
                  </span>
                ) : diagnostics.status === 'COMPILATION_ERROR' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 font-bold border border-rose-500/30">
                    <XCircle className="w-4 h-4" />
                    <span>VERDICT: COMPILATION_ERROR</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 font-bold border border-rose-500/30">
                    <XCircle className="w-4 h-4" />
                    <span>VERDICT: {diagnostics.status || 'WRONG_ANSWER'}</span>
                  </span>
                )}

                {errorLine && (
                  <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-400 font-bold text-[11px] border border-rose-500/30">
                    Target: Line {errorLine}
                  </span>
                )}

                <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-[#1f2331] text-slate-600 dark:text-slate-300 text-[11px]">
                  {diagnostics.executionTime || '0.024s'}
                </span>
              </div>

              <span className="text-[11px] text-slate-500">
                {diagnostics.passedTests || 0}/{diagnostics.totalTests || 0} Tests Passed
              </span>
            </div>

            {/* Guided Syntax Error Feedback */}
            {diagnostics?.guidedSyntaxHelp ? (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-1">
                <div className="font-bold flex items-center justify-between text-xs text-amber-300">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Guided Syntax Assistance</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold font-mono">
                    Attempt {diagnostics.syntaxAttemptsCount || 1} of {diagnostics.allowedSyntaxAttempts || 1}
                  </span>
                </div>
                <p className="font-mono text-xs text-amber-100 font-semibold">
                  {diagnostics.error || sanitizedError}
                </p>
                <p className="text-[11px] text-amber-300/80">
                  Check line structure or indentation. Fixing syntax within allowed attempts preserves full rewards.
                </p>
              </div>
            ) : sanitizedError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-xs text-rose-300">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Sanitized Error Trace (Internal Server Paths Stripped)</span>
                </div>
                <pre className="whitespace-pre-wrap text-[11px] font-mono leading-relaxed overflow-x-auto">
                  {sanitizedError}
                </pre>
              </div>
            )}

            {/* Empty Output Guidance Message */}
            {(diagnostics.status === 'NO_OUTPUT' || diagnostics.message) && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
                <span>{diagnostics.message || 'Code executed successfully but produced no output. Ensure your function returns a value or prints to stdout.'}</span>
              </div>
            )}

            {/* Test Case Diff Breakdown */}
            {testResults && testResults.length > 0 && (
              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {testResults.map((tc, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border transition ${
                      tc.passed
                        ? 'bg-emerald-500/5 border-emerald-500/20'
                        : 'bg-rose-500/5 border-rose-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold flex items-center gap-1.5">
                        {tc.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981]" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                        )}
                        <span>
                          Test Case #{tc.testCaseIndex || idx + 1} {tc.isHidden ? '(Hidden Edge Case)' : ''}
                        </span>
                      </span>
                      <span className={tc.passed ? 'text-[#10b981] font-bold' : 'text-rose-500 font-bold'}>
                        {tc.status || (tc.passed ? 'ACCEPTED' : 'WRONG_ANSWER')}
                      </span>
                    </div>

                    {!tc.passed && (
                      <div className="mt-2 p-2 rounded-lg bg-slate-900 text-slate-200 text-[11px] space-y-1">
                        {!tc.isHidden && (
                          <div>
                            <span className="text-slate-400">Input: </span>
                            <span className="text-sky-300 font-bold">{tc.input}</span>
                          </div>
                        )}
                        <div>
                          <span className="text-slate-400">Expected: </span>
                          <span className="text-emerald-400 font-bold">{tc.expectedOutput}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Actual: </span>
                          <span className="text-rose-400 font-bold">{tc.actualOutput}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="py-6 text-center text-slate-400 dark:text-slate-500 space-y-1">
            <FileCode className="w-6 h-6 mx-auto opacity-50" />
            <p>Ready to compile. Write your code and click &quot;Run Code&quot; or &quot;Submit Solution&quot;.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodingArena;
