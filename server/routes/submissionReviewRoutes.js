const express = require('express');
const { requireAuth, requireTeacher } = require('../middleware/auth');
const {
  createOrUpdateReview,
  getReview,
  generateAISuggestions
} = require('../controllers/submissionReviewController');

const router = express.Router();

// All routes require authentication and teacher role
router.use(requireAuth);
router.use(requireTeacher);

// Create or update a review for a submission
router.post('/:sessionId', function(req, res) {
  createOrUpdateReview(req, res);
});

// Get a review for a submission
router.get('/:sessionId', function(req, res) {
  getReview(req, res);
});

// Generate AI suggestions for student code
router.post('/:sessionId/ai-suggestions', function(req, res) {
  generateAISuggestions(req, res);
});

module.exports = router;