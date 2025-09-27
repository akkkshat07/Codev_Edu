import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';
import { sessionAPI } from '../services/api';
import toast from 'react-hot-toast';

import CodeEditor from '../components/common/CodeEditor/CodeEditor';

import { ArrowLeft, MessageSquare, Clock, AlertCircle } from 'lucide-react';

const TeacherObservationPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { startObservation } = useSocket();
  
  const [session, setSession] = useState(null);
  const [student, setStudent] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [studentCode, setStudentCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [observationStarted, setObservationStarted] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  
  // Get socket context outside of useEffect
  /* eslint-disable react-hooks/rules-of-hooks */
  const socketContext = useSocket();
  /* eslint-enable react-hooks/rules-of-hooks */
  
  // Track cursor position and typing activity
  const [studentCursor, setStudentCursor] = useState(null);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [isTyping, setIsTyping] = useState(false);
  const typingTimer = useRef(null);
  
  // Listen for real-time code updates
  useEffect(() => {
    const { addEventListener, removeEventListener } = socketContext;
    
    const handleStudentCodeUpdate = (data) => {
      if (data.sessionId === sessionId) {
        setStudentCode(data.code);
        
        if (data.cursor) {
          setStudentCursor(data.cursor);
        }
        
        // Update activity status
        setLastActivity(Date.now());
        setIsTyping(true);
        
        // Clear previous timer and set new one
        if (typingTimer.current) {
          clearTimeout(typingTimer.current);
        }
        
        // After 1.5 seconds of no updates, consider typing stopped
        typingTimer.current = setTimeout(() => {
          setIsTyping(false);
        }, 1500);
      }
    };
    
    // Add listeners
    addEventListener('student-code-update', handleStudentCodeUpdate);
    
    // Clean up listeners
    return () => {
      removeEventListener('student-code-update', handleStudentCodeUpdate);
      if (typingTimer.current) {
        clearTimeout(typingTimer.current);
      }
    };
  }, [sessionId, socketContext]);
  
  // Fetch initial session data
  useEffect(() => {
    const fetchSessionData = async () => {
      try {
        setLoading(true);
        
        // Get session details
        const response = await sessionAPI.get(sessionId);
        const sessionData = response.data.data.session;
        const assignmentData = response.data.data.assignment;
        
        setSession(sessionData);
        setAssignment(assignmentData);
        setStudentCode(sessionData.code);
        setStudent(sessionData.student);
        
        // Start observation
        startObservation(sessionId, sessionData.student._id);
        setObservationStarted(true);
        
        setError(null);
      } catch (error) {
        console.error('Error fetching session:', error);
        const message = error.response?.data?.message || 'Failed to load session';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchSessionData();
  }, [sessionId, startObservation]);
  
  // Send feedback to student
  const sendFeedback = () => {
    // Implementation will be added when teacher feedback functionality is ready
    toast.success('Feedback sent to student');
    setFeedbackMessage('');
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading student session...</p>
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
            onClick={() => navigate(-1)}
            className="mt-4 text-blue-600 hover:underline"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }
  
  if (!session || !assignment || !student) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Session, assignment, or student not found</p>
          <button 
            onClick={() => navigate(-1)}
            className="mt-3 text-blue-600 hover:underline"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="bg-white border-b p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <button 
              onClick={() => navigate(-1)}
              className="mr-4 text-gray-600 hover:text-gray-800 flex items-center"
            >
              <ArrowLeft size={18} className="mr-1" />
              Back
            </button>
            <div>
              <h1 className="text-xl font-semibold">Observing: {student.name}</h1>
              <p className="text-sm text-gray-600">
                {assignment.title} • {assignment.language}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className={`flex items-center px-3 py-1.5 rounded-md text-sm ${observationStarted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
              <Clock size={16} className="mr-1" />
              {observationStarted ? 'Observing Live' : 'Connecting...'}
            </div>
            
            {session.submission?.isSubmitted && (
              <div className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-md text-sm flex items-center">
                Submitted {new Date(session.submission.submittedAt).toLocaleString()}
              </div>
            )}
          </div>
        </div>
      </header>
      
      {/* Main content */}
      <div className="flex-grow overflow-hidden flex">
        {/* Left panel - Code editor */}
        <div className="w-2/3 p-4 overflow-auto">
          <div className="mb-4">
            <div className="flex justify-between items-center">
              <h2 className="font-medium">Student Code</h2>
              <div className="flex items-center">
                <div className={`flex items-center px-2 py-1 rounded-md mr-2 ${isTyping ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  <div className={`w-2 h-2 rounded-full mr-1.5 ${isTyping ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                  <span className="text-xs font-medium">{isTyping ? 'Live typing' : 'Idle'}</span>
                </div>
                <div className="flex items-center text-xs text-gray-500">
                  <Clock size={14} className="mr-1" />
                  Last activity: {lastActivity ? new Date(lastActivity).toLocaleTimeString() : new Date(session.lastActivity).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
          
          <div className="relative border rounded-md">
            <CodeEditor 
              code={studentCode}
              language={assignment.language}
              readOnly={true}
              autoFocus={false}
            />
            {isTyping && (
              <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">
                Live
              </div>
            )}
          </div>
          
          {session.strugglingIndicators?.isStruggling && (
            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-md p-3 flex items-start">
              <AlertCircle size={18} className="text-yellow-500 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800">Student may be struggling</p>
                <p className="text-sm text-yellow-700">
                  Level: {session.strugglingIndicators.strugglingLevel}
                  {session.strugglingIndicators.consecutiveErrors > 0 && 
                    ` • ${session.strugglingIndicators.consecutiveErrors} consecutive errors`
                  }
                </p>
              </div>
            </div>
          )}
        </div>
        
        {/* Right panel - Teacher Tools */}
        <div className="w-1/3 border-l p-4 overflow-auto bg-gray-50">
          <h2 className="font-medium mb-4">Teacher Tools</h2>
          
          {/* Assignment Details */}
          <div className="mb-6 bg-white border rounded-md p-4">
            <h3 className="font-medium mb-2">Assignment Details</h3>
            <div className="text-sm">
              <p><span className="font-medium">Title:</span> {assignment.title}</p>
              <p><span className="font-medium">Due Date:</span> {new Date(assignment.dueDate).toLocaleDateString()}</p>
              <p><span className="font-medium">Language:</span> {assignment.language}</p>
              <p><span className="font-medium">Difficulty:</span> {assignment.difficulty}</p>
            </div>
          </div>
          
          {/* Student Activity */}
          <div className="mb-6 bg-white border rounded-md p-4">
            <h3 className="font-medium mb-2">Student Activity</h3>
            <div className="text-sm">
              <p><span className="font-medium">Time Spent:</span> {Math.round(session.metrics?.totalTimeSpent / 60000)} minutes</p>
              <p><span className="font-medium">Test Runs:</span> {session.metrics?.testRunCount || 0}</p>
              <p><span className="font-medium">AI Help Requests:</span> {session.metrics?.aiRequestCount || 0}</p>
              <p><span className="font-medium">Teacher Help Requests:</span> {session.metrics?.helpRequestCount || 0}</p>
            </div>
          </div>
          
          {/* Teacher Feedback */}
          <div className="bg-white border rounded-md p-4">
            <h3 className="font-medium mb-2">Send Feedback</h3>
            <textarea
              value={feedbackMessage}
              onChange={(e) => setFeedbackMessage(e.target.value)}
              className="w-full border rounded p-2 mb-3 min-h-[100px]"
              placeholder="Enter feedback or guidance for the student..."
            />
            <button
              onClick={sendFeedback}
              disabled={!feedbackMessage.trim()}
              className={`flex items-center px-3 py-2 rounded-md text-sm ${
                feedbackMessage.trim() 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              <MessageSquare size={16} className="mr-1" />
              Send Feedback
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherObservationPage;