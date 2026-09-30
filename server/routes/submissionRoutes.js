const express = require('express');
const router = express.Router();
const {
  submitSolution,
  runSubmission,
  runCode,
  submitCode,
  getSubmissions,
  getSubmissionById,
} = require('../controllers/submissionController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/run', runSubmission);
router.post('/submit', submitSolution);
router.post('/submit-solution', submitSolution);
router.post('/', runSubmission);
router.get('/', getSubmissions);
router.get('/:id', getSubmissionById);

module.exports = router;
