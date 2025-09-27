import React, { createContext, useContext, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const socket = useRef(null);
  const listeners = useRef(new Map());

  useEffect(() => {
    if (isAuthenticated && user) {
      // Initialize socket connection
      const token = localStorage.getItem('token');
      
      // Remove '/api' from the socket connection URL
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const socketUrl = apiUrl.endsWith('/api') ? apiUrl.slice(0, -4) : apiUrl;
      
      socket.current = io(socketUrl, {
        auth: {
          token,
        },
        transports: ['websocket', 'polling'],
      });

      // Connection event handlers
      socket.current.on('connect', () => {
        console.log('🔗 Connected to server');
      });

      socket.current.on('disconnect', () => {
        console.log('🔌 Disconnected from server');
      });

      socket.current.on('connect_error', (error) => {
        console.error('Connection error:', error);
        toast.error('Connection failed. Please refresh the page.');
      });

      // Global event handlers
      socket.current.on('error', (data) => {
        toast.error(data.message || 'An error occurred');
      });

      socket.current.on('user-joined', (data) => {
        if (user.role === 'teacher') {
          toast.success(`${data.userName} joined the classroom`);
        }
      });

      socket.current.on('user-left', (data) => {
        if (user.role === 'teacher') {
          toast(`${data.userName} left the classroom`, {
            icon: '👋',
          });
        }
      });
      
      // Live coding event handlers for students
      socket.current.on('request-current-code', (data) => {
        if (user.role === 'student') {
          const { sessionId } = data;
          // Event gets handled by the StudentWorkspacePage component
          if (listeners.current.has('request-current-code')) {
            const handlers = listeners.current.get('request-current-code');
            handlers.forEach(handler => handler(data));
          }
        }
      });

      // Student-specific events
      if (user.role === 'student') {
        socket.current.on('observation-started', (data) => {
          toast(`${data.teacherName} is observing your work`, {
            icon: '👁️',
            duration: 3000,
          });
        });

        socket.current.on('assistance-request', (data) => {
          // Show modal or notification for teacher assistance request
          console.log('Teacher wants to assist:', data);
        });

        socket.current.on('test-results', (data) => {
          const { results, allPassed } = data;
          if (allPassed) {
            toast.success('All tests passed! 🎉');
          } else {
            const passedCount = results.filter(r => r.passed).length;
            toast.error(`${passedCount}/${results.length} tests passed`);
          }
        });

        socket.current.on('submission-confirmed', (data) => {
          toast.success('Assignment submitted successfully! ✅');
        });
      }

      // Messaging events
      socket.current.on('new-message', (data) => {
        toast(`New message from ${data.from.name}`, {
          icon: '💬',
          duration: 4000,
        });
      });

      socket.current.on('message-sent', (data) => {
        // Handle message sent confirmation - nothing to do here as the UI will handle this
      });

      socket.current.on('message-read', (data) => {
        // Handle message read confirmation - nothing to do here as the UI will handle this
      });

      // Teacher-specific events
      if (user.role === 'teacher') {
        socket.current.on('help-requested', (data) => {
          toast(`${data.studentName} needs help!`, {
            icon: '🙋‍♂️',
            duration: 5000,
          });
        });

        socket.current.on('student-test-run', (data) => {
          toast(`${data.studentName} ran tests: ${data.passed}/${data.total} passed`, {
            icon: '🧪',
          });
        });

        socket.current.on('assignment-submitted', (data) => {
          toast.success(`${data.studentName} submitted their assignment`);
        });
      }

      return () => {
        if (socket.current) {
          socket.current.disconnect();
          socket.current = null;
        }
      };
    }
  }, [isAuthenticated, user]);

  // Socket methods
  const joinClassroom = (classroomId) => {
    if (socket.current) {
      socket.current.emit('join-classroom', { classroomId });
    }
  };

  const leaveClassroom = (classroomId) => {
    if (socket.current) {
      socket.current.leave(classroomId);
    }
  };

  const sendCodeChange = (data) => {
    if (socket.current) {
      socket.current.emit('code-change', data);
    }
  };

  const startObservation = (sessionId, studentId) => {
    if (socket.current) {
      socket.current.emit('start-observation', { sessionId, studentId });
    }
  };

  const startAssistance = (sessionId, studentId) => {
    if (socket.current) {
      socket.current.emit('start-assistance', { sessionId, studentId });
    }
  };

  const requestHelp = (sessionId, classroomId, message) => {
    if (socket.current) {
      socket.current.emit('request-help', { sessionId, classroomId, message });
    }
  };

  const runTests = (sessionId, code) => {
    if (socket.current) {
      socket.current.emit('run-tests', { sessionId, code });
    }
  };

  const submitAssignment = (sessionId, code) => {
    if (socket.current) {
      socket.current.emit('submit-assignment', { sessionId, code });
    }
  };

  const addEventListener = (event, handler) => {
    if (socket.current) {
      socket.current.on(event, handler);
    }
  };

  const removeEventListener = (event, handler) => {
    if (socket.current) {
      socket.current.off(event, handler);
    }
  };

  // Messaging methods
  const sendPrivateMessage = (recipientId, message) => {
    if (socket.current) {
      socket.current.emit('private-message', { recipientId, message });
    }
  };

  const markMessageAsRead = (messageId) => {
    if (socket.current) {
      socket.current.emit('mark-message-read', { messageId });
    }
  };

  // Live coding methods
  const sendCodeUpdate = (sessionId, code, cursor = null, saveToSession = false) => {
    if (socket.current) {
      socket.current.emit('code-update', { 
        sessionId, 
        code, 
        cursor,
        saveToSession
      });
    }
  };
  
  const sendCurrentCode = (sessionId, code, cursor = null) => {
    if (socket.current) {
      socket.current.emit('current-code-response', {
        sessionId,
        code,
        cursor
      });
    }
  };
  
  const value = {
    socket: socket.current,
    joinClassroom,
    leaveClassroom,
    sendCodeChange,
    startObservation,
    startAssistance,
    requestHelp,
    runTests,
    submitAssignment,
    sendPrivateMessage,
    markMessageAsRead,
    addEventListener,
    removeEventListener,
    // Live coding methods
    sendCodeUpdate,
    sendCurrentCode,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;
