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
        const session = await Session.findById(sessionId);
        if (session && session.student.toString() === socket.user._id.toString()) {
          session.code = code;
          session.logActivity('code_change', { 
            codeLength: code.length,
            timestamp: Date.now()
          });
          await session.save();

          // Broadcast to teachers in the classroom
          socket.to(classroomId).emit('student-code-update', {
            studentId: socket.user._id,
            studentName: socket.user.name,
            sessionId: sessionId,
            code: code,
            lastActivity: session.lastActivity,
            strugglingIndicators: session.strugglingIndicators
          });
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
