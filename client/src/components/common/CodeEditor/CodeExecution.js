import React, { useState } from 'react';
import { useSocket } from '../../../contexts/SocketContext';
import { sessionAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import { Play, Loader } from 'lucide-react';

const CodeExecution = ({ sessionId, code, language }) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const { runTests } = useSocket();

  // Function to execute code through backend
  const executeCode = async () => {
    if (!code.trim()) {
      toast.error('Cannot execute empty code');
      return;
    }

    try {
      setIsExecuting(true);
      setError('');
      setOutput('Executing code...');

      const response = await sessionAPI.executeCode(sessionId, { code, language });
      const result = response.data.data;

      // Format and display output
      if (result.error) {
        setError(result.error);
        setOutput('');
        toast.error('Execution failed. Check the error details.');
      } else {
        setOutput(result.output || 'No output');
        if (result.output) {
          toast.success('Code executed successfully');
        } else {
          toast.success('Code executed with no output');
        }
      }
    } catch (error) {
      console.error('Code execution error:', error);
      const message = error.response?.data?.message || 'Failed to execute code';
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
          <button
            onClick={handleRunTests}
            disabled={isExecuting}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm flex items-center"
          >
            {isExecuting ? <Loader size={16} className="mr-1 animate-spin" /> : <Play size={16} className="mr-1" />}
            Run Tests
          </button>
          <button
            onClick={executeCode}
            disabled={isExecuting}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-sm flex items-center"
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
          {error ? (
            <div className="text-red-400">{error}</div>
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