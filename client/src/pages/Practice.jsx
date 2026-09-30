import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { questionsAPI } from '../services/api';
import {
  Code2,
  Search,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Filter,
  Award,
  Sparkles,
  BookOpen,
  Gamepad2,
  Flame,
} from 'lucide-react';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

export const Practice = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [filterSolved, setFilterSolved] = useState('all'); // 'all', 'solved', 'unsolved'
  const [categoryTab, setCategoryTab] = useState('all'); // 'all', 'normal', 'gamified'

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const res = await questionsAPI.getAll();
      if (res.data?.questions) {
        setQuestions(res.data.questions);
      }
    } catch (err) {
      console.error('Error loading questions:', err);
    } finally {
      setLoading(false);
    }
  };

  // Distinct topics
  const topics = ['All', ...new Set(questions.map((q) => q.topic).filter(Boolean))];

  const filteredQuestions = questions.filter((q) => {
    if (categoryTab === 'normal' && q.isGamified) return false;
    if (categoryTab === 'gamified' && !q.isGamified) return false;
    if (selectedDifficulty !== 'All' && q.difficulty !== selectedDifficulty) return false;
    if (selectedTopic !== 'All' && q.topic !== selectedTopic) return false;
    if (filterSolved === 'solved' && !q.isSolved) return false;
    if (filterSolved === 'unsolved' && q.isSolved) return false;
    if (search.trim()) {
      const term = search.toLowerCase();
      const matchTitle = q.title?.toLowerCase().includes(term);
      const matchTopic = q.topic?.toLowerCase().includes(term);
      const matchConcept = q.concept?.toLowerCase().includes(term);
      const matchStory = q.story?.toLowerCase().includes(term);
      const matchDesc = q.problemStatement?.toLowerCase().includes(term);
      if (!matchTitle && !matchTopic && !matchDesc && !matchConcept && !matchStory) return false;
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-[#222634]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Problem Solving
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
            <Code2 className="w-6 h-6 text-emerald-500" />
            <span>Practice Questions Library</span>
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">
            Solve problems independently for 100 points, or use progressive hints when stuck. Zero boilerplate required.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-neutral-500 bg-neutral-100 dark:bg-[#12141c] px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-[#222634] self-start md:self-auto">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>
            {questions.filter((q) => q.isSolved).length} of {questions.length} Solved
          </span>
        </div>
      </div>

      {/* Category Filter Tabs: [All Questions] | [Normal] | [Gamified] */}
      <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-[#222634] pb-3 overflow-x-auto">
        <button
          onClick={() => setCategoryTab('all')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
            categoryTab === 'all'
              ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#1a1d28]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>All Questions</span>
          <span className="text-[11px] font-mono opacity-80">({questions.length})</span>
        </button>

        <button
          onClick={() => setCategoryTab('normal')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
            categoryTab === 'normal'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#1a1d28]'
          }`}
        >
          <Code2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Normal Questions</span>
          <span className="text-[11px] font-mono opacity-80">
            ({questions.filter((q) => !q.isGamified).length})
          </span>
        </button>

        <button
          onClick={() => setCategoryTab('gamified')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
            categoryTab === 'gamified'
              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#1a1d28]'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
          <span>Gamified Questions</span>
          <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-pink-500/20 text-pink-300 font-mono font-bold">
            {questions.filter((q) => q.isGamified).length}
          </span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search problems by title, topic, or concept..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:border-emerald-500 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Difficulty Dropdown */}
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 focus:outline-none cursor-pointer"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Difficulties' : d}
              </option>
            ))}
          </select>

          {/* Topic Dropdown */}
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 focus:outline-none cursor-pointer max-w-[160px] truncate"
          >
            {topics.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Topics' : t}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filterSolved}
            onChange={(e) => setFilterSolved(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl bg-neutral-50 dark:bg-[#1a1d28] border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 focus:outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="unsolved">Unsolved</option>
            <option value="solved">Solved</option>
          </select>
        </div>
      </div>

      {/* Questions List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-sm font-mono text-neutral-500">Loading questions...</p>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="py-20 text-center space-y-2 p-8 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634]">
          <Code2 className="w-10 h-10 text-neutral-400 mx-auto" />
          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
            No questions match your filter criteria
          </h3>
          <p className="text-xs text-neutral-500">
            Try adjusting your search query, difficulty, or topic filter.
          </p>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm divide-y divide-neutral-100 dark:divide-[#1a1d28]">
          {filteredQuestions.map((q) => (
            <div
              key={q._id}
              className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/50 dark:hover:bg-[#151722]/50 p-3 rounded-xl transition"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                {q.isSolved ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 sm:mt-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-neutral-300 dark:border-neutral-700 shrink-0 mt-0.5 sm:mt-0" />
                )}

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={`/quest/${q._id}`}
                      className="text-sm font-bold text-neutral-900 dark:text-neutral-100 hover:text-emerald-500 transition truncate"
                    >
                      {q.title}
                    </Link>
                    {q.isGamified && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 font-bold flex items-center gap-1">
                        <Flame className="w-3 h-3 text-pink-500" />
                        Gamified
                      </span>
                    )}
                    {q.isDSA && (
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold">
                        DSA
                      </span>
                    )}
                  </div>

                  {q.isGamified && q.story && (
                    <p className="text-xs italic text-purple-700 dark:text-purple-300 line-clamp-1 bg-purple-500/10 dark:bg-purple-500/5 px-2.5 py-1 rounded-lg border-l-2 border-purple-500">
                      "{q.story}"
                    </p>
                  )}

                  <p className="text-xs text-neutral-500 truncate max-w-2xl">
                    {q.problemStatement}
                  </p>

                  <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono text-neutral-400">
                    {q.concept ? (
                      <span className="text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800/40">
                        Concepts: {q.concept}
                      </span>
                    ) : (
                      <span>Topic: {q.topic}</span>
                    )}
                    <span>•</span>
                    <span>Stage: {q.stage}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    q.difficulty === 'Easy'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : q.difficulty === 'Medium'
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {q.difficulty}
                </span>

                <span className="text-xs font-mono text-neutral-400 font-semibold">
                  {q.isGamified ? (
                    <span className="text-purple-600 dark:text-purple-400 flex items-center gap-0.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                      +{q.xpReward || 100} XP
                    </span>
                  ) : (
                    <span>100 pts</span>
                  )}
                </span>

                <Link
                  to={`/quest/${q._id}`}
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-neutral-100 dark:bg-[#1a1d28] hover:bg-emerald-600 hover:text-white text-neutral-700 dark:text-neutral-300 transition flex items-center gap-1 cursor-pointer"
                >
                  <span>{q.isSolved ? 'Review' : 'Solve'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
