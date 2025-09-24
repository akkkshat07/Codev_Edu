const express = require('express');
const router = express.Router();
const { requireAuth, requireStudent } = require('../middleware/auth');
const sessionController = require('../controllers/sessionController');

// Get session details
router.get('/:id', requireAuth, sessionController.getSession);

// Update session code
router.put('/:id', requireAuth, requireStudent, sessionController.updateSession);

// Submit assignment
router.post('/:id/submit', requireAuth, requireStudent, sessionController.submitSession);

// Run tests
router.post('/:id/test', requireAuth, requireStudent, sessionController.runTests);

// Execute code
router.post('/:id/execute', requireAuth, requireStudent, sessionController.executeCode);

module.exports = router;