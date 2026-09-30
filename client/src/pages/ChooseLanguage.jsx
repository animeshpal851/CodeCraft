import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import { LanguageCard } from '../components/LanguageCard';
import { ArrowRight, Sparkles, Loader2, CheckCircle2, Award, Zap, Code2 } from 'lucide-react';

const LANGUAGES = [
  {
    name: 'PYTHON',
    monogram: 'PY',
    description: 'Clean readable syntax, rapid problem solving, and zero boilerplate. 100% demo-ready interactive curriculum.',
    accent: '#10B981',
    isActive: true,
  },
  {
    name: 'JAVA',
    monogram: 'JAVA',
    description: 'Class-name agnostic execution engine removes class mismatch compiler errors.',
    accent: '#F59E0B',
    isActive: false,
  },
  {
    name: 'C++',
    monogram: 'C++',
    description: 'High-performance algorithms, automated header injection, and STL optimization.',
    accent: '#3B82F6',
    isActive: false,
  },
  {
    name: 'C',
    monogram: 'C',
    description: 'Build strong low-level programming and memory fundamentals from scratch.',
    accent: '#06B6D4',
    isActive: false,
  },
];

const LEVELS = [
  {
    id: 'Beginner',
    name: 'Beginner',
    tag: 'Recommended',
    description: 'New to coding or want clean, zero-boilerplate fundamentals from scratch.',
    badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    icon: Sparkles,
  },
  {
    id: 'Intermediate',
    name: 'Intermediate',
    tag: 'Logic & Loops',
    description: 'Familiar with basic syntax; ready to practice loops, conditions, and modular functions.',
    badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    icon: Zap,
  },
  {
    id: 'Advanced',
    name: 'Advanced',
    tag: 'Algorithms & DSA',
    description: 'Experienced developer ready for time complexity analysis and algorithmic problems.',
    badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    icon: Award,
  },
];

export const ChooseLanguage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [selectedLang, setSelectedLang] = useState('PYTHON');
  const [selectedLevel, setSelectedLevel] = useState('Beginner');
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    setSaving(true);
    try {
      let normalizedLang = 'Python';
      if (selectedLang === 'C') normalizedLang = 'C';
      if (selectedLang === 'C++') normalizedLang = 'C++';
      if (selectedLang === 'JAVA') normalizedLang = 'Java';
      if (selectedLang === 'PYTHON') normalizedLang = 'Python';

      await usersAPI.saveOnboarding({
        language: normalizedLang,
        level: selectedLevel,
      });

      if (refreshUser) {
        await refreshUser();
      }
      navigate('/dashboard');
    } catch (err) {
      console.error('[Onboarding Error]:', err);
      navigate('/dashboard');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[88vh] flex flex-col justify-center px-4 py-8 lg:py-12 transition-colors duration-300">
      <div className="max-w-4xl mx-auto w-full space-y-10">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Step-by-Step Onboarding</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-neutral-900 dark:text-white tracking-tight font-mono">
            SETUP YOUR JOURNEY
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-lg mx-auto leading-relaxed">
            Choose your starting language and skill level. Your curriculum, starter code, and challenge sandbox will be tuned for you.
          </p>
        </div>

        {/* Step 1: Language Selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-[#222634] pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">1</span>
              <span>Choose Starting Language</span>
            </h2>
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              Python Track — Active & Recommended
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LANGUAGES.map((lang) => (
              <div key={lang.name} className="relative">
                {lang.isActive && (
                  <div className="absolute -top-2.5 right-3 z-10 px-2 py-0.5 rounded-full bg-emerald-500 text-white font-mono text-[9px] font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    <span>Active Track</span>
                  </div>
                )}
                <LanguageCard
                  name={lang.name}
                  monogram={lang.monogram}
                  description={lang.description}
                  accentColor={lang.accent}
                  isSelected={selectedLang === lang.name}
                  onSelect={() => setSelectedLang(lang.name)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Step 2: Coding Level Selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-[#222634] pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">2</span>
              <span>Select Your Coding Level</span>
            </h2>
            <span className="text-[11px] font-mono text-neutral-500">
              Adapts starting points & hint suggestions
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {LEVELS.map((lvl) => {
              const Icon = lvl.icon;
              const isSelected = selectedLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setSelectedLevel(lvl.id)}
                  className={`p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? 'bg-white dark:bg-[#12141c] border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                      : 'bg-white/60 dark:bg-[#12141c]/60 border-neutral-200 dark:border-[#222634] hover:border-neutral-300 dark:hover:border-neutral-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-emerald-500" />
                        <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
                          {lvl.name}
                        </span>
                      </div>
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${lvl.badgeColor}`}>
                        {lvl.tag}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {lvl.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
                    <span className="text-[11px] font-mono text-neutral-500">
                      {isSelected ? '✓ Selected' : 'Click to select'}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Continue Action */}
        <div className="flex justify-center pt-4">
          <button
            type="button"
            disabled={saving}
            onClick={handleContinue}
            className="px-10 py-4 rounded-2xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition-all active:scale-95 flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>SAVING JOURNEY...</span>
              </>
            ) : (
              <>
                <span>Launch My Programming Journey</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
