import React, { useState, useEffect } from 'react';
import { submissionsAPI } from '../services/api';
import {
  History,
  Terminal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  X,
  Code2,
  Clock,
  Award,
  HelpCircle,
} from 'lucide-react';

export const Submissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const res = await submissionsAPI.getUserSubmissions();
      if (res.data.success) {
        setSubmissions(res.data.submissions);
      }
    } catch (err) {
      console.error('Failed to load submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="pb-6 border-b border-neutral-200 dark:border-[#222634]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Execution Log
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2.5">
          <History className="w-7 h-7 text-emerald-500" />
          <span>Submission History</span>
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Review all evaluated code submissions, test case verification diagnostics, and point allocations.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-sm font-mono text-neutral-500">Loading submission records...</p>
        </div>
      ) : submissions.length === 0 ? (
        <div className="py-16 text-center space-y-2 p-8 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634]">
          <Code2 className="w-10 h-10 text-neutral-400 mx-auto" />
          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
            No submissions recorded yet
          </h3>
          <p className="text-xs text-neutral-500">
            Select a problem from your Roadmap or Practice library to start submitting code.
          </p>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-100 dark:border-[#1a1d28] text-neutral-400 font-mono uppercase text-[10px]">
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Problem</th>
                <th className="pb-3 font-semibold">Language</th>
                <th className="pb-3 font-semibold">Score</th>
                <th className="pb-3 font-semibold">Tests Passed</th>
                <th className="pb-3 font-semibold">Hints Used</th>
                <th className="pb-3 font-semibold">Runtime</th>
                <th className="pb-3 font-semibold">Submitted</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-[#1a1d28]">
              {submissions.map((sub) => {
                const isAccepted = sub.status === 'ACCEPTED';
                const title = sub.questionTitle || sub.questId?.title || 'Practice Problem';

                return (
                  <tr
                    key={sub._id}
                    className="hover:bg-neutral-50/50 dark:hover:bg-[#151722]/50 transition"
                  >
                    <td className="py-3.5 pr-3">
                      <span
                        className={`inline-flex items-center gap-1 font-mono font-bold text-[11px] px-2.5 py-0.5 rounded-full ${
                          isAccepted
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isAccepted ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{sub.status}</span>
                      </span>
                    </td>

                    <td className="py-3.5 pr-3 font-semibold text-neutral-900 dark:text-neutral-100">
                      {title}
                    </td>

                    <td className="py-3.5 pr-3 font-mono text-neutral-600 dark:text-neutral-400">
                      {sub.language || 'Python'}
                    </td>

                    <td className="py-3.5 pr-3 font-mono font-bold text-neutral-900 dark:text-neutral-100">
                      {sub.score || sub.xpEarned || 0} pts
                    </td>

                    <td className="py-3.5 pr-3 font-mono text-neutral-500">
                      {sub.passedTests} / {sub.totalTests}
                    </td>

                    <td className="py-3.5 pr-3 font-mono text-neutral-500">
                      {sub.hintLevelUsed > 0 ? (
                        <span className="text-amber-500 font-medium">Hint L{sub.hintLevelUsed}</span>
                      ) : (
                        <span className="text-emerald-500 font-medium">None (100%)</span>
                      )}
                    </td>

                    <td className="py-3.5 pr-3 font-mono text-neutral-400">
                      {sub.executionTime || '0.05s'}
                    </td>

                    <td className="py-3.5 pr-3 text-neutral-400 whitespace-nowrap">
                      {new Date(sub.createdAt).toLocaleDateString()} {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => setSelectedSubmission(sub)}
                        className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-neutral-100 dark:bg-[#1a1d28] hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition cursor-pointer"
                      >
                        View Code
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Code Viewer Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-[#12141c] border border-neutral-200 dark:border-[#222634] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-neutral-100 dark:border-[#1a1d28] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  {selectedSubmission.questionTitle || selectedSubmission.questId?.title || 'Submitted Code'}
                </h3>
                <span className="text-[11px] font-mono text-neutral-400">
                  Status: {selectedSubmission.status} • Score: {selectedSubmission.score || 0} pts
                </span>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 bg-neutral-950 font-mono text-xs text-neutral-200">
              <pre className="whitespace-pre-wrap">{selectedSubmission.code}</pre>
            </div>

            <div className="p-4 border-t border-neutral-100 dark:border-[#1a1d28] flex justify-end">
              <button
                onClick={() => setSelectedSubmission(null)}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-neutral-100 dark:bg-[#1a1d28] hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
