const Message = require('../models/Message');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Get messages between two users
const getMessages = async (req, res) => {
  try {
    const { teacherId, studentId } = req.params;
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    // Validate that both users exist
    const teacherExists = await User.findById(teacherId).select('_id role');
    const studentExists = await User.findById(studentId).select('_id role');
    
    if (!teacherExists || teacherExists.role !== 'teacher') {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    if (!studentExists || studentExists.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    // Find all messages between the two users
    const messages = await Message.find({
      $or: [
        { from: teacherId, to: studentId },
        { from: studentId, to: teacherId }
      ]
    })
    .sort({ timestamp: 1 })
    .populate('from', 'name email role')
    .populate('to', 'name email role');
    
    return res.status(200).json({
      success: true,
      data: messages
    });
    
  } catch (error) {
    console.error('Error in getMessages:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Send a new message
const sendMessage = async (req, res) => {
  try {
    const { from, to, content } = req.body;
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    // Validate that both users exist
    const fromUser = await User.findById(from).select('_id role');
    const toUser = await User.findById(to).select('_id role');
    
    if (!fromUser) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found'
      });
    }
    
    if (!toUser) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found'
      });
    }
    
    // Create the new message
    const newMessage = new Message({
      from,
      to,
      content,
      timestamp: new Date(),
      read: false
    });
    
    await newMessage.save();
    
    // Populate the user info for the response
    const populatedMessage = await Message.findById(newMessage._id)
      .populate('from', 'name email role')
      .populate('to', 'name email role');
    
    return res.status(201).json({
      success: true,
      data: populatedMessage
    });
    
  } catch (error) {
    console.error('Error in sendMessage:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get unread message count for a user
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const count = await Message.countDocuments({
      to: userId,
      read: false
    });
    
    return res.status(200).json({
      success: true,
      data: { unreadCount: count }
    });
    
  } catch (error) {
    console.error('Error in getUnreadCount:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Mark a message as read
const markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await Message.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }
    
    // Check if the current user is the recipient
    if (message.to.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to mark this message as read'
      });
    }
    
    message.read = true;
    await message.save();
    
    return res.status(200).json({
      success: true,
      data: message
    });
    
  } catch (error) {
    console.error('Error in markAsRead:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get teacher feedback for a specific assignment
const getAssignmentFeedback = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const studentId = req.user.id;
    
    // Verify the current user is a student
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can access assignment feedback'
      });
    }
    
    // Find all teachers who have sent feedback to this student
    // We'll look for messages from teachers to this student
    // For now, we'll get all messages from teachers to this student
    // In a more complex system, you'd link messages to specific assignments
    const messages = await Message.find({
      to: studentId,
      // We'll add assignment context in the message content or metadata later
    })
    .populate('from', 'name email role')
    .populate('to', 'name email role')
    .sort({ timestamp: -1 });
    
    // Filter messages from teachers only
    const teacherFeedback = messages.filter(message => 
      message.from.role === 'teacher'
    ).map(message => ({
      ...message.toObject(),
      isFromTeacher: true,
      fromName: message.from.name,
      createdAt: message.timestamp
    }));
    
    return res.status(200).json({
      success: true,
      data: teacherFeedback
    });
    
  } catch (error) {
    console.error('Error in getAssignmentFeedback:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  getUnreadCount,
  markAsRead,
  getAssignmentFeedback
};