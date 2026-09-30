import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/Logo';
import {
  ArrowRight,
  ChevronDown,
  Code2,
  GitFork,
  Binary,
  Cpu,
  Layers,
  CheckCircle2,
  Terminal,
  Lightbulb,
  Award,
  Globe,
  Brain,
  ShieldCheck,
  Zap,
  Menu,
  X,
  Play,
  Sparkles,
  BookOpen,
} from 'lucide-react';

const PREVIEW_CODE = {
  python: `def solve(battery_level: int) -> str:
    # Autonomous threshold evaluation
    if battery_level < 20:
        return "Ultra Low Power"
    elif battery_level <= 80:
        return "Normal"
    return "Full Juice"

# Run against public test cases
print(solve(14))  # Output: Ultra Low Power`,
  java: `class Solution {
    public String checkBattery(int level) {
        if (level < 20) return "Ultra Low Power";
        if (level <= 80) return "Normal";
        return "Full Juice";
    }
}`,
  cpp: `string checkBattery(int level) {
    if (level < 20) return "Ultra Low Power";
    if (level <= 80) return "Normal";
    return "Full Juice";
}`,
  c: `const char* check_battery(int level) {
    if (level < 20) return "Ultra Low Power";
    if (level <= 80) return "Normal";
    return "Full Juice";
}`,
};

