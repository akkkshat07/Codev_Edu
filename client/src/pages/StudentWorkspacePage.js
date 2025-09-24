import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { sessionAPI } from '../services/api';
import toast from 'react-hot-toast';

import CodeEditor from '../components/common/CodeEditor/CodeEditor';
import CodeExecution from '../components/common/CodeEditor/CodeExecution';
import AiAssistant from '../components/common/AiAssistant/AiAssistant';

import { ArrowLeft, Save, Send, HelpCircle } from 'lucide-react';

const StudentWorkspacePage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { joinClassroom, requestHelp } = useSocket();
  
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
        toast.error(message);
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
      toast.success('Progress saved');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save progress');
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
      toast.success('Assignment submitted successfully!');
      
      // Update session state to reflect submission
      setSession({
        ...session,
        isSubmitted: true,
        submittedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Submission error:', error);
      toast.error('Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle code changes
  const handleCodeChange = (newCode) => {
    setCode(newCode);
  };

  // Handle help request
  const handleHelpRequest = () => {
    if (!session || !assignment) return;
    
    requestHelp(sessionId, assignment.classroom, helpMessage);
    toast.success('Help request sent to your teacher');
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
      <header className="bg-white border-b p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <button 
              onClick={() => navigate(`/assignment/${assignment._id}`)}
              className="mr-4 text-gray-600 hover:text-gray-800 flex items-center"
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
      <div className="flex-grow overflow-hidden flex">
        {/* Left panel - Code editor */}
        <div className="w-2/3 p-4 overflow-auto">
          <CodeEditor 
            code={code}
            onChange={handleCodeChange}
            language={assignment.language}
            sessionId={sessionId}
          />
          
          <CodeExecution 
            sessionId={sessionId}
            code={code}
            language={assignment.language}
          />
        </div>
        
        {/* Right panel - AI Assistant */}
        <div className="w-1/3 border-l p-4 overflow-auto bg-gray-50">
          <AiAssistant 
            code={code}
            language={assignment.language}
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
