import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import {
  ArrowRight,
  Sparkles,
  Loader2,
  CheckCircle2,
  Award,
  Zap,
  Code2,
  Globe,
  ShieldCheck,
  Binary,
  Layers,
  Terminal,
  Cpu,
} from 'lucide-react';

const SKILL_LEVELS = [
  {
    id: 'Beginner',
    name: 'Beginner',
    tag: 'Fundamental',
    requirementText: 'Solve 10 Easy questions to unlock DSA & gated modes',
    requiredCount: 10,
    requiredDifficulty: 'Easy',
    description: 'New to coding or building core fundamentals from scratch with syntax, loops, and conditions.',
    badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    icon: Sparkles,
  },
  {
    id: 'Intermediate',
    name: 'Intermediate',
    tag: 'Logic & Arrays',
    requirementText: 'Solve 5 Medium questions to unlock DSA & gated modes',
    requiredCount: 5,
    requiredDifficulty: 'Medium',
    description: 'Comfortable with basic syntax; ready for intermediate algorithmic problem solving and modular design.',
    badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    icon: Zap,
  },
  {
    id: 'Advanced',
    name: 'Advanced',
    tag: 'Algorithms & Mastery',
    requirementText: 'Solve 2 Hard questions to unlock DSA & gated modes',
    requiredCount: 2,
    requiredDifficulty: 'Hard',
    description: 'Experienced developer ready to prove mastery with complex algorithmic optimizations and deep DSA.',
    badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    icon: Award,
  },
];

const LANGUAGES = [
  { id: 'Python', name: 'Python', icon: Terminal, tag: 'Interpreted & Expressive' },
  { id: 'Java', name: 'Java', icon: Globe, tag: 'JVM & Enterprise OOP' },
  { id: 'C', name: 'C', icon: Binary, tag: 'Pointers & Systems Foundations' },
  { id: 'C++', name: 'C++', icon: Cpu, tag: 'High-Performance & Modern STL' },
];

export const ChooseLanguage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [selectedLang, setSelectedLang] = useState(user?.currentLanguage || 'Python');
  const [selectedLevel, setSelectedLevel] = useState(user?.selectedLevel || 'Beginner');
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    setSaving(true);
    try {
      await usersAPI.saveOnboarding({
        language: selectedLang,
        level: selectedLevel,
      });

      if (refreshUser) {
        await refreshUser();
      }
      navigate('/roadmap');
    } catch (err) {
      console.error('[Onboarding Error]:', err);
      navigate('/roadmap');
    } finally {
      setSaving(false);
    }
  };

  const currentLevelObj = SKILL_LEVELS.find((l) => l.id === selectedLevel) || SKILL_LEVELS[0];

  return (
    <div className="min-h-[88vh] flex flex-col justify-center px-4 py-8 lg:py-12 transition-colors duration-300">
      <div className="max-w-4xl mx-auto w-full space-y-10">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>CodeCraft Skill Calibration</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-neutral-900 dark:text-white tracking-tight font-mono">
            CALIBRATE YOUR EXPERIENCE
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto leading-relaxed">
            What is your current coding level? Your selection establishes your qualifying milestone to unlock Data Structures & Algorithms.
          </p>
        </div>

        {/* Question: What is your current coding level? */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-[#222634] pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">1</span>
              <span>What is your current coding level?</span>
            </h2>
            <span className="text-[11px] font-mono text-neutral-500">
              Only asked once • Editable anytime in Settings
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {SKILL_LEVELS.map((lvl) => {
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
                        <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100 font-mono">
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

                    <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-[#181b24] border border-neutral-200 dark:border-[#222634] text-[11px] font-mono text-neutral-700 dark:text-neutral-300">
                      <strong className="text-emerald-600 dark:text-emerald-400">Unlock Rule:</strong> {lvl.requirementText}
                    </div>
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

        {/* Starting Language Selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-[#222634] pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">2</span>
              <span>Choose Your Primary Starting Language</span>
            </h2>
            <span className="text-[11px] font-mono text-neutral-500">
              You can switch roadmaps at any time
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {LANGUAGES.map((lang) => {
              const Icon = lang.icon;
              const isSelected = selectedLang === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setSelectedLang(lang.id)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-white dark:bg-[#12141c] border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
                      : 'bg-white/60 dark:bg-[#12141c]/60 border-neutral-200 dark:border-[#222634] hover:border-neutral-300 dark:hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-emerald-500" />
                    <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100 font-mono">
                      {lang.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {lang.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Milestone Summary & Security Notice */}
        <div className="p-5 rounded-2xl bg-neutral-900 text-white border border-neutral-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400">
            <Binary className="w-4 h-4" />
            <span>DSA UNLOCK PREREQUISITE</span>
          </div>
          <p className="text-xs text-neutral-300 leading-relaxed">
            By selecting <strong className="text-white">{selectedLevel}</strong>, your Data Structures & Algorithms section and gated modes will automatically unlock upon server-verified completion of <strong className="text-emerald-400">{currentLevelObj.requiredCount} unique {currentLevelObj.requiredDifficulty} problems</strong>.
          </p>
          <div className="flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Evaluated strictly by sandbox test runner • Duplicate submissions do not count</span>
          </div>
        </div>

        {/* Continue Action */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleContinue}
            className="px-10 py-4 rounded-2xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition-all active:scale-95 flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>SAVING CALIBRATION...</span>
              </>
            ) : (
              <>
                <span>Enter CodeCraft Roadmaps</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChooseLanguage;
