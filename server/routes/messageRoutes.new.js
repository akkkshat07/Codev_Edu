const express = require('express');
const { check } = require('express-validator');
const auth = require('../middleware/auth');
const messageController = require('../controllers/messageController');

const router = express.Router();

// Get unread message count (this route must come BEFORE any route with path parameters)
router.get('/unread', auth, messageController.getUnreadCount);

// Get messages between teacher and student
router.get('/:teacherId/:studentId', auth, [
  check('teacherId', 'Teacher ID is required').notEmpty(),
  check('studentId', 'Student ID is required').notEmpty()
], messageController.getMessages);

// Send a new message
router.post('/', auth, [
  check('from', 'Sender ID is required').notEmpty(),
  check('to', 'Recipient ID is required').notEmpty(),
  check('content', 'Message content is required').notEmpty()
], messageController.sendMessage);

module.exports = router;