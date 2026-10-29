const express = require('express');
const router = express.Router();
const {
  getMyEnrolledSections,
  getMyAssignments,
  submitAssignment,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('student', 'admin'));

router.get('/sections', getMyEnrolledSections);
router.get('/assignments', getMyAssignments);
router.post('/assignments/:id/submit', submitAssignment);

module.exports = router;
