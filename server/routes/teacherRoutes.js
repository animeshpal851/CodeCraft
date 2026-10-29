const express = require('express');
const router = express.Router();
const {
  getTeacherDashboard,
  getMySections,
  getSectionDetail,
  createAssignment,
  getTeacherAssignments,
  getAssignmentSubmissions,
  gradeSubmission,
} = require('../controllers/teacherController');
const { protect, authorize } = require('../middleware/auth');

// All teacher routes require authentication and teacher or admin role
router.use(protect);
router.use(authorize('teacher', 'admin'));

router.get('/dashboard', getTeacherDashboard);
router.get('/sections', getMySections);
router.get('/sections/:id', getSectionDetail);
router.post('/assignments', createAssignment);
router.get('/assignments', getTeacherAssignments);
router.get('/assignments/:id/submissions', getAssignmentSubmissions);
router.put('/submissions/:id/grade', gradeSubmission);

module.exports = router;
