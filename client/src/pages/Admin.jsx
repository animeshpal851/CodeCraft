import React, { useState, useEffect } from 'react';
import { adminAPI, challengesAPI, questsAPI } from '../services/api';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { StatusBadge } from '../components/StatusBadge';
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
  GraduationCap,
  BookOpen,
  UserCheck,
  UserX,
  ShieldCheck,
} from 'lucide-react';

export const Admin = () => {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('challenges');

  // Datasets
  const [challenges, setChallenges] = useState([]);
  const [quests, setQuests] = useState([]);
  const [users, setUsers] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [sections, setSections] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [showQuestModal, setShowQuestModal] = useState(false);
  const [showBattleModal, setShowBattleModal] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState(null);

  // Teacher Provision Form
  const [teacherForm, setTeacherForm] = useState({
    fullName: '',
    email: '',
    password: '',
    department: 'Computer Science',
    facultyId: '',
  });

  // Course Form
  const [courseForm, setCourseForm] = useState({
    code: '',
    title: '',
    department: 'Computer Science & Applications',
    description: '',
  });

  // Section Form
  const [sectionForm, setSectionForm] = useState({
    name: '',
    courseId: '',
    instructorId: '',
    term: 'Academic Year 2026-2027',
  });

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
      const [statsRes, chalsRes, questsRes, usersRes, subsRes, teachersRes, coursesRes, sectionsRes] = await Promise.all([
        adminAPI.getStats(),
        challengesAPI.getAll({ limit: 100 }),
        questsAPI.getAll(),
        adminAPI.getUsers(),
        adminAPI.getSubmissions({ limit: 50 }),
        adminAPI.getTeachers(),
        adminAPI.getCourses(),
        adminAPI.getSections(),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (chalsRes.data.success) setChallenges(chalsRes.data.challenges);
      if (questsRes.data.success) setQuests(questsRes.data.quests);
      if (usersRes.data.success) setUsers(usersRes.data.users);
      if (subsRes.data.success) setSubmissions(subsRes.data.submissions);
      if (teachersRes.data.success) setTeachers(teachersRes.data.teachers);
      if (coursesRes.data.success) setCourses(coursesRes.data.courses);
      if (sectionsRes.data.success) setSections(sectionsRes.data.sections);
    } catch (err) {
      console.error('[Admin] Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const res = await adminAPI.toggleStatus(userId);
      if (res.data.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isActive: res.data.user.isActive } : u))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle account status');
    }
  };

  const handleProvisionTeacher = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.provisionTeacher(teacherForm);
      if (res.data.success) {
        setShowTeacherModal(false);
        setTeacherForm({ fullName: '', email: '', password: '', department: 'Computer Science', facultyId: '' });
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to provision teacher account.');
    }
  };

  const handleApproveTeacher = async (teacherId) => {
    try {
      const res = await adminAPI.approveTeacher(teacherId);
      if (res.data.success) {
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve teacher account.');
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createCourse(courseForm);
      if (res.data.success) {
        setShowCourseModal(false);
        setCourseForm({ code: '', title: '', department: 'Computer Science & Applications', description: '' });
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create course.');
    }
  };

  const handleCreateSection = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createSection(sectionForm);
      if (res.data.success) {
        setShowSectionModal(false);
        setSectionForm({ name: '', courseId: '', instructorId: '', term: 'Academic Year 2026-2027' });
        fetchAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create section.');
    }
  };

  const handleToggleRole = async (userId) => {
    try {
      const res = await adminAPI.toggleRole(userId);
      if (res.data.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: res.data.user.role } : u))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle user role');
    }
  };

  const handleDeleteChallenge = async (id) => {
    if (!window.confirm('Delete this challenge?')) return;
    try {
      const res = await challengesAPI.delete(id);
      if (res.data.success) {
        setChallenges((prev) => prev.filter((c) => c._id !== id));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete challenge');
    }
  };

  const handleDeleteQuest = async (id) => {
    if (!window.confirm('Delete this quest campaign?')) return;
    try {
      const res = await adminAPI.deleteQuest(id);
      if (res.data.success) {
        setQuests((prev) => prev.filter((q) => q._id !== id));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete quest');
    }
  };

  const handleCreateQuest = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createQuest(questForm);
      if (res.data.success) {
        setQuests((prev) => [...prev, res.data.quest]);
        setShowQuestModal(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create quest');
    }
  };

  const handleCreateBattle = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createDailyBattle(battleForm);
      if (res.data.success) {
        alert('Daily Code Battle created and scheduled!');
        setShowBattleModal(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create daily battle');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8 transition-colors duration-300">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 dark:bg-purple-600/20 border border-purple-500/30 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-glow-purple shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              System Command & Control
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-0.5">
              Administer quests, challenge suites, daily battles, users, and submissions.
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <AnimatedButton
            variant="primary"
            size="sm"
            icon={GraduationCap}
            onClick={() => setShowTeacherModal(true)}
          >
            Provision Faculty
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            size="sm"
            icon={BookOpen}
            onClick={() => setShowCourseModal(true)}
          >
            New Course
          </AnimatedButton>
          <AnimatedButton
            variant="primary"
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
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Total Adventurers</span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">{stats?.totalUsers || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Total Missions</span>
          <p className="text-2xl font-black text-cyan-600 dark:text-cyan-300 font-mono mt-1">{stats?.totalChallenges || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Quest Campaigns</span>
          <p className="text-2xl font-black text-purple-600 dark:text-purple-300 font-mono mt-1">{stats?.totalQuests || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">Submissions Logged</span>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">{stats?.totalSubmissions || 0}</p>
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
          { id: 'faculty', label: 'Faculty & Teachers', icon: GraduationCap },
          { id: 'courses', label: 'Courses & Sections', icon: BookOpen },
          { id: 'submissions', label: 'Submissions Audit', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-blue-50 dark:bg-blue-600/20 text-cyan-700 dark:text-cyan-300 border border-blue-200 dark:border-cyan-500/40 shadow-sm'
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
                <th className="p-4">Rewards</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {challenges.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{c.title}</td>
                  <td className="p-4">
                    <DifficultyBadge difficulty={c.difficulty} isBoss={c.isBoss} />
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">{c.category}</td>
                  <td className="p-4 text-purple-700 dark:text-purple-300 font-bold">
                    +{c.xpReward} XP / +{c.coinReward} Coins
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDeleteChallenge(c._id)}
                      className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition"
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

      {/* Quest Chains Tab */}
      {activeTab === 'quests' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quests.map((q) => (
            <div key={q._id} className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <StatusBadge variant="rank" size="sm">
                  Requires Level {q.requiredLevel}
                </StatusBadge>
                <button
                  onClick={() => handleDeleteQuest(q._id)}
                  className="text-rose-600 dark:text-rose-400 hover:opacity-80"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-lg font-black text-slate-900 dark:text-white">{q.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">{q.description}</p>
              <div className="text-xs font-mono text-purple-700 dark:text-purple-300 font-bold">
                +{q.xpReward} XP / +{q.coinReward} Coins
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm dark:shadow-2xl">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Account Status</th>
                <th className="p-4">XP / Level</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{u.name}</td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">{u.email}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      u.role === 'admin'
                        ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20'
                        : u.role === 'teacher'
                        ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                        : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      u.isActive !== false ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {u.isActive !== false ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">
                    {u.xp || 0} XP (Lvl {u.level || 1})
                  </td>
                  <td className="p-4 text-right space-x-1.5">
                    <button
                      onClick={() => handleToggleRole(u._id)}
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[10px] font-bold transition"
                    >
                      Cycle Role
                    </button>
                    <button
                      onClick={() => handleToggleStatus(u._id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                        u.isActive !== false
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100'
                      }`}
                    >
                      {u.isActive !== false ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Faculty & Teachers Tab */}
      {activeTab === 'faculty' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-bold text-slate-900 dark:text-white">
              University Faculty & Teacher Management
            </h3>
            <button
              onClick={() => setShowTeacherModal(true)}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold rounded-xl flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Provision Teacher</span>
            </button>
          </div>

          <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase text-[10px]">
                  <th className="p-4">Faculty Name</th>
                  <th className="p-4">Institutional Email</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Faculty ID</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Approval Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {teachers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">
                      No faculty members registered. Click "Provision Teacher" to onboard instructors.
                    </td>
                  </tr>
                ) : (
                  teachers.map((t) => (
                    <tr key={t._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="p-4 font-bold text-slate-900 dark:text-white">{t.fullName || t.username}</td>
                      <td className="p-4 text-slate-500">{t.email}</td>
                      <td className="p-4 text-indigo-500 font-semibold">{t.department || 'Computer Science'}</td>
                      <td className="p-4 text-slate-400">{t.facultyId || '—'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.isApproved ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                        }`}>
                          {t.isApproved ? 'Approved' : 'Pending Approval'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {!t.isApproved ? (
                          <button
                            onClick={() => handleApproveTeacher(t._id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold"
                          >
                            Approve Access
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-500 font-bold flex items-center justify-end gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Authorized
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* University Courses & Sections Tab */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-bold text-slate-900 dark:text-white">
              University Academic Courses & Sections
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCourseModal(true)}
                className="px-3 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-mono text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Course</span>
              </button>
              <button
                onClick={() => {
                  if (courses.length > 0) {
                    setSectionForm((prev) => ({ ...prev, courseId: courses[0]._id, instructorId: teachers[0]?._id || '' }));
                  }
                  setShowSectionModal(true);
                }}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Section</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.map((sec) => (
              <div
                key={sec._id}
                className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 font-mono text-[10px] font-bold">
                    {sec.course?.code || 'CS'}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">{sec.term}</span>
                </div>
                <div>
                  <h4 className="text-base font-bold font-mono text-slate-900 dark:text-white">{sec.name}</h4>
                  <p className="text-xs font-mono text-slate-500">{sec.course?.title}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">
                    Instructor: <strong>{sec.instructor?.fullName || 'Unassigned'}</strong>
                  </span>
                  <span className="text-emerald-500 font-bold">{sec.students?.length || 0} Students</span>
                </div>
              </div>
            ))}
          </div>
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
                  <td className="p-4 font-bold text-slate-900 dark:text-white">{s.userId?.name || 'User'}</td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">{s.challengeId?.title || 'Challenge'}</td>
                  <td className="p-4 uppercase text-cyan-700 dark:text-cyan-300 font-bold">{s.language}</td>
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
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Create New Quest Campaign</h3>
              <button onClick={() => setShowQuestModal(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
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
                  placeholder="e.g. The Crystal Maze"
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
                  placeholder="The story lore..."
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Required Level</label>
                  <input
                    type="number"
                    min={1}
                    max={7}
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

              <AnimatedButton
                type="submit"
                variant="primary"
                size="md"
                className="w-full"
              >
                Create Quest Chain
              </AnimatedButton>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Daily Battle Modal */}
      {showBattleModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-700 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Schedule Daily Code Battle</h3>
              <button onClick={() => setShowBattleModal(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBattle} className="space-y-4 text-xs font-mono">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Battle Title</label>
                <input
                  type="text"
                  required
                  value={battleForm.title}
                  onChange={(e) => setBattleForm({ ...battleForm, title: e.target.value })}
                  placeholder="e.g. The Lost Frequency"
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Linked Challenge</label>
                <select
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
                <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Story Lore</label>
                <textarea
                  required
                  rows={2}
                  value={battleForm.story}
                  onChange={(e) => setBattleForm({ ...battleForm, story: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Date (YYYY-MM-DD)</label>
                  <input
                    type="text"
                    value={battleForm.date}
                    onChange={(e) => setBattleForm({ ...battleForm, date: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1 font-bold">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={battleForm.durationMinutes}
                    onChange={(e) => setBattleForm({ ...battleForm, durationMinutes: Number(e.target.value) })}
                    className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <AnimatedButton
                type="submit"
                variant="gold"
                size="md"
                className="w-full"
              >
                Schedule Battle
              </AnimatedButton>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PROVISION TEACHER ACCOUNT */}
      {showTeacherModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-500" />
                <span>Provision Faculty Account</span>
              </h3>
              <button onClick={() => setShowTeacherModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProvisionTeacher} className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={teacherForm.fullName}
                  onChange={(e) => setTeacherForm({ ...teacherForm, fullName: e.target.value })}
                  placeholder="Prof. Alan Turing"
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Institutional Email</label>
                <input
                  type="email"
                  required
                  value={teacherForm.email}
                  onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                  placeholder="faculty@university.edu"
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Temporary Password</label>
                <input
                  type="password"
                  required
                  value={teacherForm.password}
                  onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })}
                  placeholder="Min 8 chars, 1 uppercase, 1 symbol"
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Department</label>
                  <input
                    type="text"
                    value={teacherForm.department}
                    onChange={(e) => setTeacherForm({ ...teacherForm, department: e.target.value })}
                    placeholder="Computer Science"
                    className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Faculty ID</label>
                  <input
                    type="text"
                    value={teacherForm.facultyId}
                    onChange={(e) => setTeacherForm({ ...teacherForm, facultyId: e.target.value })}
                    placeholder="FAC-2026"
                    className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold mt-2"
              >
                Provision & Authorize Faculty
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE COURSE */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-500" />
                <span>Create University Course</span>
              </h3>
              <button onClick={() => setShowCourseModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                    placeholder="e.g. CS101"
                    className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Department</label>
                  <input
                    type="text"
                    value={courseForm.department}
                    onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  placeholder="e.g. Data Structures & Algorithms"
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold mt-2"
              >
                Create Academic Course
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE SECTION */}
      {showSectionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#121826] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-500" />
                <span>Create Section & Assign Faculty</span>
              </h3>
              <button onClick={() => setShowSectionModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSection} className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Section Name</label>
                <input
                  type="text"
                  required
                  value={sectionForm.name}
                  onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })}
                  placeholder="e.g. Section A, Batch 2026"
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Course</label>
                <select
                  required
                  value={sectionForm.courseId}
                  onChange={(e) => setSectionForm({ ...sectionForm, courseId: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                >
                  <option value="">Select a Course</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Assigned Faculty Instructor</label>
                <select
                  value={sectionForm.instructorId}
                  onChange={(e) => setSectionForm({ ...sectionForm, instructorId: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                >
                  <option value="">Assign Later</option>
                  {teachers.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.fullName || t.username} ({t.department || 'Faculty'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Academic Term</label>
                <input
                  type="text"
                  value={sectionForm.term}
                  onChange={(e) => setSectionForm({ ...sectionForm, term: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold mt-2"
              >
                Create Section & Authorize Roster
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
