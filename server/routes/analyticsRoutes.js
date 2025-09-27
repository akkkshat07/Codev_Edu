const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validation');

// Student-specific routes
router.get('/my-progress/:classroomId', 
  auth.authenticateToken,
  auth.requireStudent, 
  analyticsController.getMyProgress
);

// Teacher-only routes - using individual middleware for each route
router.get('/classroom/:classroomId', 
  auth.authenticateToken,
  auth.requireTeacher, 
  analyticsController.getClassroomAnalytics
);

router.get('/classroom/:classroomId/student/:studentId', 
  auth.authenticateToken,
  auth.requireTeacher, 
  analyticsController.getStudentAnalytics
);

router.get('/classroom/:classroomId/submissions', 
  auth.authenticateToken,
  auth.requireTeacher, 
  analyticsController.getSubmissionAnalytics
);

router.get('/classroom/:classroomId/performance', 
  auth.authenticateToken,
  auth.requireTeacher, 
  analyticsController.getPerformanceAnalytics
);

router.get('/classroom/:classroomId/recommendations', 
  auth.authenticateToken,
  auth.requireTeacher, 
  analyticsController.getTeachingRecommendations
);

router.get('/classroom/:classroomId/student/:studentId/recommendations', 
  auth.authenticateToken,
  auth.requireTeacher, 
  analyticsController.getStudentRecommendations
);

module.exports = router;