export const WelcomeLanding = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPreviewLang, setSelectedPreviewLang] = useState('python');

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0c0d0e] text-neutral-900 dark:text-neutral-100 font-sans selection:bg-emerald-500 selection:text-white transition-colors duration-200">
      {/* ========================================================================= */}
      {/* 1. STICKY TOP NAVIGATION BAR */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#0c0d0e]/90 backdrop-blur-md border-b border-neutral-200 dark:border-[#222634] px-4 lg:px-8 py-3 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="shrink-0 flex items-center gap-2.5">
            <Logo size="default" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-neutral-600 dark:text-neutral-400">
            <button
              onClick={() => scrollToSection('home')}
              className="hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
            >
              What is CodeCraft
            </button>
            <button
              onClick={() => scrollToSection('learning-path')}
              className="hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
            >
              Learning Journey
            </button>
            <button
              onClick={() => scrollToSection('languages')}
              className="hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
            >
              Languages
            </button>
            <button
              onClick={() => scrollToSection('features')}
              className="hover:text-neutral-900 dark:hover:text-white transition cursor-pointer"
            >
              Features
            </button>
          </nav>

          {/* Right Section: Sticky Login / Sign Up + Theme Toggle */}
          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            <Link
              to="/login"
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition"
            >
              Log In
            </Link>

            <Link
              to="/register"
              className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition flex items-center gap-1"
            >
              <span>Sign Up</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 rounded-lg border border-neutral-200 dark:border-[#222634] text-neutral-500"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-neutral-200 dark:border-[#222634] space-y-2 animate-in fade-in">
            <button
              onClick={() => scrollToSection('home')}
              className="block w-full text-left py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="block w-full text-left py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              What is CodeCraft
            </button>
            <button
              onClick={() => scrollToSection('learning-path')}
              className="block w-full text-left py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              Learning Journey
            </button>
            <button
              onClick={() => scrollToSection('languages')}
              className="block w-full text-left py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              Languages
            </button>
            <button
              onClick={() => scrollToSection('features')}
              className="block w-full text-left py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              Features
            </button>
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center gap-2">
              <Link
                to="/login"
                className="flex-1 text-center py-2 rounded-xl text-xs font-semibold bg-neutral-100 dark:bg-[#1a1d28] text-neutral-700 dark:text-neutral-300"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="flex-1 text-center py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* 2. HERO SECTION */}
      {/* ========================================================================= */}
      <section
        id="home"
        className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 px-4 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center space-y-8"
      >
        {/* Subtle Backdrop Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-medium">
          <Code2 className="w-3.5 h-3.5" />
          <span>Structured Programming Education Platform</span>
        </div>

        {/* Brand Headline & Tagline */}
        <div className="space-y-4 max-w-4xl">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 font-mono">
            CODECRAFT
          </h1>
          <p className="text-xl sm:text-2xl font-bold text-neutral-700 dark:text-neutral-300">
            Learn. Code. Level Up.
          </p>
          <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Turn programming into an interactive coding adventure. Progress from beginner fundamentals to advanced problem solving with zero boilerplate.
          </p>
        </div>

        {/* CTA Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <Link
            to="/register"
            className="w-full sm:w-auto px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            <span>Start Learning</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            onClick={() => scrollToSection('about')}
            className="w-full sm:w-auto px-7 py-3 rounded-2xl bg-white dark:bg-[#12141c] hover:bg-neutral-100 dark:hover:bg-[#1a1d28] border border-neutral-200 dark:border-[#222634] font-semibold text-sm transition cursor-pointer text-neutral-800 dark:text-neutral-200"
          >
            Explore CodeCraft
          </button>
        </div>

        {/* Interactive Technology / Code Preview Illustration */}
        <div className="w-full max-w-3xl pt-6">
          <div className="rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-xl overflow-hidden text-left">
            {/* Terminal Window Header */}
            <div className="px-4 py-2.5 bg-neutral-100 dark:bg-[#0f1015] border-b border-neutral-200 dark:border-[#222634] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 text-xs font-mono text-neutral-400">
                  codecraft_sandbox_harness
                </span>
              </div>

              {/* Language Chips */}
              <div className="flex items-center gap-1 font-mono text-[11px]">
                {['python', 'java', 'cpp', 'c'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedPreviewLang(lang)}
                    className={`px-2 py-0.5 rounded-md uppercase font-bold transition cursor-pointer ${
                      selectedPreviewLang === lang
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {lang === 'cpp' ? 'C++' : lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Code Content */}
            <div className="p-5 font-mono text-xs overflow-x-auto bg-[#fafafa] dark:bg-[#0a0b0d] text-neutral-800 dark:text-neutral-200">
              <pre className="leading-relaxed whitespace-pre">{PREVIEW_CODE[selectedPreviewLang]}</pre>
            </div>

            {/* Test Harness Status Bar */}
            <div className="px-4 py-2 bg-neutral-50 dark:bg-[#12141c] border-t border-neutral-200 dark:border-[#222634] flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>4 / 4 Test Cases Passed (0.02s)</span>
              </div>
              <span className="text-neutral-500 text-[11px]">Score: 100 pts (Solved Independently)</span>
            </div>
          </div>
        </div>

        {/* Scroll-Down Indicator */}
        <div className="pt-6 flex flex-col items-center gap-1.5 text-xs text-neutral-500 font-mono animate-bounce cursor-pointer" onClick={() => scrollToSection('about')}>
          <span>Scroll to explore</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. WHAT IS CODECRAFT? SECTION */}
      {/* ========================================================================= */}
      <section id="about" className="py-20 px-4 lg:px-8 border-t border-neutral-200 dark:border-[#222634] bg-white dark:bg-[#0f1015]">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Platform Philosophy
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100">
              What is CodeCraft?
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              CodeCraft is an AI-assisted, structured programming education platform. Rather than drowning beginners in boilerplate syntax or throwing random interview questions, CodeCraft guides learners step-by-step through a validated progression path.
            </p>
          </div>

          {/* Core Philosophy Banner */}
          <div className="p-6 rounded-2xl bg-neutral-50 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] text-center space-y-4">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-widest font-semibold">
              The CodeCraft Learning Engine
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-mono font-bold text-neutral-900 dark:text-neutral-100">
              <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                1. Learn
              </span>
              <span className="text-neutral-400">→</span>
              <span className="px-3 py-1 rounded-lg bg-neutral-200 dark:bg-neutral-800">
                2. Follow Roadmap
              </span>
              <span className="text-neutral-400">→</span>
              <span className="px-3 py-1 rounded-lg bg-neutral-200 dark:bg-neutral-800">
                3. Practice
              </span>
              <span className="text-neutral-400">→</span>
              <span className="px-3 py-1 rounded-lg bg-neutral-200 dark:bg-neutral-800">
                4. Solve
              </span>
              <span className="text-neutral-400">→</span>
              <span className="px-3 py-1 rounded-lg bg-neutral-200 dark:bg-neutral-800">
                5. Get Feedback
              </span>
              <span className="text-neutral-400">→</span>
              <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                6. Master DSA
              </span>
            </div>
          </div>

          {/* Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-neutral-50 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] space-y-3">
              <div className="flex items-center gap-2 text-rose-500 font-bold text-sm">
                <X className="w-4 h-4" />
                <span>The Traditional Problem</span>
              </div>
              <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
                <li>• Beginners face confusing compiler boilerplate (`public static void main`, `#include`).</li>
                <li>• Random LeetCode-style questions with no clear learning prerequisites.</li>
                <li>• Looking at answers immediately destroys independent problem-solving skills.</li>
                <li>• High dropout rates due to lack of structured progression.</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>The CodeCraft Solution</span>
              </div>
              <ul className="space-y-2 text-xs text-neutral-700 dark:text-neutral-300">
                <li>• Zero-boilerplate function execution: write logic immediately.</li>
                <li>• Strict progression from Fundamentals → OOP → DSA with clear locks.</li>
                <li>• 3-tier progressive hints that deduct points (100 → 75 → 50 → 25) to incentivize autonomy.</li>
                <li>• Separate progress tracking and evaluation for Python, Java, C++, and C.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. LEARNING JOURNEY SECTION */}
      {/* ========================================================================= */}
      <section id="learning-path" className="py-20 px-4 lg:px-8 border-t border-neutral-200 dark:border-[#222634]">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Step-by-Step Curriculum
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100">
              The CodeCraft Learning Journey
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
              Students build lasting muscle memory by mastering each stage before unlocking advanced algorithmic challenges.
            </p>
          </div>

          {/* Progression Steps */}
          <div className="space-y-4">
            {[
              {
                step: '01',
                title: 'Programming Basics & Fundamentals',
                desc: 'Variables, primitive data types, input/output operations, and arithmetic operators.',
                topics: ['Variables & Types', 'Arithmetic Operators', 'Basic I/O'],
                badge: 'Stage 1',
              },
              {
                step: '02',
                title: 'Control Flow & Logic Branching',
                desc: 'Decision-making with conditionals, while loops, for loops, and nested iteration.',
                topics: ['Conditionals (if/else)', 'Loops & Iteration', 'Nested Loops'],
                badge: 'Stage 2',
              },
              {
                step: '03',
                title: 'Functions & Modular Programming',
                desc: 'Decomposing problems into reusable, pure functions with typed parameters and return values.',
                topics: ['Function Signatures', 'Scope & Mutability', 'Return Contracts'],
                badge: 'Stage 3',
              },
              {
                step: '04',
                title: 'Arrays & String Manipulation',
                desc: 'Contiguous memory buffers, linear scans, two-pointer techniques, and string inspection.',
                topics: ['Array Traversal', 'Two Pointers', 'Palindromes & Substrings'],
                badge: 'Stage 4',
              },
              {
                step: '05',
                title: 'Object-Oriented Programming (OOP)',
                desc: 'Classes, objects, constructors, encapsulation, and state modeling across languages.',
                topics: ['Classes & Objects', 'Encapsulation', 'Methods & State'],
                badge: 'Stage 5',
              },
              {
                step: '06',
                title: 'Data Structures (Gated by Fundamentals)',
                desc: 'Linked lists, stacks, queues, hash maps, and binary trees. Unlocks after 5 fundamentals solved.',
                topics: ['Linked Lists', 'Stacks & Queues', 'Binary Search Trees'],
                badge: 'DSA Stage',
                isDSA: true,
              },
              {
                step: '07',
                title: 'Algorithms & Dynamic Programming',
                desc: 'Binary search, graph traversals (BFS/DFS), memoization, state transitions, and complexity analysis.',
                topics: ['Binary Search', 'Graph BFS/DFS', 'Dynamic Programming'],
                badge: 'DSA Stage',
                isDSA: true,
              },
            ].map((stage, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-emerald-500/40 transition"
              >
                <div className="flex items-start md:items-center gap-4">
                  <span className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    {stage.step}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                        {stage.title}
                      </h3>
                      {stage.isDSA && (
                        <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold border border-purple-500/20">
                          DSA Gated
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {stage.desc}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-start md:self-auto font-mono text-[11px]">
                  {stage.topics.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-[#1a1d28] text-neutral-600 dark:text-neutral-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. SUPPORTED LANGUAGES SECTION */}
      {/* ========================================================================= */}
      <section id="languages" className="py-20 px-4 lg:px-8 border-t border-neutral-200 dark:border-[#222634] bg-white dark:bg-[#0f1015]">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Multi-Language Compiler Engine
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100">
              Supported Programming Languages
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
              CodeCraft strictly supports 4 foundational languages with isolated roadmaps, separate point metrics, and zero-boilerplate compilation harnesses.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                name: 'Python',
                tag: 'Python 3.10+ • Active Track',
                isActive: true,
                desc: '100% demo-ready interactive curriculum. Zero boilerplate, interactive Monaco editor, test runner, and gamified challenges.',
                syntax: 'def solve(a, b):\n    return a + b',
              },
              {
                name: 'Java',
                tag: 'OpenJDK 17',
                desc: 'Class-name agnostic execution engine removes class mismatch compiler errors.',
                syntax: 'class Solution {\n    int solve(int a, int b) {\n        return a + b;\n    }\n}',
              },
              {
                name: 'C++',
                tag: 'GCC 11 (C++17)',
                desc: 'Automated header injection (`<iostream>`, `<vector>`, `<string>`) and STL optimization.',
                syntax: 'int solve(int a, int b) {\n    return a + b;\n}',
              },
              {
                name: 'C',
                tag: 'GCC 11 (C99)',
                desc: 'Low-level execution, pointer tracking, memory buffers, and bare-metal runtime analysis.',
                syntax: 'int solve(int a, int b) {\n    return a + b;\n}',
              },
            ].map((lang, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-neutral-50 dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] space-y-3 hover:border-emerald-500/40 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-bold font-mono text-neutral-900 dark:text-neutral-100">
                      {lang.name}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                      {lang.tag}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed mb-3">
                    {lang.desc}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-neutral-900 text-emerald-400 font-mono text-[11px] overflow-x-auto">
                  <pre className="whitespace-pre">{lang.syntax}</pre>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. KEY FEATURES SECTION */}
      {/* ========================================================================= */}
      <section id="features" className="py-20 px-4 lg:px-8 border-t border-neutral-200 dark:border-[#222634]">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Engineered for Developers
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100">
              Core Platform Features
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
              Everything you need to progress from complete beginner to Data Structures & Algorithms mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: GitFork,
                title: 'Structured Roadmap',
                desc: 'Visual progression indicators showing Completed (✓), Current Focus (⚡), and Locked (🔒) stages.',
              },
              {
                icon: Lightbulb,
                title: '3-Tier Progressive Hints',
                desc: 'Conceptual direction, approach, and detailed guidance. Independent solves earn 100 points.',
              },
              {
                icon: Terminal,
                title: 'Zero-Boilerplate Sandbox',
                desc: 'Write pure functions or complete classes. Hidden driver harnesses handle standard I/O automatically.',
              },
              {
                icon: Binary,
                title: 'DSA Unlock Gating',
                desc: 'Data Structures and Algorithms unlock only after achieving foundational mastery in basics.',
              },
              {
                icon: Brain,
                title: 'Hard Problem Mode',
                desc: '5-step cognitive scaffolding: Understand → Analyze → Plan → Code → Test & Verify.',
              },
              {
                icon: ShieldCheck,
                title: 'Persistent MongoDB Storage',
                desc: 'Every solved question, score, code submission, and language metric persists in MongoDB.',
              },
            ].map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm space-y-2 hover:border-emerald-500/40 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. READY TO START LEARNING? (LOGIN / SIGN UP CTA) */}
      {/* ========================================================================= */}
      <section
        id="get-started"
        className="py-20 px-4 lg:px-8 border-t border-neutral-200 dark:border-[#222634] bg-neutral-100/60 dark:bg-[#0f1015]"
      >
        <div className="max-w-3xl mx-auto text-center space-y-6 p-8 sm:p-12 rounded-3xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
            <Zap className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100">
              Ready to Start Learning?
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-lg mx-auto">
              Create your CodeCraft account and begin your structured programming journey today.
            </p>
          </div>

          {/* Bottom Authentication Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md transition flex items-center justify-center gap-2"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-neutral-100 dark:bg-[#1a1d28] hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs transition text-center"
            >
              Log In to Existing Account
            </Link>
          </div>

          <p className="text-[11px] font-mono text-neutral-400 pt-2">
            Free forever for students • Python • Java • C++ • C • Persistent MongoDB progress
          </p>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. FOOTER */}
      {/* ========================================================================= */}
      <footer className="py-8 px-4 lg:px-8 border-t border-neutral-200 dark:border-[#222634] bg-white dark:bg-[#0c0d0e] text-xs text-neutral-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo size="small" />
            <span className="font-mono text-[11px]">
              © {new Date().getFullYear()} CodeCraft — Structured Programming Learning Platform.
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <Link to="/login" className="hover:text-emerald-500 transition">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-emerald-500 transition">
              Register
            </Link>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="hover:text-emerald-500 transition"
            >
              Back to Top ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
