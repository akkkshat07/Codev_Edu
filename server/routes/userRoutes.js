const express = require('express');
const auth = require('../middleware/auth');
const userController = require('../controllers/userController');

const router = express.Router();

// Get all students associated with a teacher
router.get('/teacher/:teacherId/students', function(req, res) {
  userController.getStudentsByTeacher(req, res);
});

// Get all students in a specific classroom
router.get('/classroom/:classroomId/students', function(req, res) {
  userController.getClassroomStudents(req, res);
});

module.exports = router;