import React, { useState, useEffect } from 'react';
import { useSocket } from '../../../contexts/SocketContext';
import { sessionAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import { Play, Loader } from 'lucide-react';

const CodeExecution = ({ sessionId, code, language }) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [sessionValidated, setSessionValidated] = useState(false);
  const [sessionError, setSessionError] = useState(null);
  const { runTests } = useSocket();

  // Validate session on mount
  useEffect(() => {
    const validateSession = async () => {
      try {
        if (!sessionId) {
          setSessionError('No session ID provided');
          return;
        }
        
        // Attempt to fetch the session to verify it exists
        const response = await sessionAPI.get(sessionId);
        if (response && response.data && response.data.success) {
          setSessionValidated(true);
          setSessionError(null);
        } else {
          setSessionError('Invalid session');
        }
      } catch (error) {
        console.error('Session validation error:', error);
        setSessionError(
          error.response?.data?.message || 'Session not found or access denied'
        );
      }
    };
    
    validateSession();
  }, [sessionId]);

  // Function to execute code through backend
  const executeCode = async () => {
    if (!code.trim()) {
      toast.error('Cannot execute empty code');
      return;
    }
    
    // First check if session is valid
    if (!sessionValidated) {
      toast.error(sessionError || 'Invalid session. Please refresh the page.');
      return;
    }

    try {
      setIsExecuting(true);
      setError('');
      setOutput('Executing code...');
      
      console.log('Executing code with sessionId:', sessionId);
      console.log('Language:', language);
      console.log('Code length:', code.length);

      const response = await sessionAPI.executeCode(sessionId, { code, language });
      console.log('Execution response:', response);
      
      // Check if response and data structure is valid
      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }
      
      const result = response.data.data;
      console.log('Execution result:', result);

      // Format and display output
      if (result && result.error) {
        console.log('Execution error detected:', result.error);
        setError(result.error);
        setOutput(''); // Clear the output when there's an error
        toast.error('Execution failed. Check the error details.');
      } else if (result && result.output !== undefined) {
        console.log('Execution succeeded with output length:', result.output?.length || 0);
        setOutput(result.output || 'No output');
        toast.success('Code executed successfully');
      } else {
        // Handle unexpected response format
        console.error('Unexpected response format:', response.data);
        setError('Unexpected response format from server');
        setOutput('');
        toast.error('Error processing server response');
      }
    } catch (error) {
      console.error('Code execution error:', error);
      // Show more details about the error for debugging
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      // Extract the most useful error message
      let message = 'Failed to execute code';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.response?.data?.error) {
        message = error.response.data.error;
      } else if (error.message) {
        message = error.message;
      }
      
      setError(message);
      setOutput('');
      toast.error(message);
    } finally {
      setIsExecuting(false);
    }
  };

  // Function to run tests
  const handleRunTests = () => {
    if (!code.trim()) {
      toast.error('Cannot test empty code');
      return;
    }
    
    // First check if session is valid
    if (!sessionValidated) {
      toast.error(sessionError || 'Invalid session. Please refresh the page.');
      return;
    }

    setIsExecuting(true);
    setOutput('Running tests...');
    setError('');
    
    // Socket event to run tests
    runTests(sessionId, code);
    
    // The results will come back through the socket event listener
    // which is set up in the SocketContext
    
    setTimeout(() => {
      if (isExecuting) {
        setIsExecuting(false);
        setOutput('Test results will appear here when available.');
      }
    }, 5000); // Safety timeout
  };

  if (sessionError) {
    return (
      <div className="mt-4">
        <div className="p-4 bg-red-100 border-l-4 border-red-500 text-red-700">
          <h3 className="font-medium">Session Error</h3>
          <p>{sessionError}</p>
          <p className="mt-2 text-sm">
            Please refresh the page or contact support if this issue persists.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-medium">Code Execution</h3>
        <div className="space-x-2">
          <button
            onClick={handleRunTests}
            disabled={isExecuting || !sessionValidated}
            className={`${
              sessionValidated 
                ? "bg-blue-600 hover:bg-blue-700" 
                : "bg-blue-300"
            } text-white px-3 py-1 rounded-md text-sm flex items-center`}
          >
            {isExecuting ? <Loader size={16} className="mr-1 animate-spin" /> : <Play size={16} className="mr-1" />}
            Run Tests
          </button>
          <button
            onClick={executeCode}
            disabled={isExecuting || !sessionValidated}
            className={`${
              sessionValidated 
                ? "bg-green-600 hover:bg-green-700" 
                : "bg-green-300"
            } text-white px-3 py-1 rounded-md text-sm flex items-center`}
          >
            {isExecuting ? <Loader size={16} className="mr-1 animate-spin" /> : <Play size={16} className="mr-1" />}
            Execute Code
          </button>
        </div>
      </div>
      
      <div className="border rounded-md">
        <div className="bg-gray-800 text-white text-xs p-2">
          {isExecuting ? 'Executing...' : 'Output'}
        </div>
        <div className="p-4 bg-gray-900 text-white font-mono text-sm overflow-auto h-32">
          {isExecuting ? (
            <div className="text-blue-400">Executing code... Please wait.</div>
          ) : error ? (
            <div className="text-red-400">
              <div className="font-bold mb-1">Error:</div>
              <pre className="whitespace-pre-wrap">{error}</pre>
            </div>
          ) : output ? (
            <pre className="whitespace-pre-wrap">{output}</pre>
          ) : (
            <div className="text-gray-400 italic">Code output will appear here</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodeExecution;