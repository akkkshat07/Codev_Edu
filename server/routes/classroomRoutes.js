const express = require('express');
const router = express.Router();

const {
  createClassroom,
  getTeacherClassrooms,
  getStudentClassrooms,
  joinClassroom,
  getClassroom,
  updateClassroom,
  removeStudent,
  getClassroomActivity,
  leaveClassroom
} = require('../controllers/classroomController');

const { getClassroomSubmissions } = require('../controllers/assignmentController');

const { requireAuth, requireTeacher, requireStudent } = require('../middleware/auth');
const { validateClassroom, handleValidationErrors } = require('../middleware/validation');

// Teacher routes
router.post('/', requireAuth, requireTeacher, validateClassroom, handleValidationErrors, createClassroom);
router.get('/', requireAuth, requireTeacher, getTeacherClassrooms);
router.get('/:id/activity', requireAuth, requireTeacher, getClassroomActivity);
router.get('/:id/submissions', requireAuth, requireTeacher, getClassroomSubmissions);
router.put('/:id', requireAuth, requireTeacher, updateClassroom);
router.delete('/:id/students/:studentId', requireAuth, requireTeacher, removeStudent);

// Student routes
router.get('/student', requireAuth, requireStudent, getStudentClassrooms);
router.post('/join', requireAuth, requireStudent, joinClassroom);
router.post('/:id/leave', requireAuth, requireStudent, leaveClassroom);

// Shared routes (teacher and student)
router.get('/:id', requireAuth, getClassroom);

module.exports = router;
