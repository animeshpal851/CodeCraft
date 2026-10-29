const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllUsers,
  toggleUserStatus,
  toggleUserRole,
  getTeachers,
  provisionTeacher,
  approveTeacher,
  getCourses,
  createCourse,
  getSections,
  createSection,
  assignTeacherToSection,
  enrollStudentsToSection,
  getAllSubmissions,
  createQuest,
  deleteQuest,
  createDailyBattle,
} = require('../controllers/adminController');
const {
  createChallenge,
  updateChallenge,
  deleteChallenge,
} = require('../controllers/challengeController');
const { protect, requireAdmin } = require('../middleware/auth');

router.use(protect);
router.use(requireAdmin);

// Analytics & Dashboard
router.get('/stats', getAdminStats);

// User & Account Management (Revocation, Roles)
router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.put('/users/:id/role', toggleUserRole);

// Faculty & Teacher Management
router.get('/teachers', getTeachers);
router.post('/teachers/provision', provisionTeacher);
router.put('/teachers/:id/approve', approveTeacher);

// University Courses & Sections
router.get('/courses', getCourses);
router.post('/courses', createCourse);
router.get('/sections', getSections);
router.post('/sections', createSection);
router.post('/sections/:id/assign-teacher', assignTeacherToSection);
router.post('/sections/:id/enroll', enrollStudentsToSection);

// Challenges admin endpoints
router.post('/challenges', createChallenge);
router.put('/challenges/:id', updateChallenge);
router.delete('/challenges/:id', deleteChallenge);

// Quests admin endpoints
router.post('/quests', createQuest);
router.delete('/quests/:id', deleteQuest);

// Daily Battles admin endpoints
router.post('/daily-battles', createDailyBattle);

// Submissions
router.get('/submissions', getAllSubmissions);

module.exports = router;
