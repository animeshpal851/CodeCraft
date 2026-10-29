import axios from 'axios';

const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) {
    const cleanUrl = envUrl.replace(/\/+$/, '');
    return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
  }
  return 'http://localhost:5000/api';
};

const API = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true, // Send and receive HttpOnly session cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('codecraft_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (localStorage.getItem('codecraft_token')) {
        localStorage.removeItem('codecraft_token');
        localStorage.removeItem('codecraft_user');
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('codecraft_auth_expired'));
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  signup: (data) => API.post('/auth/signup', data),
  login: (data) => API.post('/auth/login', data),
  logout: () => API.post('/auth/logout'),
  forgotPassword: (data) => API.post('/auth/forgot-password', data),
  resetPassword: (data) => API.post('/auth/reset-password', data),
  verifyEmail: (data) => API.post('/auth/verify-email', data),
  resendVerification: (data) => API.post('/auth/resend-verification', data),
  getMe: () => API.get('/auth/me'),
  completeFirstLogin: () => API.post('/auth/complete-first-login'),
};

export const teacherAPI = {
  getDashboard: () => API.get('/teacher/dashboard'),
  getSections: () => API.get('/teacher/sections'),
  getSection: (id) => API.get(`/teacher/sections/${id}`),
  createAssignment: (data) => API.post('/teacher/assignments', data),
  getAssignments: () => API.get('/teacher/assignments'),
  getAssignmentSubmissions: (id) => API.get(`/teacher/assignments/${id}/submissions`),
  gradeSubmission: (id, data) => API.put(`/teacher/submissions/${id}/grade`, data),
};

export const studentAPI = {
  getSections: () => API.get('/student/sections'),
  getAssignments: () => API.get('/student/assignments'),
  submitAssignment: (id, data) => API.post(`/student/assignments/${id}/submit`, data),
};

export const challengesAPI = {
  getAll: (params) => API.get('/challenges', { params }),
  getOne: (idOrSlug) => API.get(`/challenges/${idOrSlug}`),
  getDaily: () => API.get('/challenges/daily/today'),
  getStats: () => API.get('/challenges/stats'),
  submit: (id, data) => API.post(`/challenges/${id}/submit`, data),
  create: (data) => API.post('/admin/challenges', data),
  update: (id, data) => API.put(`/admin/challenges/${id}`, data),
  delete: (id) => API.delete(`/admin/challenges/${id}`),
};

export const questsAPI = {
  getAll: (params) => API.get('/quests', { params }),
  getOne: (idOrSlug) => API.get(`/quests/${idOrSlug}`),
  getDailyChallenge: () => API.get('/quests/daily/today'),
  useStreakFreeze: () => API.post('/quests/daily/use-freeze'),
  getUnderstandThenSolve: () => API.get('/quests/understand-then-solve'),
};

export const dailyBattleAPI = {
  getToday: () => API.get('/daily-battle/today'),
  start: (battleId) => API.post('/daily-battle/start', { battleId }),
  submit: (data) => API.post('/daily-battle/submit', data),
};

export const dailyChallengeAPI = {
  getToday: (params) => API.get('/daily-challenge/today', { params }),
  start: (dailyChallengeId) => API.post('/daily-challenge/start', { dailyChallengeId }),
  submit: (data) => API.post('/daily-challenge/submit', data),
};

export const submissionsAPI = {
  run: (data) => API.post('/submissions/run', data),
  submit: (data) => API.post('/submissions/submit', data),
  getUserSubmissions: (params) => API.get('/submissions', { params }),
  getOne: (id) => API.get(`/submissions/${id}`),
};

export const usersAPI = {
  getProfile: () => API.get('/users/profile'),
  getProgress: () => API.get('/users/progress'),
  getAchievements: () => API.get('/users/achievements'),
  updateLanguage: (language) => API.put('/users/language', { language }),
  getLanguageProgress: () => API.get('/users/language-progress'),
  saveOnboarding: (data) => API.put('/users/onboarding', data),
};

export const questionsAPI = {
  getAll: (params) => API.get('/questions', { params }),
  getOne: (idOrSlug) => API.get(`/questions/${idOrSlug}`),
  getByTopic: (topicName) => API.get(`/questions/topic/${topicName}`),
};

export const roadmapAPI = {
  get: (language) => API.get(`/roadmap${language ? `/${encodeURIComponent(language)}` : ''}`),
  getTopic: (topicId, language) => API.get(`/roadmap/topic/${topicId}`, { params: { language } }),
  submitQuickCheck: (topicId, data) => API.post(`/roadmap/topic/${topicId}/quick-check`, data),
  submitTryIt: (topicId, data) => API.post(`/roadmap/topic/${topicId}/try-it`, data),
  submitTopicChallenge: (topicId, data) => API.post(`/roadmap/topic/${topicId}/challenge`, data),
  completeTopic: (topicId, data) => API.post(`/roadmap/topic/${topicId}/complete`, data),
};

export const progressAPI = {
  getAnalytics: () => API.get('/progress/analytics'),
  setLanguage: (language) => API.put('/progress/language', { language }),
};

export const missionsAPI = {
  getToday: () => API.get('/missions/today'),
};

export const adminAPI = {
  getStats: () => API.get('/admin/stats'),
  getUsers: () => API.get('/admin/users'),
  toggleStatus: (id) => API.put(`/admin/users/${id}/status`),
  toggleRole: (id, role) => API.put(`/admin/users/${id}/role`, { role }),
  getTeachers: () => API.get('/admin/teachers'),
  provisionTeacher: (data) => API.post('/admin/teachers/provision', data),
  approveTeacher: (id) => API.put(`/admin/teachers/${id}/approve`),
  getCourses: () => API.get('/admin/courses'),
  createCourse: (data) => API.post('/admin/courses', data),
  getSections: () => API.get('/admin/sections'),
  createSection: (data) => API.post('/admin/sections', data),
  assignTeacher: (sectionId, teacherId) => API.post(`/admin/sections/${sectionId}/assign-teacher`, { teacherId }),
  enrollStudents: (sectionId, studentIds) => API.post(`/admin/sections/${sectionId}/enroll`, { studentIds }),
  getSubmissions: (params) => API.get('/admin/submissions', { params }),
  createQuest: (data) => API.post('/admin/quests', data),
  deleteQuest: (id) => API.delete(`/admin/quests/${id}`),
  createDailyBattle: (data) => API.post('/admin/daily-battles', data),
};

export default API;
