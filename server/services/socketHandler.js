const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');
const Classroom = require('../models/Classroom');

// Store active connections
const activeConnections = new Map();
const classroomRooms = new Map();

const socketHandler = (io) => {
  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔗 User connected: ${socket.user.name} (${socket.user.role})`);
    
    // Store connection
    activeConnections.set(socket.id, {
      userId: socket.user._id,
      userRole: socket.user.role,
      userName: socket.user.name,
      socketId: socket.id
    });

    // Join classroom room
    socket.on('join-classroom', async (data) => {
      try {
        const { classroomId } = data;
        
        // Verify user has access to classroom
        const classroom = await Classroom.findById(classroomId);
        if (!classroom) {
          socket.emit('error', { message: 'Classroom not found' });
          return;
        }

        let hasAccess = false;
        if (socket.user.role === 'teacher' && classroom.teacher.toString() === socket.user._id.toString()) {
          hasAccess = true;
        } else if (socket.user.role === 'student') {
          const isEnrolled = classroom.students.some(
            s => s.student.toString() === socket.user._id.toString() && s.isActive
          );
          hasAccess = isEnrolled;
        }

        if (!hasAccess) {
          socket.emit('error', { message: 'Access denied to classroom' });
          return;
        }

        // Join room
        socket.join(classroomId);
        
        // Track classroom membership
        if (!classroomRooms.has(classroomId)) {
          classroomRooms.set(classroomId, new Set());
        }
        classroomRooms.get(classroomId).add(socket.id);

        // Notify others in classroom
        socket.to(classroomId).emit('user-joined', {
          userId: socket.user._id,
          userName: socket.user.name,
          userRole: socket.user.role
        });

        // Send current classroom status to new joiner
        const roomSockets = await io.in(classroomId).fetchSockets();
        const activeUsers = roomSockets.map(s => ({
          userId: s.user._id,
          userName: s.user.name,
          userRole: s.user.role
        }));

        socket.emit('classroom-status', { activeUsers });
        
        console.log(`📚 ${socket.user.name} joined classroom ${classroomId}`);
      } catch (error) {
        console.error('Join classroom error:', error);
        socket.emit('error', { message: 'Failed to join classroom' });
      }
    });

    // Handle code changes from students
    socket.on('code-change', async (data) => {
      try {
        const { sessionId, code, classroomId, assignmentId } = data;
        
        if (socket.user.role !== 'student') {
          socket.emit('error', { message: 'Only students can send code changes' });
          return;
        }

        // Update session in database
        const session = await Session.findById(sessionId)
          .populate('assignment', 'language classroom');
        
        if (session && session.student.toString() === socket.user._id.toString()) {
          session.code = code;
          session.logActivity('code_change', { 
            codeLength: code.length,
            timestamp: Date.now()
          });
          await session.save();

          // Get the classroom ID from the session if not provided in the data
          const targetClassroomId = classroomId || (session.assignment?.classroom?.toString());
          
          if (targetClassroomId) {
            // Broadcast to teachers in the classroom
            socket.to(targetClassroomId).emit('student-code-update', {
              studentId: socket.user._id,
              studentName: socket.user.name,
              sessionId: sessionId,
              code: code,
              language: session.assignment?.language || 'javascript',
              lastActivity: session.lastActivity,
              strugglingIndicators: session.strugglingIndicators
            });
          }
        }
      } catch (error) {
        console.error('Code change error:', error);
        socket.emit('error', { message: 'Failed to update code' });
      }
    });

    // Handle teacher observation requests
    socket.on('start-observation', async (data) => {
      try {
        const { sessionId, studentId } = data;
        
        if (socket.user.role !== 'teacher') {
          socket.emit('error', { message: 'Only teachers can start observations' });
          return;
        }

        const session = await Session.findById(sessionId);
        if (session) {
          session.startObservation(socket.user._id);
          await session.save();

          // Notify student
          const studentSockets = await io.in(session.classroom.toString()).fetchSockets();
          const studentSocket = studentSockets.find(s => s.user._id.toString() === studentId);
          
          if (studentSocket) {
            studentSocket.emit('observation-started', {
              teacherId: socket.user._id,
              teacherName: socket.user.name
            });
          }

          socket.emit('observation-started', {
            sessionId: sessionId,
            studentId: studentId
          });
          
          // Join a specific room for this session's live coding
          const liveCodingRoom = `livecode-${sessionId}`;
          socket.join(liveCodingRoom);
          
          // Request the current code from student
          if (studentSocket) {
            studentSocket.emit('request-current-code', { sessionId });
          }
        }
      } catch (error) {
        console.error('Start observation error:', error);
        socket.emit('error', { message: 'Failed to start observation' });
      }
    });

    // Handle teacher assistance mode
    socket.on('start-assistance', async (data) => {
      try {
        const { sessionId, studentId } = data;
        
        if (socket.user.role !== 'teacher') {
          socket.emit('error', { message: 'Only teachers can provide assistance' });
          return;
        }

        // Notify student that teacher wants to assist
        const session = await Session.findById(sessionId);
        if (session) {
          const studentSockets = await io.in(session.classroom.toString()).fetchSockets();
          const studentSocket = studentSockets.find(s => s.user._id.toString() === studentId);
          
          if (studentSocket) {
            studentSocket.emit('assistance-request', {
              teacherId: socket.user._id,
              teacherName: socket.user.name,
              sessionId: sessionId
            });
          }
        }
      } catch (error) {
        console.error('Start assistance error:', error);
        socket.emit('error', { message: 'Failed to start assistance' });
      }
    });

    // Handle student help requests
    socket.on('request-help', async (data) => {
      try {
        const { sessionId, classroomId, message } = data;
        
        if (socket.user.role !== 'student') {
          socket.emit('error', { message: 'Only students can request help' });
          return;
        }

        // Update session
        const session = await Session.findById(sessionId);
        if (session) {
          session.logActivity('help_request', { message, timestamp: Date.now() });
          await session.save();
        }

        // Notify teachers in classroom
        socket.to(classroomId).emit('help-requested', {
          studentId: socket.user._id,
          studentName: socket.user.name,
          sessionId: sessionId,
          message: message,
          timestamp: Date.now()
        });

        socket.emit('help-request-sent', { message: 'Help request sent to teacher' });
      } catch (error) {
        console.error('Request help error:', error);
        socket.emit('error', { message: 'Failed to send help request' });
      }
    });

    // Handle real-time code updates from students
    socket.on('code-update', async (data) => {
      try {
        const { sessionId, code, cursor } = data;
        
        if (!sessionId || code === undefined) {
          return;
        }
        
        // Broadcast code update to all teachers observing this session
        const liveCodingRoom = `livecode-${sessionId}`;
        socket.to(liveCodingRoom).emit('student-code-update', {
          sessionId,
          code,
          cursor,
          studentId: socket.user._id,
          timestamp: Date.now()
        });
        
        // Save code to session at intervals (handled on client side for throttling)
        if (data.saveToSession === true) {
          const session = await Session.findById(sessionId);
          if (session) {
            session.code = code;
            session.lastModified = new Date();
            await session.save();
          }
        }
      } catch (error) {
        console.error('Code update error:', error);
      }
    });
    
    // Handle student responding to code request
    socket.on('current-code-response', (data) => {
      try {
        const { sessionId, code, cursor } = data;
        const liveCodingRoom = `livecode-${sessionId}`;
        
        socket.to(liveCodingRoom).emit('student-code-update', {
          sessionId,
          code,
          cursor,
          studentId: socket.user._id,
          timestamp: Date.now(),
          isInitialCode: true
        });
      } catch (error) {
        console.error('Current code response error:', error);
      }
    });

    // Handle test execution
    socket.on('run-tests', async (data) => {
      try {
        const { sessionId, code } = data;
        
        if (socket.user.role !== 'student') {
          socket.emit('error', { message: 'Only students can run tests' });
          return;
        }

        // Update session
        const session = await Session.findById(sessionId).populate('assignment');
        if (session) {
          session.logActivity('run_test', { codeLength: code.length });
          
          // Here you would integrate with a code execution service
          // For now, we'll simulate test results
          const testResults = simulateTestExecution(code, session.assignment.testCases);
          
          session.submission.testResults = testResults;
          await session.save();

          socket.emit('test-results', {
            sessionId: sessionId,
            results: testResults,
            allPassed: testResults.every(r => r.passed)
          });

          // Notify teacher about test run
          socket.to(session.classroom.toString()).emit('student-test-run', {
            studentId: socket.user._id,
            studentName: socket.user.name,
            sessionId: sessionId,
            passed: testResults.filter(r => r.passed).length,
            total: testResults.length
          });
        }
      } catch (error) {
        console.error('Run tests error:', error);
        socket.emit('error', { message: 'Failed to run tests' });
      }
    });

    // Handle assignment submission
    socket.on('submit-assignment', async (data) => {
      try {
        const { sessionId, code } = data;
        
        if (socket.user.role !== 'student') {
          socket.emit('error', { message: 'Only students can submit assignments' });
          return;
        }

        const session = await Session.findById(sessionId);
        if (session && !session.submission.isSubmitted) {
          session.submission.isSubmitted = true;
          session.submission.submittedAt = Date.now();
          session.submission.submittedCode = code;
          session.status = 'submitted';
          
          await session.save();

          socket.emit('submission-confirmed', {
            sessionId: sessionId,
            submittedAt: session.submission.submittedAt
          });

          // Notify teacher
          socket.to(session.classroom.toString()).emit('assignment-submitted', {
            studentId: socket.user._id,
            studentName: socket.user.name,
            sessionId: sessionId,
            submittedAt: session.submission.submittedAt
          });
        }
      } catch (error) {
        console.error('Submit assignment error:', error);
        socket.emit('error', { message: 'Failed to submit assignment' });
      }
    });
    
    // Handle private messaging
    socket.on('private-message', async (data) => {
      try {
        const { recipientId, message } = data;
        
        if (!recipientId || !message) {
          socket.emit('error', { message: 'Recipient ID and message content are required' });
          return;
        }

        // Find recipient user
        const recipient = await User.findById(recipientId);
        if (!recipient) {
          socket.emit('error', { message: 'Recipient not found' });
          return;
        }

        // Create a new message in the database
        const Message = require('../models/Message');
        const newMessage = new Message({
          from: socket.user._id,
          to: recipientId,
          content: message,
          timestamp: new Date(),
          read: false
        });
        
        await newMessage.save();
        
        // Find recipient's socket if they're online
        const recipientSocketIds = [];
        activeConnections.forEach((connection, socketId) => {
          if (connection.userId.toString() === recipientId.toString()) {
            recipientSocketIds.push(socketId);
          }
        });
        
        // Emit message to recipient if they're online
        recipientSocketIds.forEach(socketId => {
          io.to(socketId).emit('new-message', {
            id: newMessage._id,
            from: {
              id: socket.user._id,
              name: socket.user.name,
              role: socket.user.role
            },
            content: message,
            timestamp: newMessage.timestamp
          });
        });
        
        // Send confirmation to sender
        socket.emit('message-sent', {
          id: newMessage._id,
          to: recipientId,
          content: message,
          timestamp: newMessage.timestamp
        });
        
        console.log(`💬 Message sent from ${socket.user.name} to User ${recipientId}`);
      } catch (error) {
        console.error('Private message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle message read status
    socket.on('mark-message-read', async (data) => {
      try {
        const { messageId } = data;
        
        if (!messageId) {
          socket.emit('error', { message: 'Message ID is required' });
          return;
        }

        // Find the message
        const Message = require('../models/Message');
        const message = await Message.findById(messageId);
        
        if (!message) {
          socket.emit('error', { message: 'Message not found' });
          return;
        }

        // Verify the recipient is marking it as read
        if (message.to.toString() !== socket.user._id.toString()) {
          socket.emit('error', { message: 'Not authorized to mark this message as read' });
          return;
        }

        // Update the message
        message.read = true;
        await message.save();
        
        // Notify sender if they're online
        activeConnections.forEach((connection, socketId) => {
          if (connection.userId.toString() === message.from.toString()) {
            io.to(socketId).emit('message-read', {
              id: message._id,
              readAt: new Date()
            });
          }
        });
        
        socket.emit('message-marked-read', { id: message._id });
      } catch (error) {
        console.error('Mark message read error:', error);
        socket.emit('error', { message: 'Failed to mark message as read' });
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.user.name}`);
      
      // Remove from active connections
      activeConnections.delete(socket.id);
      
      // Remove from classroom rooms
      for (const [classroomId, sockets] of classroomRooms.entries()) {
        if (sockets.has(socket.id)) {
          sockets.delete(socket.id);
          
          // Notify others in classroom
          socket.to(classroomId).emit('user-left', {
            userId: socket.user._id,
            userName: socket.user.name,
            userRole: socket.user.role
          });
          
          // Clean up empty rooms
          if (sockets.size === 0) {
            classroomRooms.delete(classroomId);
          }
        }
      }
    });
  });
};

// Simulate test execution (replace with actual code execution service)
const simulateTestExecution = (code, testCases) => {
  return testCases.map(testCase => {
    // Simple simulation - in reality, you'd execute the code safely
    const passed = Math.random() > 0.3; // 70% pass rate for simulation
    
    return {
      testCaseId: testCase._id,
      passed: passed,
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      actualOutput: passed ? testCase.expectedOutput : 'Simulated error output',
      error: passed ? null : 'Simulated execution error',
      executionTime: Math.floor(Math.random() * 100) + 10 // 10-110ms
    };
  });
};

module.exports = socketHandler;
