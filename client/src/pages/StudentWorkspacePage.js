import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { sessionAPI } from '../services/api';
import toast from 'react-hot-toast';
import { createToasts } from '../utils/toast';
import { debounce } from 'lodash';

import IntegratedCodeEditor from '../components/common/CodeEditor/IntegratedCodeEditor';
import AiAssistant from '../components/common/AiAssistant/AiAssistant';

import { ArrowLeft, Save, Send, HelpCircle, Moon, Sun } from 'lucide-react';

const StudentWorkspacePage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { joinClassroom, requestHelp, sendCodeUpdate, sendCurrentCode, addEventListener, removeEventListener } = useSocket();
  const { theme, toggleTheme } = useTheme();
  
  const [session, setSession] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [helpMessage, setHelpMessage] = useState('');
  const [showHelpModal, setShowHelpModal] = useState(false);
  
  // Auto-save interval (every 30 seconds)
  const AUTO_SAVE_INTERVAL = 30000;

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
        setCode(sessionData.code || assignmentData.starterCode || '');
        
        // Join classroom socket room for realtime updates
        if (assignmentData.classroom) {
          joinClassroom(assignmentData.classroom);
        }
        
        setError(null);
      } catch (error) {
        console.error('Error fetching session:', error);
        const message = error.response?.data?.message || 'Failed to load session';
        setError(message);
        createToasts.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchSessionData();
  }, [sessionId, joinClassroom]);

  // Set up auto-save
  useEffect(() => {
    if (!session) return;
    
    const autoSaveInterval = setInterval(async () => {
      try {
        await sessionAPI.update(sessionId, { code });
        console.log('Auto-saved code');
      } catch (error) {
        console.error('Auto-save error:', error);
      }
    }, AUTO_SAVE_INTERVAL);
    
    return () => clearInterval(autoSaveInterval);
  }, [sessionId, code, session]);

  // Handle manual save
  const handleSave = async () => {
    if (!session) return;
    
    try {
      setSaving(true);
      await sessionAPI.update(sessionId, { code });
      createToasts.success('Progress saved');
    } catch (error) {
      console.error('Save error:', error);
      createToasts.error('Failed to save progress');
    } finally {
      setSaving(false);
    }
  };

  // Handle submission
  const handleSubmit = async () => {
    if (!session) return;
    
    try {
      setSubmitting(true);
      await sessionAPI.submit(sessionId, { code });
      createToasts.success('Assignment submitted successfully!');
      
      // Update session state to reflect submission
      setSession({
        ...session,
        isSubmitted: true,
        submittedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Submission error:', error);
      createToasts.error('Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  // Create debounced version of code update function for performance
  const debouncedCodeUpdate = useRef(
    debounce((code) => {
      if (session) {
        sendCodeUpdate(sessionId, code, null, false);
      }
    }, 300) // 300ms delay to avoid overwhelming the server
  ).current;
  
  // Create throttled version for persistent saves
  const throttledSave = useRef(
    debounce((code) => {
      if (session) {
        sendCodeUpdate(sessionId, code, null, true);
      }
    }, 5000) // Save to database every 5 seconds at most
  ).current;

  // Handle code changes
  const handleCodeChange = (newCode) => {
    setCode(newCode);
    
    // Send real-time updates to teachers observing (debounced)
    debouncedCodeUpdate(newCode);
    
    // Occasionally save to database
    throttledSave(newCode);
  };
  
  // Listen for code request from teachers
  useEffect(() => {
    const handleCodeRequest = (data) => {
      if (data.sessionId === sessionId) {
        // Send current code to teacher
        sendCurrentCode(sessionId, code);
      }
    };
    
    // Add listeners
    addEventListener('request-current-code', handleCodeRequest);
    
    // Clean up
    return () => {
      removeEventListener('request-current-code', handleCodeRequest);
    };
  }, [sessionId, code, addEventListener, removeEventListener, sendCurrentCode]);

  // Handle help request
  const handleHelpRequest = () => {
    if (!session || !assignment) return;
    
    requestHelp(sessionId, assignment.classroom, helpMessage);
    createToasts.success('Help request sent to your teacher');
    setHelpMessage('');
    setShowHelpModal(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading workspace...</p>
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

  if (!session || !assignment) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Session or assignment not found</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="mt-3 text-blue-600 hover:underline"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className={`${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'} border-b border-gray-300 dark:border-gray-700 p-4 transition-colors duration-200`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <button 
              onClick={() => navigate(`/assignment/${assignment._id}`)}
              className={`mr-4 ${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'} flex items-center transition-colors duration-200`}
            >
              <ArrowLeft size={18} className="mr-1" />
              Back
            </button>
            <div>
              <h1 className="text-xl font-semibold">{assignment.title}</h1>
              <p className="text-sm text-gray-600">
                {assignment.classroom?.name} • {assignment.language}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleTheme}
              className={`${theme === 'dark' ? 'bg-blue-900 text-yellow-400' : 'bg-blue-100 text-blue-800'} hover:opacity-90 px-3 py-1.5 rounded-md text-sm flex items-center transition-colors duration-200`}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? 
                <Sun size={16} className="mr-1" /> : 
                <Moon size={16} className="mr-1" />
              }
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
            
            <button
              onClick={() => setShowHelpModal(true)}
              className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-3 py-1.5 rounded-md text-sm flex items-center"
            >
              <HelpCircle size={16} className="mr-1" />
              Ask for Help
            </button>
            
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1.5 rounded-md text-sm flex items-center"
            >
              <Save size={16} className="mr-1" />
              {saving ? 'Saving...' : 'Save'}
            </button>
            
            <button
              onClick={handleSubmit}
              disabled={submitting || session.isSubmitted}
              className={`${
                session.isSubmitted 
                  ? 'bg-green-100 text-green-800 cursor-not-allowed' 
                  : 'bg-green-600 hover:bg-green-700 text-white'
              } px-4 py-1.5 rounded-md text-sm flex items-center`}
            >
              <Send size={16} className="mr-1" />
              {session.isSubmitted 
                ? 'Submitted' 
                : submitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </div>
      </header>
      
      {/* Main content */}
      <div className="flex-grow overflow-hidden">
        {/* Full width code editor */}
        <div className="w-full h-full overflow-hidden">
          <IntegratedCodeEditor
            code={code}
            onChange={handleCodeChange}
            language={assignment?.language || 'javascript'}
            sessionId={sessionId}
            height="100%"
          />
          
          {/* AI Assistant */}
          <AiAssistant
            code={code}
            language={assignment?.language || 'javascript'}
            sessionId={sessionId}
          />
        </div>
      </div>
      
      {/* Help Request Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Request Teacher Help</h2>
            <p className="mb-3 text-gray-600">
              Describe what you need help with, and your teacher will be notified.
            </p>
            <textarea
              value={helpMessage}
              onChange={(e) => setHelpMessage(e.target.value)}
              className="w-full border rounded p-2 mb-4 min-h-[100px]"
              placeholder="I'm having trouble with..."
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 border rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleHelpRequest}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentWorkspacePage;
