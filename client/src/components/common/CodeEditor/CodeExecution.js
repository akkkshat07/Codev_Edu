import React, { useState, useEffect } from 'react';
import { useSocket } from '../../../contexts/SocketContext';
import { sessionAPI } from '../../../services/api';
import { Play, Loader, AlertCircle, Terminal, CheckCircle, XCircle } from 'lucide-react';
import { createToasts } from '../../../utils/toast'; // Import our custom toast utility
import './animations.css';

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
        if (!sessionId) {
          setError('No session ID provided');
          setSessionValid(false);
          setValidationChecked(true);
          return;
        }
        
        // Check if session exists
        const response = await sessionAPI.get(sessionId);
        
        if (response && response.data && response.data.success) {
          setSessionValid(true);
          // Clear any previous errors
          setError('');
        } else {
          setSessionValid(false);
          setError('Invalid session or no permission to access');
        }
      } catch (err) {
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
      createToasts.error('Cannot execute code: Invalid session');
      setError('Invalid session. Please refresh the page or contact support.');
      return;
    }

    if (!code.trim()) {
      createToasts.error('Cannot execute empty code');
      return;
    }

    try {
      setIsExecuting(true);
      setError('');
      setOutput('Executing code...');
      
      // Record request details for debugging
      const requestData = { 
        sessionId, 
        code: code.trim(),  // Ensure code is trimmed
        language: language || 'javascript' // Default to javascript if not specified
      };
      setRequestDetails(requestData);

      // Add a specific timeout for the API call
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await sessionAPI.executeCode(sessionId, requestData);
      
      clearTimeout(timeoutId);
      
      // Check if response and data structure is valid
      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }
      
      const result = response.data.data;

      // Format and display output
      if (result && result.error) {
        setError(result.error);
        setOutput(''); // Clear the output when there's an error
        createToasts.error('Execution failed');
      } else if (result && result.output !== undefined) {
        setOutput(result.output || 'No output');
        createToasts.success('Code executed successfully');
      } else {
        // Handle unexpected response format
        setError('Unexpected response format from server');
        setOutput('');
        createToasts.error('Error processing server response');
      }
    } catch (error) {
      // Extract the most useful error message
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred during execution';
      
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
      createToasts.error(message);
    } finally {
      setIsExecuting(false);
    }
  };

  // Toggle debug info with animation
  const toggleDebug = () => {
    setDebugMode(prev => !prev);
    // Add visual feedback
    if (!debugMode) {
      createToasts.success('Debug mode enabled', { 
        icon: '🔍'
      });
    }
  };

  const handleRunTests = () => {
    if (!sessionValid) {
      createToasts.error('Cannot execute tests: Invalid session');
      setError('Invalid session. Please refresh the page or contact support.');
      return;
    }
    
    if (!code.trim()) {
      createToasts.error('Cannot test empty code');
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
    <div className="bg-blue-50 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:shadow-xl">
      {/* Control Header */}
      <div className="bg-blue-800 text-white py-3 px-4 rounded-t-lg flex justify-between items-center">
        <h3 className="font-medium text-lg flex items-center">
          <span className="mr-2">🚀</span>
          Code Execution
        </h3>
        
        <div className="space-x-2 flex">
          {debugMode && (
            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded animate-pulse">
              Debug Mode
            </span>
          )}
          
          <button
            onClick={toggleDebug}
            className="bg-blue-700 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-sm flex items-center transition-colors duration-200"
          >
            <AlertCircle size={16} className="mr-1" />
            Debug
          </button>
          
          <button
            onClick={handleRunTests}
            disabled={isExecuting || !validationChecked || !sessionValid}
            className={`${
              !sessionValid || !validationChecked
                ? 'bg-blue-300 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-500'
            } text-white px-3 py-1 rounded-md text-sm flex items-center transition-all duration-200`}
          >
            {isExecuting ? 
              <Loader size={16} className="mr-1 animate-spin" />
             : 
              <Play size={16} className="mr-1" />
            }
            Run Tests
          </button>
          
          <button
            onClick={executeCode}
            disabled={isExecuting}
            className="bg-blue-500 hover:bg-blue-400 text-white px-3 py-1 rounded-md text-sm flex items-center transition-colors duration-200"
          >
            {isExecuting ? 
              <Loader size={16} className="mr-1 animate-spin" />
             : 
              <Play size={16} className="mr-1" />
            }
            Execute Code
          </button>
        </div>
      </div>
      
      {/* Debug Panel (collapsible) */}
      {debugMode && (
        <div className="p-3 bg-blue-100 border-b border-blue-200 overflow-hidden transition-all duration-300 ease-in-out">
          <h4 className="font-medium mb-2 text-blue-800">Debug Information:</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-white p-2 rounded shadow-sm">
              <div><strong className="text-blue-700">Session ID:</strong> {sessionId}</div>
              <div><strong className="text-blue-700">Session Valid:</strong> {sessionValid ? 'Yes' : 'No'}</div>
            </div>
            <div className="bg-white p-2 rounded shadow-sm">
              <div><strong className="text-blue-700">Language:</strong> {language}</div>
              <div><strong className="text-blue-700">Code Length:</strong> {code?.length || 0} characters</div>
            </div>
            
            {requestDetails && (
              <div className="col-span-2 mt-2">
                <div className="mb-1"><strong className="text-blue-700">Last Request:</strong></div>
                <pre className="bg-blue-900 text-white p-2 rounded overflow-auto text-xs" style={{ maxHeight: '100px' }}>
                  {JSON.stringify(requestDetails, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Output Panel */}
      <div className="p-4">
        <div className="rounded-lg overflow-hidden shadow-md border border-blue-200">
          <div className="bg-blue-700 text-white text-sm py-2 px-3 flex items-center">
            <div className="w-3 h-3 rounded-full bg-blue-300 mr-2"></div>
            {isExecuting ? 'Executing...' : 'Output Console'}
          </div>
          
          <div className="p-4 bg-gray-900 text-white font-mono text-sm overflow-auto" style={{ height: '250px', maxHeight: '50vh' }}>
            {isExecuting ? 
              <div className="text-blue-400 flex items-center">
                <Loader size={18} className="mr-2 animate-spin" />
                Executing code... Please wait.
              </div>
             : error ? 
              <div className="text-red-400 animate-fade-in">
                <div className="font-bold mb-1 flex items-center">
                  <AlertCircle size={16} className="mr-1" />
                  Error:
                </div>
                <pre className="whitespace-pre-wrap border-l-2 border-red-500 pl-2">{error}</pre>
              </div>
             : output ? 
              <pre className="whitespace-pre-wrap animate-fade-in">{output}</pre>
             : 
              <div className="text-blue-400 italic flex items-center justify-center h-full">
                <span>Run your code to see output here</span>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeExecution;