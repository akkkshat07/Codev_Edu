import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { sessionAPI, messageAPI } from '../services/api';
import toast from 'react-hot-toast';

import CodeEditor from '../components/common/CodeEditor/CodeEditor';
import SubmissionReview from '../components/teacher/SubmissionReview';

import { ArrowLeft, MessageSquare, Clock, AlertCircle } from 'lucide-react';

const TeacherObservationPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { startObservation } = useSocket();
  const { user } = useAuth();
  const { theme } = useTheme();
  
  const [session, setSession] = useState(null);
  const [student, setStudent] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [studentCode, setStudentCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [observationStarted, setObservationStarted] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [submissionRefreshKey, setSubmissionRefreshKey] = useState(0);
  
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
    const sendFeedback = async () => {
    if (!feedbackMessage.trim()) return;
    
    try {
      await messageAPI.sendMessage({
        from: user._id,
        to: session.student._id || session.student,
        content: feedbackMessage
      });
      
      setFeedbackMessage('');
      toast.success('Feedback sent successfully!');
    } catch (error) {
      console.error('Error sending feedback:', error);
      toast.error('Failed to send feedback');
    }
  };

  // Submission review functions
  const handleAcceptSubmission = async (reviewData) => {
    try {
      const response = await fetch(`/api/assignments/${assignment._id}/submissions/${session._id}/accept`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reviewData)
      });

      if (response.ok) {
        toast.success('Submission accepted successfully!');
        setSubmissionRefreshKey(prev => prev + 1);
        // Refresh session data
        fetchSessionData();
      } else {
        throw new Error('Failed to accept submission');
      }
    } catch (error) {
      console.error('Error accepting submission:', error);
      toast.error('Failed to accept submission');
    }
  };

  const handleRejectSubmission = async (reviewData) => {
    try {
      const response = await fetch(`/api/assignments/${assignment._id}/submissions/${session._id}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reviewData)
      });

      if (response.ok) {
        toast.success('Submission rejected successfully!');
        setSubmissionRefreshKey(prev => prev + 1);
        // Refresh session data
        fetchSessionData();
      } else {
        throw new Error('Failed to reject submission');
      }
    } catch (error) {
      console.error('Error rejecting submission:', error);
      toast.error('Failed to reject submission');
    }
  };

  const handleRequestRevision = async (reviewData) => {
    try {
      const response = await fetch(`/api/assignments/${assignment._id}/submissions/${session._id}/revision`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reviewData)
      });

      if (response.ok) {
        toast.success('Revision requested successfully!');
        setSubmissionRefreshKey(prev => prev + 1);
        // Refresh session data
        fetchSessionData();
      } else {
        throw new Error('Failed to request revision');
      }
    } catch (error) {
      console.error('Error requesting revision:', error);
      toast.error('Failed to request revision');
    }
  };

  const fetchSessionData = async () => {
    try {
      const sessionResponse = await sessionAPI.getSession(sessionId);
      if (sessionResponse.success) {
        setSession(sessionResponse.data.session);
        setStudent(sessionResponse.data.session.student);
        setAssignment(sessionResponse.data.session.assignment);
        setStudentCode(sessionResponse.data.session.code || '');
      }
    } catch (error) {
      console.error('Error refreshing session:', error);
    }
  };
  
  if (loading) {
    return (
      <div className={`flex justify-center items-center min-h-screen ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="text-center">
          <div className={`animate-spin rounded-full h-12 w-12 border-4 mx-auto ${
            theme === 'dark'
              ? 'border-gray-700 border-t-purple-400'
              : 'border-gray-200 border-t-blue-600'
          }`}></div>
          <p className={`mt-3 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>Loading student session...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className={`flex justify-center items-center min-h-screen ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className={`p-6 rounded-lg text-center max-w-md border ${
          theme === 'dark'
            ? 'bg-red-900/20 border-red-800 text-red-400'
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          <p className="text-lg font-medium mb-2">Error</p>
          <p>{error}</p>
          <button 
            onClick={() => navigate(-1)}
            className={`mt-4 hover:underline ${
              theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
            }`}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }
  
  if (!session || !assignment || !student) {
    return (
      <div className={`flex justify-center items-center min-h-screen ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="text-center">
          <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
            Session, assignment, or student not found
          </p>
          <button 
            onClick={() => navigate(-1)}
            className={`mt-3 hover:underline ${
              theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
            }`}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`flex flex-col h-screen ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      {/* Header */}
      <header className={`border-b p-4 ${
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <button 
              onClick={() => navigate(-1)}
              className={`mr-4 flex items-center transition-colors ${
                theme === 'dark'
                  ? 'text-gray-300 hover:text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <ArrowLeft size={18} className="mr-1" />
              Back
            </button>
            <div>
              <h1 className={`text-xl font-semibold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Observing: {student.name}</h1>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {assignment.title} • {assignment.language}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className={`flex items-center px-3 py-1.5 rounded-md text-sm ${
              observationStarted 
                ? theme === 'dark'
                  ? 'bg-green-900/30 text-green-400 border border-green-500/30'
                  : 'bg-green-100 text-green-800'
                : theme === 'dark'
                  ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-500/30'
                  : 'bg-yellow-100 text-yellow-800'
            }`}>
              <Clock size={16} className="mr-1" />
              {observationStarted ? 'Observing Live' : 'Connecting...'}
            </div>
            
            {session.submission?.isSubmitted && (
              <div className={`px-3 py-1.5 rounded-md text-sm flex items-center ${
                theme === 'dark'
                  ? 'bg-blue-900/30 text-blue-400 border border-blue-500/30'
                  : 'bg-blue-100 text-blue-800'
              }`}>
                Submitted {new Date(session.submission.submittedAt).toLocaleString()}
              </div>
            )}
          </div>
        </div>
      </header>
      
      {/* Main content */}
      <div className="flex-grow overflow-hidden flex">
        {/* Left panel - Code editor */}
        <div className={`w-2/3 p-4 overflow-auto ${
          theme === 'dark' ? 'bg-gray-900' : 'bg-white'
        }`}>
          <div className="mb-4">
            <div className="flex justify-between items-center">
              <h2 className={`font-medium ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Student Code</h2>
              <div className="flex items-center">
                <div className={`flex items-center px-2 py-1 rounded-md mr-2 ${
                  isTyping 
                    ? theme === 'dark'
                      ? 'bg-green-900/30 text-green-400'
                      : 'bg-green-100 text-green-700'
                    : theme === 'dark'
                      ? 'bg-gray-700 text-gray-300'
                      : 'bg-gray-100 text-gray-600'
                }`}>
                  <div className={`w-2 h-2 rounded-full mr-1.5 ${
                    isTyping ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                  }`}></div>
                  <span className="text-xs font-medium">{isTyping ? 'Live typing' : 'Idle'}</span>
                </div>
                <div className={`flex items-center text-xs ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  <Clock size={14} className="mr-1" />
                  Last activity: {lastActivity ? new Date(lastActivity).toLocaleTimeString() : new Date(session.lastActivity).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
          
          <div className={`relative border rounded-md ${
            theme === 'dark' ? 'border-gray-700' : 'border-gray-300'
          }`}>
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
            <div className={`mt-4 rounded-md p-3 flex items-start border ${
              theme === 'dark'
                ? 'bg-yellow-900/20 border-yellow-800'
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <AlertCircle size={18} className={`mr-2 flex-shrink-0 mt-0.5 ${
                theme === 'dark' ? 'text-yellow-400' : 'text-yellow-500'
              }`} />
              <div>
                <p className={`font-medium ${
                  theme === 'dark' ? 'text-yellow-300' : 'text-yellow-800'
                }`}>Student may be struggling</p>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-yellow-400' : 'text-yellow-700'
                }`}>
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
        <div className={`w-1/3 border-l overflow-auto ${
          theme === 'dark' 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="p-4">
            <h2 className={`font-medium mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Teacher Tools</h2>
            
            {/* Assignment Details */}
            <div className={`mb-6 border rounded-md p-4 ${
              theme === 'dark' 
                ? 'bg-gray-900/50 border-gray-600' 
                : 'bg-white border-gray-200'
            }`}>
              <h3 className={`font-medium mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Assignment Details</h3>
              <div className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <p><span className="font-medium">Title:</span> {assignment.title}</p>
                <p><span className="font-medium">Due Date:</span> {new Date(assignment.dueDate).toLocaleDateString()}</p>
                <p><span className="font-medium">Language:</span> {assignment.language}</p>
                <p><span className="font-medium">Difficulty:</span> {assignment.difficulty}</p>
              </div>
            </div>
            
            {/* Student Activity */}
            <div className={`mb-6 border rounded-md p-4 ${
              theme === 'dark' 
                ? 'bg-gray-900/50 border-gray-600' 
                : 'bg-white border-gray-200'
            }`}>
              <h3 className={`font-medium mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Student Activity</h3>
              <div className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <p><span className="font-medium">Time Spent:</span> {Math.round(session.metrics?.totalTimeSpent / 60000)} minutes</p>
                <p><span className="font-medium">Test Runs:</span> {session.metrics?.testRunCount || 0}</p>
                <p><span className="font-medium">AI Help Requests:</span> {session.metrics?.aiRequestCount || 0}</p>
                <p><span className="font-medium">Teacher Help Requests:</span> {session.metrics?.helpRequestCount || 0}</p>
              </div>
            </div>
            
            {/* Teacher Feedback */}
            <div className={`mb-6 border rounded-md p-4 ${
              theme === 'dark' 
                ? 'bg-gray-900/50 border-gray-600' 
                : 'bg-white border-gray-200'
            }`}>
              <h3 className={`font-medium mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Send Feedback</h3>
              <textarea
                value={feedbackMessage}
                onChange={(e) => setFeedbackMessage(e.target.value)}
                className={`w-full border rounded p-2 mb-3 min-h-[100px] transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                } focus:ring-2 focus:ring-blue-200 dark:focus:ring-purple-800 outline-none`}
                placeholder="Enter feedback or guidance for the student..."
              />
              <button
                onClick={sendFeedback}
                disabled={!feedbackMessage.trim()}
                className={`flex items-center px-3 py-2 rounded-md text-sm transition-colors ${
                  feedbackMessage.trim() 
                    ? theme === 'dark'
                      ? 'bg-purple-600 hover:bg-purple-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                    : theme === 'dark'
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <MessageSquare size={16} className="mr-1" />
                Send Feedback
              </button>
            </div>
          </div>

          {/* Submission Review Section */}
          {session.submission?.isSubmitted && (
            <div className={`border-t ${
              theme === 'dark' 
                ? 'bg-gray-900/50 border-gray-600' 
                : 'bg-white border-gray-200'
            }`}>
              <div className="p-4">
                <h3 className={`font-medium mb-4 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>Submission Review</h3>
                <SubmissionReview
                  key={submissionRefreshKey}
                  submission={session.submission}
                  assignment={assignment}
                  student={student}
                  onAccept={handleAcceptSubmission}
                  onReject={handleRejectSubmission}
                  onRequestRevision={handleRequestRevision}
                />
              </div>
            </div>
          )}
          
          {/* No submission message */}
          {!session.submission?.isSubmitted && (
            <div className={`border-t p-4 ${
              theme === 'dark' 
                ? 'bg-gray-900/50 border-gray-600' 
                : 'bg-white border-gray-200'
            }`}>
              <div className={`text-center py-8 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                <Clock className={`w-12 h-12 mx-auto mb-2 ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                }`} />
                <p className="text-sm">Student hasn't submitted yet</p>
                <p className={`text-xs mt-1 ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                }`}>
                  Submission review will appear here once submitted
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherObservationPage;