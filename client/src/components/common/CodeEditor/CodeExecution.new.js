import React, { useState, useEffect } from 'react';
import { useSocket } from '../../../contexts/SocketContext';
import { sessionAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import { Play, Loader, AlertCircle } from 'lucide-react';

const CodeExecution = ({ sessionId, code, language }) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [sessionValid, setSessionValid] = useState(false);
  const [validationChecked, setValidationChecked] = useState(false);
  const [requestDetails, setRequestDetails] = useState(null);
  const [debugMode, setDebugMode] = useState(false);
  const { runTests } = useSocket();

  // Validate session on component mount
  useEffect(() => {
    const validateSession = async () => {
      try {
        console.log(`Validating session ID: ${sessionId}`);
        
        if (!sessionId) {
          console.error('No session ID provided');
          setError('No session ID provided');
          setSessionValid(false);
          setValidationChecked(true);
          return;
        }
        
        // Check if session exists
        const response = await sessionAPI.get(sessionId);
        console.log('Session validation response:', response);
        
        if (response && response.data && response.data.success) {
          setSessionValid(true);
          console.log('Session validated successfully');
          // Clear any previous errors
          setError('');
        } else {
          setSessionValid(false);
          setError('Invalid session or no permission to access');
          console.error('Session validation failed:', response?.data?.message || 'Unknown error');
        }
      } catch (err) {
        console.error('Session validation error:', err);
        setSessionValid(false);
        setError(`Session validation error: ${err.response?.data?.message || err.message}`);
      } finally {
        setValidationChecked(true);
      }
    };

    validateSession();
  }, [sessionId]);

  // Function to execute code through backend
  const executeCode = async () => {
    if (!sessionValid) {
      toast.error('Cannot execute code: Invalid session');
      setError('Invalid session. Please refresh the page or contact support.');
      return;
    }

    if (!code.trim()) {
      toast.error('Cannot execute empty code');
      return;
    }

    try {
      setIsExecuting(true);
      setError('');
      setOutput('Executing code...');
      
      console.log('Executing code with sessionId:', sessionId);
      console.log('Language:', language);
      console.log('Code length:', code.length);
      
      // Record request details for debugging
      const requestData = { sessionId, code, language };
      setRequestDetails(requestData);

      // Add a specific timeout for the API call
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await sessionAPI.executeCode(sessionId, { code, language });
      
      clearTimeout(timeoutId);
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
      if (error.name === 'AbortError') {
        message = 'Request timed out. Server took too long to respond.';
      } else if (error.response?.data?.message) {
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

  // Toggle debug info
  const toggleDebug = () => {
    setDebugMode(!debugMode);
  };

  // Function to run tests
  const handleRunTests = () => {
    if (!sessionValid) {
      toast.error('Cannot run tests: Invalid session');
      setError('Invalid session. Please refresh the page or contact support.');
      return;
    }
    
    if (!code.trim()) {
      toast.error('Cannot test empty code');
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

  return (
    <div className="mt-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-medium">Code Execution</h3>
        <div className="space-x-2">
          {validationChecked && !isExecuting && (
            <button
              onClick={toggleDebug}
              className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded-md text-sm flex items-center"
            >
              <AlertCircle size={16} className="mr-1" /> Debug
            </button>
          )}
          <button
            onClick={handleRunTests}
            disabled={isExecuting || !validationChecked || !sessionValid}
            className={`${
              !sessionValid || !validationChecked
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white px-3 py-1 rounded-md text-sm flex items-center`}
          >
            {isExecuting ? <Loader size={16} className="mr-1 animate-spin" /> : <Play size={16} className="mr-1" />}
            Run Tests
          </button>
          <button
            onClick={executeCode}
            disabled={isExecuting || !validationChecked || !sessionValid}
            className={`${
              !sessionValid || !validationChecked
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700'
            } text-white px-3 py-1 rounded-md text-sm flex items-center`}
          >
            {isExecuting ? <Loader size={16} className="mr-1 animate-spin" /> : <Play size={16} className="mr-1" />}
            Execute Code
          </button>
        </div>
      </div>
      
      {debugMode && (
        <div className="mb-4 p-3 bg-gray-100 rounded-md text-xs font-mono">
          <h4 className="font-medium mb-1">Debug Information:</h4>
          <div>Session ID: {sessionId || 'None'}</div>
          <div>Session Valid: {sessionValid ? 'Yes' : 'No'}</div>
          <div>Language: {language || 'None'}</div>
          <div>Code Length: {code?.length || 0} characters</div>
          {requestDetails && (
            <div className="mt-2">
              <div>Last Request:</div>
              <pre className="bg-gray-200 p-2 mt-1 rounded overflow-x-auto">
                {JSON.stringify(requestDetails, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
      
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
      
      {!sessionValid && validationChecked && (
        <div className="mt-3 text-sm text-red-500">
          <p>⚠️ Session validation failed. Code execution is disabled.</p>
          <p className="text-xs mt-1">Please make sure you're using a valid session or try refreshing the page.</p>
        </div>
      )}
    </div>
  );
};

export default CodeExecution;