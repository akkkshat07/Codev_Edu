import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSocket } from '../../contexts/SocketContext';
import { classroomAPI } from '../../services/api';
import CodeEditor from '../../components/common/CodeEditor/CodeEditor';
import toast from 'react-hot-toast';
import { ArrowLeft, Grid3X3, Maximize2, User, Clock, AlertCircle, Activity, Edit } from 'lucide-react';

const ClassroomMonitor = () => {
  const { classroomId } = useParams();
  const navigate = useNavigate();
  const { joinClassroom, addEventListener, removeEventListener } = useSocket();
  
  const [classroom, setClassroom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeStudents, setActiveStudents] = useState([]);
  const [studentSessions, setStudentSessions] = useState({});
  const [gridLayout, setGridLayout] = useState(2); // 2x2, 3x3, etc.
  const [typingStudents, setTypingStudents] = useState({}); // Track which students are currently typing
  const typingTimers = useRef({}); // Store timers for typing indicator
  
  // Fetch classroom data and join socket room
  useEffect(() => {
    const fetchClassroom = async () => {
      try {
        setLoading(true);
        const response = await classroomAPI.get(classroomId);
        setClassroom(response.data.data);
        
        // Join classroom socket room
        joinClassroom(classroomId);
        
        setError(null);
      } catch (err) {
        console.error('Error fetching classroom:', err);
        setError(err.response?.data?.message || 'Failed to load classroom');
        toast.error('Failed to load classroom');
      } finally {
        setLoading(false);
      }
    };

    fetchClassroom();
  }, [classroomId, joinClassroom]);

  // Listen for socket events
  useEffect(() => {
    // Handle student code updates
    const handleStudentCodeUpdate = (data) => {
      // Update the student session code
      setStudentSessions(prev => {
        // Check if we already have a session for this student
        if (prev[data.studentId]) {
          return {
            ...prev,
            [data.studentId]: {
              ...prev[data.studentId],
              code: data.code,
              lastActivity: data.lastActivity || new Date().toISOString(),
              sessionId: data.sessionId,
              language: data.language || prev[data.studentId].language || 'javascript'
            }
          };
        }
        // If new student, add them
        return {
          ...prev,
          [data.studentId]: {
            studentId: data.studentId,
            studentName: data.studentName,
            code: data.code,
            lastActivity: data.lastActivity || new Date().toISOString(),
            sessionId: data.sessionId,
            language: data.language || 'javascript' // Default language
          }
        };
      });
      
      // Set this student as currently typing
      setTypingStudents(prev => ({
        ...prev,
        [data.studentId]: true
      }));
      
      // Clear previous timer if it exists
      if (typingTimers.current[data.studentId]) {
        clearTimeout(typingTimers.current[data.studentId]);
      }
      
      // Set a timer to remove typing indicator after 1.5 seconds of inactivity
      typingTimers.current[data.studentId] = setTimeout(() => {
        setTypingStudents(prev => ({
          ...prev,
          [data.studentId]: false
        }));
      }, 1500); // 1.5 seconds
    };

    // Handle user joined events
    const handleUserJoined = (data) => {
      if (data.userRole === 'student') {
        setActiveStudents(prev => 
          prev.some(student => student._id === data.userId)
            ? prev
            : [...prev, { _id: data.userId, name: data.userName }]
        );
      }
    };

    // Handle user left events
    const handleUserLeft = (data) => {
      if (data.userRole === 'student') {
        setActiveStudents(prev => 
          prev.filter(student => student._id !== data.userId)
        );
      }
    };

    // Handle classroom status
    const handleClassroomStatus = (data) => {
      const students = data.activeUsers.filter(user => user.userRole === 'student');
      setActiveStudents(students.map(s => ({ _id: s.userId, name: s.userName })));
    };

    // Add listeners
    addEventListener('student-code-update', handleStudentCodeUpdate);
    addEventListener('user-joined', handleUserJoined);
    addEventListener('user-left', handleUserLeft);
    addEventListener('classroom-status', handleClassroomStatus);

    // Clean up listeners
    return () => {
      removeEventListener('student-code-update', handleStudentCodeUpdate);
      removeEventListener('user-joined', handleUserJoined);
      removeEventListener('user-left', handleUserLeft);
      removeEventListener('classroom-status', handleClassroomStatus);
      
      // Clear all typing timers
      Object.values(typingTimers.current).forEach(timer => clearTimeout(timer));
    };
  }, [addEventListener, removeEventListener]);

  // Calculate grid classes based on layout
  const getGridClasses = () => {
    switch (gridLayout) {
      case 1: return 'grid-cols-1';
      case 2: return 'grid-cols-1 md:grid-cols-2';
      case 3: return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
      case 4: return 'grid-cols-2 md:grid-cols-4';
      default: return 'grid-cols-1 md:grid-cols-2';
    }
  };
  
  // Format time display to show relative time
  const getTimeDisplay = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    
    if (diffMins < 1) {
      return 'just now';
    } else if (diffMins === 1) {
      return '1 min ago';
    } else if (diffMins < 60) {
      return `${diffMins} mins ago`;
    } else {
      return date.toLocaleTimeString();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading classroom monitor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg text-center max-w-md">
          <p className="text-lg font-medium mb-2">Error</p>
          <p>{error}</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="mt-4 text-blue-600 hover:underline"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const studentCodes = Object.values(studentSessions);
  
  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="bg-white border-b p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <button 
              onClick={() => navigate(`/classroom/${classroomId}`)}
              className="mr-4 text-gray-600 hover:text-gray-800 flex items-center"
            >
              <ArrowLeft size={18} className="mr-1" />
              Back
            </button>
            <div>
              <h1 className="text-xl font-semibold">
                Live Classroom Monitor: {classroom?.name}
              </h1>
              <p className="text-sm text-gray-600">
                {studentCodes.length} active student{studentCodes.length !== 1 ? 's' : ''}
                {Object.values(typingStudents).some(typing => typing) && (
                  <span className="ml-2 text-green-600 animate-pulse">• Live coding in progress</span>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex border rounded-md overflow-hidden">
              <button 
                onClick={() => setGridLayout(1)}
                className={`p-2 ${gridLayout === 1 ? 'bg-blue-50 text-blue-600' : 'bg-white text-gray-600'}`}
                title="1 column"
              >
                <Grid3X3 size={16} />
              </button>
              <button 
                onClick={() => setGridLayout(2)}
                className={`p-2 ${gridLayout === 2 ? 'bg-blue-50 text-blue-600' : 'bg-white text-gray-600'}`}
                title="2 columns"
              >
                <Grid3X3 size={16} />
              </button>
              <button 
                onClick={() => setGridLayout(3)}
                className={`p-2 ${gridLayout === 3 ? 'bg-blue-50 text-blue-600' : 'bg-white text-gray-600'}`}
                title="3 columns"
              >
                <Grid3X3 size={16} />
              </button>
              <button 
                onClick={() => setGridLayout(4)}
                className={`p-2 ${gridLayout === 4 ? 'bg-blue-50 text-blue-600' : 'bg-white text-gray-600'}`}
                title="4 columns"
              >
                <Grid3X3 size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Main content */}
      <div className="flex-grow p-4 overflow-auto bg-gray-50">
        {studentCodes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Activity size={48} className="text-gray-300 mb-4" />
            <h2 className="text-xl font-medium text-gray-700">No active students</h2>
            <p className="text-gray-500 mt-2 max-w-md">
              Students will appear here once they start working on assignments in this classroom.
            </p>
          </div>
        ) : (
          <div className={`grid ${getGridClasses()} gap-4`}>
            {studentCodes.map((session) => (
              <div key={session.studentId} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="bg-gray-50 border-b p-3 flex justify-between items-center">
                  <div className="flex items-center">
                    <User size={16} className="text-gray-500 mr-2" />
                    <span className="font-medium">{session.studentName}</span>
                    {typingStudents[session.studentId] && (
                      <div className="ml-2 flex items-center text-xs text-green-600 animate-pulse">
                        <Edit size={12} className="mr-1" />
                        <span>typing...</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-xs text-gray-500 flex items-center">
                      <Clock size={14} className="mr-1" />
                      {getTimeDisplay(session.lastActivity)}
                    </div>
                    <Link 
                      to={`/session/${session.sessionId}/observe`}
                      className="p-1 text-gray-500 hover:text-blue-600"
                      title="Open full view"
                    >
                      <Maximize2 size={16} />
                    </Link>
                  </div>
                </div>
                
                <div className={`h-60 overflow-hidden relative ${typingStudents[session.studentId] ? 'border-2 border-green-400' : ''}`}>
                  <CodeEditor 
                    code={session.code}
                    language={session.language}
                    readOnly={true}
                    autoFocus={false}
                    height="100%"
                  />
                  {typingStudents[session.studentId] && (
                    <div className="absolute bottom-2 right-2 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                      Live coding
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassroomMonitor;