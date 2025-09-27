// This file tests the code execution API directly
import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const TestExecuteAPI = () => {
  const [sessionId, setSessionId] = useState('');
  const [code, setCode] = useState('console.log("Hello, World!");');
  const [language, setLanguage] = useState('javascript');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const executeCode = async () => {
    if (!sessionId || !code.trim()) {
      toast.error('Session ID and code are required');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      // Make direct API call
      const response = await axios.post(
        `http://localhost:5000/api/sessions/${sessionId}/execute`,
        { code, language },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      console.log('API Response:', response);
      setResult(response.data);
      toast.success('API call successful');
    } catch (err) {
      console.error('API Error:', err);
      setError(err.message || 'An error occurred');
      toast.error(`API Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Test Code Execution API</h1>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Session ID:</label>
        <input 
          type="text"
          value={sessionId}
          onChange={(e) => setSessionId(e.target.value)}
          className="w-full border rounded p-2"
          placeholder="Enter session ID"
        />
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Language:</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full border rounded p-2"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
        </select>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Code:</label>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full border rounded p-2 font-mono h-32"
          placeholder="Enter code to execute"
        />
      </div>
      
      <button
        onClick={executeCode}
        disabled={loading}
        className={`px-4 py-2 rounded ${loading ? 'bg-gray-400' : 'bg-blue-600'} text-white`}
      >
        {loading ? 'Executing...' : 'Execute Code'}
      </button>
      
      {error && (
        <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded">
          <h2 className="font-medium text-red-800">Error:</h2>
          <pre className="mt-1 text-sm">{error}</pre>
        </div>
      )}
      
      {result && (
        <div className="mt-4 p-3 bg-gray-100 border rounded">
          <h2 className="font-medium">API Response:</h2>
          <pre className="mt-1 text-sm whitespace-pre-wrap overflow-auto max-h-60">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default TestExecuteAPI;