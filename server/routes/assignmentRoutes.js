const express = require('express');
const router = express.Router();

const {
  createAssignment,
  getClassroomAssignments,
  getAssignment,
  updateAssignment,
  deleteAssignment,
  togglePublishAssignment,
  getAssignmentSubmissions,
  submitAssignment,
  getMySubmission,
  createOrGetSession
} = require('../controllers/assignmentController');

const { requireAuth, requireTeacher } = require('../middleware/auth');
const { validateAssignment, handleValidationErrors } = require('../middleware/validation');

// Assignment routes
router.post('/', requireAuth, requireTeacher, validateAssignment, handleValidationErrors, createAssignment);
router.get('/classroom/:classroomId', requireAuth, getClassroomAssignments);
router.get('/:id', requireAuth, getAssignment);
router.put('/:id', requireAuth, requireTeacher, updateAssignment);
router.delete('/:id', requireAuth, requireTeacher, deleteAssignment);
router.patch('/:id/publish', requireAuth, requireTeacher, togglePublishAssignment);
router.get('/:id/submissions', requireAuth, requireTeacher, getAssignmentSubmissions);

// Submission routes
router.post('/:id/submit', requireAuth, submitAssignment);
router.get('/:id/my-submission', requireAuth, getMySubmission);

// Session routes
router.post('/:id/session', requireAuth, createOrGetSession);

module.exports = router;
