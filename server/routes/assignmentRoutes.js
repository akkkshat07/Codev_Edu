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
  createOrGetSession,
  acceptSubmission,
  rejectSubmission,
  requestRevision,
  getSubmissionReview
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

// Submission review routes (Teacher only)
router.post('/:id/submissions/:submissionId/accept', requireAuth, requireTeacher, acceptSubmission);
router.post('/:id/submissions/:submissionId/reject', requireAuth, requireTeacher, rejectSubmission);
router.post('/:id/submissions/:submissionId/revision', requireAuth, requireTeacher, requestRevision);
router.get('/:id/submissions/:submissionId/review', requireAuth, getSubmissionReview);

// Session routes
router.post('/:id/session', requireAuth, createOrGetSession);

module.exports = router;
