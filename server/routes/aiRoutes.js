const express = require('express');
const router = express.Router();

const {
  findBug,
  explainCode,
  suggestImprovement,
  askQuestion,
  getHint,
  getStatus,
  validateApiKey
} = require('../controllers/aiController');

const { requireAuth, requireStudent } = require('../middleware/auth');
const { validateAIRequest, handleValidationErrors } = require('../middleware/validation');

// AI assistance routes (Student only)
router.post('/find-bug', requireAuth, requireStudent, validateAIRequest, handleValidationErrors, findBug);
router.post('/explain', requireAuth, requireStudent, validateAIRequest, handleValidationErrors, explainCode);
router.post('/improve', requireAuth, requireStudent, validateAIRequest, handleValidationErrors, suggestImprovement);
router.post('/ask', requireAuth, requireStudent, askQuestion);
router.post('/hint', requireAuth, requireStudent, getHint);

// Status check (Any authenticated user)
router.get('/status', requireAuth, getStatus);

// Validate API key (Any authenticated user)
router.get('/validate-key', requireAuth, validateApiKey);

module.exports = router;
