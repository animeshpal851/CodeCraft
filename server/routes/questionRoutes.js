const express = require('express');
const router = express.Router();
const {
  getQuestions,
  getQuestionById,
  getNextQuestion,
  getQuestionsByTopic,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/questionController');
const { protect, optionalAuth, requireAdmin } = require('../middleware/auth');

router.route('/')
  .get(optionalAuth, getQuestions)
  .post(protect, requireAdmin, createQuestion);

router.route('/topic/:topicName')
  .get(optionalAuth, getQuestionsByTopic);

router.route('/:id/next')
  .get(optionalAuth, getNextQuestion);

router.route('/:id')
  .get(optionalAuth, getQuestionById)
  .put(protect, requireAdmin, updateQuestion)
  .delete(protect, requireAdmin, deleteQuestion);

module.exports = router;
