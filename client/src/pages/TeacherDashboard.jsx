import React, { useState, useEffect } from 'react';
import { teacherAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  Users,
  BookOpen,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  Clock,
  Plus,
  Loader2,
  ChevronRight,
  Flame,
  Award,
  Code2,
  Check,
  X,
  FileCheck,
} from 'lucide-react';

export const TeacherDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('sections'); // 'sections', 'assignments', 'grading'

  // Selected Section for roster view
  const [selectedSection, setSelectedSection] = useState(null);
  const [sectionLoading, setSectionLoading] = useState(false);

  // Assignment Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    description: '',
    sectionId: '',
    maxScore: 100,
    dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
  });

  // Grading Modal
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [gradeScore, setGradeScore] = useState(100);
  const [gradeFeedback, setGradeFeedback] = useState('');
  const [gradingLoading, setGradingLoading] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await teacherAPI.getDashboard();
      if (res.data?.success) {
        setData(res.data.data);
        if (res.data.data.sections?.length > 0) {
          setAssignmentForm((prev) => ({
            ...prev,
            sectionId: res.data.data.sections[0]._id,
          }));
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load faculty dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSection = async (sectionId) => {
    setSectionLoading(true);
    try {
      const res = await teacherAPI.getSection(sectionId);
      if (res.data?.success) {
        setSelectedSection(res.data.section);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSectionLoading(false);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!assignmentForm.title || !assignmentForm.sectionId) return;

    setCreateLoading(true);
    try {
      await teacherAPI.createAssignment(assignmentForm);
      setShowCreateModal(false);
      setAssignmentForm({
        title: '',
        description: '',
        sectionId: data?.sections?.[0]?._id || '',
        maxScore: 100,
        dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
      });
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create assignment.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleOpenGrading = async (assignment) => {
    setSelectedAssignment(assignment);
    setActiveTab('grading');
    setSubmissionsLoading(true);
    try {
      const res = await teacherAPI.getAssignmentSubmissions(assignment._id);
      if (res.data?.success) {
        setSubmissions(res.data.submissions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmissionsLoading(false);
    }
  };

  const handleSubmitGrade = async (e) => {
    e.preventDefault();
    if (!gradingSubmission) return;

    setGradingLoading(true);
    try {
      await teacherAPI.gradeSubmission(gradingSubmission._id, {
        score: gradeScore,
        feedback: gradeFeedback,
      });
      // Refresh submissions
      const res = await teacherAPI.getAssignmentSubmissions(selectedAssignment._id);
      if (res.data?.success) {
        setSubmissions(res.data.submissions);
      }
      setGradingSubmission(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit grade.');
    } finally {
      setGradingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-mono font-bold text-neutral-900 dark:text-white">{error}</h2>
        <button
          onClick={fetchDashboard}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-mono text-xs"
        >
          Retry
        </button>
      </div>
    );
  }

  const stats = data?.stats || {};
  const teacher = data?.teacher || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Faculty Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-900/20 via-purple-900/10 to-transparent border border-indigo-500/20 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Faculty Instructor Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 dark:text-white tracking-tight">
            Welcome, {teacher.fullName || user?.username}
          </h1>
          <p className="text-xs font-mono text-neutral-500">
            Department of {teacher.department || 'Computer Science'} • Faculty ID: {teacher.facultyId || 'FAC-CODECRAFT'}
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-mono text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Course Assignment</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-mono">
            <span>Assigned Sections</span>
            <BookOpen className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-mono font-black text-neutral-900 dark:text-white">
            {stats.sectionsCount || 0}
          </div>
          <div className="text-[11px] font-mono text-neutral-400">Academic class cohorts</div>
        </div>

        <div className="bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-mono">
            <span>Enrolled Students</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-mono font-black text-neutral-900 dark:text-white">
            {stats.totalStudents || 0}
          </div>
          <div className="text-[11px] font-mono text-neutral-400">Active learners in your sections</div>
        </div>

        <div className="bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-mono">
            <span>Course Assignments</span>
            <ClipboardList className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-mono font-black text-neutral-900 dark:text-white">
            {stats.assignmentsCount || 0}
          </div>
          <div className="text-[11px] font-mono text-neutral-400">Published programming quests</div>
        </div>

        <div className="bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-mono">
            <span>Review Queue</span>
            <FileCheck className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-mono font-black text-neutral-900 dark:text-white">
            {stats.pendingGradingCount || 0}
          </div>
          <div className="text-[11px] font-mono text-neutral-400">Submissions awaiting grading</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-[#26272b] pb-2 font-mono text-xs">
        <button
          onClick={() => {
            setActiveTab('sections');
            setSelectedAssignment(null);
          }}
          className={`px-4 py-2 rounded-xl transition ${
            activeTab === 'sections'
              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold'
              : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
          }`}
        >
          My Sections & Rosters
        </button>

        <button
          onClick={() => {
            setActiveTab('assignments');
            setSelectedAssignment(null);
          }}
          className={`px-4 py-2 rounded-xl transition ${
            activeTab === 'assignments'
              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold'
              : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
          }`}
        >
          Assignments & Submissions
        </button>

        {selectedAssignment && (
          <button
            onClick={() => setActiveTab('grading')}
            className={`px-4 py-2 rounded-xl transition ${
              activeTab === 'grading'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Review: {selectedAssignment.title}
          </button>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: SECTIONS & STUDENT ROSTERS                             */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'sections' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data?.sections?.map((sec) => (
              <div
                key={sec._id}
                className={`bg-white dark:bg-[#151618] border rounded-2xl p-5 space-y-4 shadow-sm transition hover:border-indigo-500/50 cursor-pointer ${
                  selectedSection?._id === sec._id
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                    : 'border-neutral-200 dark:border-[#26272b]'
                }`}
                onClick={() => handleSelectSection(sec._id)}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-mono text-[11px] font-semibold border border-indigo-200 dark:border-indigo-500/20">
                    {sec.course?.code || 'CS-COURSE'}
                  </span>
                  <span className="text-xs font-mono text-neutral-400">{sec.term}</span>
                </div>

                <div>
                  <h3 className="text-base font-bold font-mono text-neutral-900 dark:text-white">
                    {sec.name}
                  </h3>
                  <p className="text-xs text-neutral-500 font-mono">
                    {sec.course?.title || 'Course Details'}
                  </p>
                </div>

                <div className="pt-2 border-t border-neutral-100 dark:border-[#202226] flex items-center justify-between text-xs font-mono text-neutral-500">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{sec.students?.length || 0} Students Enrolled</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-400" />
                </div>
              </div>
            ))}
          </div>

          {/* Roster Table of Selected Section */}
          {selectedSection && (
            <div className="bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 dark:border-[#202226] pb-4">
                <div>
                  <h3 className="text-base font-bold font-mono text-neutral-900 dark:text-white">
                    Roster for {selectedSection.name} ({selectedSection.course?.code})
                  </h3>
                  <p className="text-xs font-mono text-neutral-500">
                    Official student enrollment and real-time CodeCraft skill progression metrics.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 font-mono text-xs">
                  {selectedSection.students?.length || 0} Registered Students
                </span>
              </div>

              {selectedSection.students?.length === 0 ? (
                <p className="text-xs font-mono text-neutral-400 text-center py-8">
                  No students currently enrolled in this section.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-neutral-100 dark:border-[#202226] text-neutral-400 uppercase text-[10px]">
                        <th className="py-3 px-4">Student Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Level</th>
                        <th className="py-3 px-4">Total XP</th>
                        <th className="py-3 px-4">Streak</th>
                        <th className="py-3 px-4">Questions Solved</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-[#202226]">
                      {selectedSection.students?.map((s) => (
                        <tr key={s._id} className="hover:bg-neutral-50 dark:hover:bg-[#1c1d20]/50">
                          <td className="py-3 px-4 font-bold text-neutral-900 dark:text-white">
                            {s.fullName || s.username}
                          </td>
                          <td className="py-3 px-4 text-neutral-500">{s.email}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 font-bold">
                              Lvl {s.level || 1}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-neutral-700 dark:text-neutral-300">
                            {s.xp || 0} XP
                          </td>
                          <td className="py-3 px-4 text-amber-500 flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 fill-current" />
                            <span>{s.streak?.count || 0} days</span>
                          </td>
                          <td className="py-3 px-4 text-neutral-500">{s.questionsSolved || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: ASSIGNMENTS & RECENT TASKS                             */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-mono text-neutral-900 dark:text-white">
              Course Assignments & Quests
            </h3>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-mono text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Assignment</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data?.recentAssignments?.map((a) => (
              <div
                key={a._id}
                className="bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-5 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-mono text-[10px]">
                    {a.section?.name || 'Section'}
                  </span>
                  <span className="text-[11px] font-mono text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Due: {new Date(a.dueDate).toLocaleDateString()}
                  </span>
                </div>

                <h4 className="text-base font-bold font-mono text-neutral-900 dark:text-white">
                  {a.title}
                </h4>
                <p className="text-xs font-mono text-neutral-500 line-clamp-2">
                  {a.description || 'No description provided.'}
                </p>

                <div className="pt-2 border-t border-neutral-100 dark:border-[#202226] flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-indigo-500">
                    Max Score: {a.maxScore} pts
                  </span>
                  <button
                    onClick={() => handleOpenGrading(a)}
                    className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 rounded-lg font-mono text-xs font-semibold flex items-center gap-1 transition"
                  >
                    <span>Review Submissions</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: GRADING & CODE SUBMISSIONS REVIEW                      */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'grading' && selectedAssignment && (
        <div className="bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 dark:border-[#202226] pb-4">
            <div>
              <div className="text-xs font-mono text-indigo-500 font-semibold">
                Assignment Review
              </div>
              <h3 className="text-lg font-bold font-mono text-neutral-900 dark:text-white">
                {selectedAssignment.title}
              </h3>
            </div>
            <span className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-mono text-xs">
              {submissions.length} Submissions Received
            </span>
          </div>

          {submissionsLoading ? (
            <div className="py-12 text-center text-indigo-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto" />
            </div>
          ) : submissions.length === 0 ? (
            <p className="text-xs font-mono text-neutral-400 text-center py-8">
              No students have submitted solutions for this assignment yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-neutral-100 dark:border-[#202226] text-neutral-400 uppercase text-[10px]">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Language</th>
                    <th className="py-3 px-4">Submitted At</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Grade / Score</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-[#202226]">
                  {submissions.map((sub) => (
                    <tr key={sub._id} className="hover:bg-neutral-50 dark:hover:bg-[#1c1d20]/50">
                      <td className="py-3 px-4 font-bold text-neutral-900 dark:text-white">
                        {sub.student?.fullName || sub.student?.username}
                      </td>
                      <td className="py-3 px-4 uppercase text-emerald-500 font-bold">
                        {sub.language || 'python'}
                      </td>
                      <td className="py-3 px-4 text-neutral-500">
                        {new Date(sub.updatedAt || sub.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            sub.status === 'graded'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-neutral-900 dark:text-white">
                        {sub.status === 'graded' ? `${sub.score} / ${selectedAssignment.maxScore}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setGradingSubmission(sub);
                            setGradeScore(sub.score || selectedAssignment.maxScore);
                            setGradeFeedback(sub.feedback || '');
                          }}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-mono text-xs font-semibold cursor-pointer"
                        >
                          {sub.status === 'graded' ? 'Edit Grade' : 'Grade Code'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: CREATE ASSIGNMENT                                      */}
      {/* ------------------------------------------------------------- */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-[#202226]">
              <h3 className="text-sm font-mono font-bold text-neutral-900 dark:text-white">
                Create Course Assignment
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-3.5 font-mono text-xs">
              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Assignment Title
                </label>
                <input
                  type="text"
                  required
                  value={assignmentForm.title}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                  placeholder="e.g. Lab 3: Dynamic Programming"
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Target Course Section
                </label>
                <select
                  required
                  value={assignmentForm.sectionId}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, sectionId: e.target.value })}
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-indigo-500"
                >
                  {data?.sections?.map((sec) => (
                    <option key={sec._id} value={sec._id}>
                      {sec.name} ({sec.course?.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Description & Instructions
                </label>
                <textarea
                  rows={3}
                  value={assignmentForm.description}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                  placeholder="Provide algorithmic requirements and edge case notes..."
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Max Score
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={assignmentForm.maxScore}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, maxScore: e.target.value })}
                    className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={assignmentForm.dueDate}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })}
                    className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={createLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {createLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Publish Assignment</span>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: CODE SUBMISSION REVIEW & GRADING                       */}
      {/* ------------------------------------------------------------- */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-[#151618] border border-neutral-200 dark:border-[#26272b] rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-[#202226]">
              <div>
                <h3 className="text-sm font-mono font-bold text-neutral-900 dark:text-white">
                  Grading Code Submission — {gradingSubmission.student?.fullName || gradingSubmission.student?.username}
                </h3>
                <p className="text-[11px] font-mono text-neutral-500">
                  {selectedAssignment.title} • Language: {gradingSubmission.language || 'python'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGradingSubmission(null)}
                className="text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Code View */}
            <div>
              <label className="block text-[11px] font-mono text-neutral-500 mb-1">
                Student Submitted Code:
              </label>
              <pre className="p-4 rounded-xl bg-neutral-900 text-emerald-400 font-mono text-xs overflow-x-auto border border-neutral-800 max-h-56">
                <code>{gradingSubmission.code}</code>
              </pre>
            </div>

            {/* Grade Input Form */}
            <form onSubmit={handleSubmitGrade} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-[11px] text-neutral-600 dark:text-neutral-400 mb-1">
                  Score (Out of {selectedAssignment.maxScore} pts)
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedAssignment.maxScore}
                  required
                  value={gradeScore}
                  onChange={(e) => setGradeScore(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-neutral-600 dark:text-neutral-400 mb-1">
                  Faculty Feedback & Code Review Notes
                </label>
                <textarea
                  rows={3}
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  placeholder="Great algorithmic structure. Consider optimizing space complexity..."
                  className="w-full bg-neutral-50 dark:bg-[#1c1d20] border border-neutral-200 dark:border-[#26272b] rounded-xl px-3.5 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGradingSubmission(null)}
                  className="px-4 py-2 rounded-xl bg-neutral-100 dark:bg-[#202226] text-neutral-700 dark:text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={gradingLoading}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {gradingLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Record Grade & Feedback</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
