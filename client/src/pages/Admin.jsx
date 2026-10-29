import React, { useState, useEffect } from 'react';
import { adminAPI, challengesAPI, questsAPI } from '../services/api';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { AnimatedButton } from '../components/AnimatedButton';
import {
  ShieldAlert,
  Users,
  Code2,
  Trophy,
  History,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Loader2,
  X,
  Flame,
  ListOrdered,
  Sparkles,
} from 'lucide-react';

export const Admin = () => {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('challenges');

  // Datasets
  const [challenges, setChallenges] = useState([]);
  const [quests, setQuests] = useState([]);
  const [users, setUsers] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [showQuestModal, setShowQuestModal] = useState(false);
  const [showBattleModal, setShowBattleModal] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState(null);

  // Forms
  const [challengeForm, setChallengeForm] = useState({
    title: '',
    difficulty: 'Easy',
    category: 'Arrays',
    story: '',
    mission: '',
    description: '',
    inputFormat: '',
    outputFormat: '',
    constraints: '',
    xpReward: 10,
    coinReward: 20,
    isBoss: false,
    isDebugging: false,
    bossName: '',
    bossTitle: '',
    maxHp: 100,
    testCases: [{ input: '', output: '', isHidden: false }],
  });

  const [questForm, setQuestForm] = useState({
    title: '',
    story: '',
    description: '',
    requiredLevel: 1,
    xpReward: 250,
    coinReward: 200,
    badgeReward: '👑',
    challengeIds: [],
  });

  const [battleForm, setBattleForm] = useState({
    title: '',
    story: '',
    mission: '',
    challengeId: '',
    date: new Date().toISOString().split('T')[0],
    durationMinutes: 30,
    xpReward: 100,
    coinReward: 100,
    bonusXpReward: 25,
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, chalsRes, questsRes, usersRes, subsRes] = await Promise.all([
        adminAPI.getStats(),
        challengesAPI.getAll({ limit: 100 }),
        questsAPI.getAll(),
        adminAPI.getUsers(),
        adminAPI.getSubmissions({ limit: 50 }),
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.stats);
      if (chalsRes.data?.success) setChallenges(chalsRes.data.challenges);
      if (questsRes.data?.success) setQuests(questsRes.data.quests);
      if (usersRes.data?.success) setUsers(usersRes.data.users);
      if (subsRes.data?.success) setSubmissions(subsRes.data.submissions);
    } catch (err) {
      console.error('[Admin] Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const res = await adminAPI.toggleStatus(userId);
      if (res.data?.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isActive: res.data.isActive } : u))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle account status');
    }
  };

  const handleToggleRole = async (userId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await adminAPI.toggleRole(userId, nextRole);
      if (res.data?.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: nextRole } : u))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user role');
    }
  };

  const handleSaveChallenge = async (e) => {
    e.preventDefault();
    try {
      if (editingChallenge) {
        await challengesAPI.update(editingChallenge._id, challengeForm);
      } else {
        await challengesAPI.create(challengeForm);
      }
      setShowChallengeModal(false);
      setEditingChallenge(null);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save challenge');
    }
  };

  const handleDeleteChallenge = async (id) => {
    if (!window.confirm('Delete this challenge permanently?')) return;
    try {
      await challengesAPI.delete(id);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete challenge');
    }
  };

  const handleCreateQuest = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createQuest(questForm);
      setShowQuestModal(false);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create quest campaign');
    }
  };

  const handleDeleteQuest = async (id) => {
    if (!window.confirm('Delete this quest campaign?')) return;
    try {
      await adminAPI.deleteQuest(id);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete quest');
    }
  };

  const handleCreateDailyBattle = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createDailyBattle(battleForm);
      setShowBattleModal(false);
      alert('Daily Battle scheduled successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule daily battle');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-emerald-500" />
            <h1 className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              CodeCraft Admin Console
            </h1>
          </div>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
            Platform governance, challenge authoring, user management, and submissions audit.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <AnimatedButton
            variant="cyan"
            size="sm"
            icon={Plus}
            onClick={() => {
              setEditingChallenge(null);
              setChallengeForm({
                title: '',
                difficulty: 'Easy',
                category: 'Arrays',
                story: '',
                mission: '',
                description: '',
                inputFormat: '',
                outputFormat: '',
                constraints: '',
                xpReward: 10,
                coinReward: 20,
                isBoss: false,
                isDebugging: false,
                bossName: '',
                bossTitle: '',
                maxHp: 100,
                testCases: [{ input: '', output: '', isHidden: false }],
              });
              setShowChallengeModal(true);
            }}
          >
            New Challenge
          </AnimatedButton>
          <AnimatedButton
            variant="purple"
            size="sm"
            icon={Plus}
            onClick={() => setShowQuestModal(true)}
          >
            New Quest Chain
          </AnimatedButton>
          <AnimatedButton
            variant="gold"
            size="sm"
            icon={Flame}
            onClick={() => {
              if (challenges.length > 0) {
                setBattleForm({ ...battleForm, challengeId: challenges[0]._id });
              }
              setShowBattleModal(true);
            }}
          >
            Schedule Daily Battle
          </AnimatedButton>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Total Developers</span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">{stats?.totalUsers || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Total Challenges</span>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">{stats?.totalChallenges || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Quest Campaigns</span>
          <p className="text-2xl font-black text-purple-600 dark:text-purple-300 font-mono mt-1">{stats?.totalQuests || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Submissions</span>
          <p className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono mt-1">{stats?.totalSubmissions || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Accuracy Rate</span>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-300 font-mono mt-1">{stats?.successRate || 0}%</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'challenges', label: 'Challenges', icon: Code2 },
          { id: 'quests', label: 'Quest Chains', icon: ListOrdered },
          { id: 'users', label: 'Users & Roles', icon: Users },
          { id: 'submissions', label: 'Submissions Audit', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/40 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Challenges Tab */}
      {activeTab === 'challenges' && (
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm dark:shadow-2xl">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold">
                <th className="p-4">Title</th>
                <th className="p-4">Difficulty</th>
                <th className="p-4">Category</th>
                <th className="p-4">Type</th>
                <th className="p-4">Rewards</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {challenges.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{c.title}</td>
                  <td className="p-4"><DifficultyBadge difficulty={c.difficulty} /></td>
                  <td className="p-4 text-slate-500">{c.category}</td>
                  <td className="p-4">
                    {c.isBoss ? (
                      <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 text-[10px] font-bold">BOSS</span>
                    ) : c.isDebugging ? (
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[10px] font-bold">DEBUG</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-bold">STANDARD</span>
                    )}
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300 font-bold">{c.xpReward} XP / {c.coinReward} Coins</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => {
                        setEditingChallenge(c);
                        setChallengeForm(c);
                        setShowChallengeModal(true);
                      }}
                      className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-[10px] hover:text-white hover:bg-emerald-600 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteChallenge(c._id)}
                      className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg text-[10px] hover:bg-rose-600 hover:text-white cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Quests Tab */}
      {activeTab === 'quests' && (
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm dark:shadow-2xl">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold">
                <th className="p-4">Title</th>
                <th className="p-4">Required Level</th>
                <th className="p-4">XP Reward</th>
                <th className="p-4">Coin Reward</th>
                <th className="p-4">Badge</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {quests.map((q) => (
                <tr key={q._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{q.title}</td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">Level {q.requiredLevel}</td>
                  <td className="p-4 text-emerald-600 font-bold">+{q.xpReward} XP</td>
                  <td className="p-4 text-amber-500 font-bold">+{q.coinReward} Coins</td>
                  <td className="p-4 text-base">{q.badgeReward || '🏆'}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDeleteQuest(q._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm dark:shadow-2xl">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold">
                <th className="p-4">User</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Level / XP</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{u.name || u.username}</td>
                  <td className="p-4 text-slate-500">{u.email}</td>
                  <td className="p-4">
                    <button
                      onClick={() => handleToggleRole(u._id, u.role)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                        u.role === 'admin'
                          ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      }`}
                      title="Click to toggle role"
                    >
                      {u.role ? u.role.toUpperCase() : 'USER'}
                    </button>
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">
                    Lvl {u.level || 1} • {u.xp || 0} XP
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      u.isActive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleToggleStatus(u._id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        u.isActive
                          ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 hover:bg-rose-600 hover:text-white'
                          : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 hover:bg-emerald-600 hover:text-white'
                      }`}
                    >
                      {u.isActive ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Submissions Audit Tab */}
      {activeTab === 'submissions' && (
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm dark:shadow-2xl">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold">
                <th className="p-4">User</th>
                <th className="p-4">Challenge</th>
                <th className="p-4">Language</th>
                <th className="p-4">Status</th>
                <th className="p-4">Runtime</th>
                <th className="p-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {submissions.map((s) => (
                <tr key={s._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{s.userId?.fullName || s.userId?.username || 'User'}</td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">{s.challengeId?.title || 'Challenge'}</td>
                  <td className="p-4 uppercase text-emerald-600 dark:text-emerald-400 font-bold">{s.language}</td>
                  <td className="p-4">
                    <span className={s.status === 'Accepted' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold'}>
                      {s.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500 dark:text-slate-400">{s.executionTime || '0.05s'}</td>
                  <td className="p-4 text-slate-500 dark:text-slate-400">{new Date(s.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Quest Modal */}
      {showQuestModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-700 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-mono">Create Quest Campaign</h3>
              <button onClick={() => setShowQuestModal(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuest} className="space-y-4 text-xs font-mono">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={questForm.title}
                  onChange={(e) => setQuestForm({ ...questForm, title: e.target.value })}
                  placeholder="e.g. Algorithmic Odyssey"
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Story Lore</label>
                <textarea
                  required
                  rows={3}
                  value={questForm.story}
                  onChange={(e) => setQuestForm({ ...questForm, story: e.target.value })}
                  placeholder="The campaign lore..."
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Required Level</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={questForm.requiredLevel}
                    onChange={(e) => setQuestForm({ ...questForm, requiredLevel: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">XP Reward</label>
                  <input
                    type="number"
                    value={questForm.xpReward}
                    onChange={(e) => setQuestForm({ ...questForm, xpReward: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold cursor-pointer"
              >
                Publish Quest Campaign
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Daily Battle Modal */}
      {showBattleModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-700 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-mono">Schedule Daily Battle</h3>
              <button onClick={() => setShowBattleModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDailyBattle} className="space-y-4 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1 font-bold">Battle Event Title</label>
                <input
                  type="text"
                  required
                  value={battleForm.title}
                  onChange={(e) => setBattleForm({ ...battleForm, title: e.target.value })}
                  placeholder="e.g. Battle of the Algorithms"
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-bold">Linked Challenge</label>
                <select
                  required
                  value={battleForm.challengeId}
                  onChange={(e) => setBattleForm({ ...battleForm, challengeId: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                >
                  {challenges.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title} ({c.difficulty})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-bold">Event Date</label>
                <input
                  type="date"
                  required
                  value={battleForm.date}
                  onChange={(e) => setBattleForm({ ...battleForm, date: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold cursor-pointer"
              >
                Schedule Battle Event
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
