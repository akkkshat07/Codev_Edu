const express = require('express');
const auth = require('../middleware/auth');
const messageController = require('../controllers/messageController');

const router = express.Router();

// Get unread message count (this route must come BEFORE any route with path parameters)
router.get('/unread', auth.requireAuth, function(req, res) {
  messageController.getUnreadCount(req, res);
});

// Get teacher feedback for specific assignment
router.get('/assignment/:assignmentId', auth.requireAuth, function(req, res) {
  messageController.getAssignmentFeedback(req, res);
});

// Get messages between teacher and student
router.get('/:teacherId/:studentId', function(req, res) {
  messageController.getMessages(req, res);
});

// Send a new message
router.post('/', function(req, res) {
  messageController.sendMessage(req, res);
});

// Mark a message as read
router.put('/:messageId/read', function(req, res) {
  messageController.markAsRead(req, res);
});

module.exports = router;