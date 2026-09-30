import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useTheme } from '../context/ThemeContext';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Loader2,
} from 'lucide-react';

const LANGUAGE_LABELS = {
  python: { label: 'Python 3', monaco: 'python' },
  c: { label: 'C (GCC)', monaco: 'c' },
  csharp: { label: 'C# (Mono/.NET)', monaco: 'csharp' },
  java: { label: 'Java (OpenJDK)', monaco: 'java' },
};

export const CodeEditor = ({
  code,
  onChange,
  language = 'python',
  onLanguageChange,
  supportedLanguages = ['python', 'c', 'csharp', 'java'],
  onResetCode,
  onSubmit,
  isSubmitting = false,
  isRunning = false,
  height = '480px',
}) => {
  const { isDark } = useTheme();
  const [fontSize, setFontSize] = useState(14);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const normLang = language === 'c#' ? 'csharp' : language.toLowerCase();
  const monacoLang = LANGUAGE_LABELS[normLang]?.monaco || 'python';

  const handleZoomIn = () => setFontSize((prev) => Math.min(22, prev + 1));
  const handleZoomOut = () => setFontSize((prev) => Math.max(11, prev - 1));

  // Keyboard shortcut Ctrl+Enter / Cmd+Enter to execute
  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (onSubmit && !isSubmitting && !isRunning && code.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className={`flex flex-col bg-white dark:bg-[#101626] rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm dark:shadow-2xl transition-all duration-300 ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
      }`}
    >
      {/* 1. Sleek Terminal Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-50 dark:bg-[#0A0E1A] border-b border-slate-200 dark:border-slate-800/80 flex-wrap gap-3">
        {/* Left: Code Terminal Badge & Language */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse shrink-0" />
            <span className="text-xs font-mono font-black tracking-wider uppercase text-slate-800 dark:text-slate-200">
              CODE TERMINAL
            </span>
          </div>

          <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 hidden sm:block" />

          {/* Language Selector Pill */}
          <select
            value={normLang}
            onChange={(e) => onLanguageChange && onLanguageChange(e.target.value)}
            disabled={isSubmitting || isRunning}
            className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 rounded-xl px-3 py-1 focus:outline-none focus:border-cyan-500 transition shadow-sm cursor-pointer"
          >
            {supportedLanguages
              .filter((l) => LANGUAGE_LABELS[l === 'c#' ? 'csharp' : l.toLowerCase()])
              .map((lang) => {
                const key = lang === 'c#' ? 'csharp' : lang.toLowerCase();
                return (
                  <option key={key} value={key}>
                    {LANGUAGE_LABELS[key]?.label || key.toUpperCase()}
                  </option>
                );
              })}
          </select>
        </div>

        {/* Right: Status Indicator & Controls */}
        <div className="flex items-center gap-3">
          {/* Live Engine Status Indicator */}
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-mono font-bold">
            {isSubmitting || isRunning ? (
              <span className="text-cyan-600 dark:text-cyan-400 flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> EXECUTING ALGORITHM...
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                ● READY FOR RUN
              </span>
            )}
          </div>

          {/* Keyboard shortcut hint */}
          <span className="hidden lg:inline-flex items-center gap-1 text-[10px] font-mono text-slate-400 dark:text-slate-500 bg-slate-200/50 dark:bg-slate-800/60 px-2 py-0.5 rounded-md">
            Ctrl + Enter → EXECUTE
          </span>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-white dark:bg-[#131B2E] rounded-xl p-0.5 border border-slate-200 dark:border-slate-700 shadow-sm">
            <button
              type="button"
              onClick={handleZoomOut}
              title="Decrease Font Size"
              className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-slate-700 dark:text-slate-300 px-1">{fontSize}px</span>
            <button
              type="button"
              onClick={handleZoomIn}
              title="Increase Font Size"
              className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Reset Code button */}
          {onResetCode && (
            <button
              type="button"
              onClick={onResetCode}
              disabled={isSubmitting || isRunning}
              title="Reset Starter Template"
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-mono font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 transition shadow-sm cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">RESET</span>
            </button>
          )}

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="p-1.5 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 transition shadow-sm cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. Monaco Editor Canvas */}
      <div className="flex-1 min-h-[360px]">
        <Editor
          height={isFullscreen ? 'calc(100vh - 110px)' : height}
          language={monacoLang}
          value={code}
          theme={isDark ? 'vs-dark' : 'light'}
          onChange={(val) => onChange && onChange(val || '')}
          options={{
            fontSize,
            fontFamily: "'Fira Code', 'JetBrains Mono', Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            lineNumbers: 'on',
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'on',
            bracketPairColorization: { enabled: true },
            padding: { top: 14, bottom: 14 },
            cursorBlinking: 'smooth',
            smoothScrolling: true,
          }}
        />
      </div>

      {/* 3. Sleek Editor Status Footer */}
      <div className="flex items-center justify-between px-5 py-2 bg-slate-50 dark:bg-[#0A0E1A] border-t border-slate-200 dark:border-slate-800/80 text-[11px] font-mono text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span>SANDBOX: <strong className="text-emerald-600 dark:text-emerald-400">ONLINE</strong></span>
          <span className="hidden sm:inline">UTF-8</span>
        </div>

        <div className="flex items-center gap-2">
          <span>{LANGUAGE_LABELS[normLang]?.label || normLang.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
};
