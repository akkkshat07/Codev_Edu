import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTheme } from '../contexts/ThemeContext';

// Constants
const API_URL = 'http://localhost:5000';
const VALID_SESSION_ID = '68d31803686e11fbfe642af7'; // Use our valid session ID
const TEST_CODE = 'console.log("Hello from test page!");';
const LANGUAGE = 'javascript';

const TestCodeExecution = () => {
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [token, setToken] = useState('');
  const [loginEmail, setLoginEmail] = useState('student@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Get current theme
  const { theme } = useTheme();

  // Login function
  const handleLogin = async () => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        email: loginEmail,
        password: loginPassword
      });

      if (response.data.success) {
        const newToken = response.data.data.token;
        setToken(newToken);
        localStorage.setItem('token', newToken);
        localStorage.setItem('refreshToken', response.data.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data.data.user));
        setError('');
      }
    } catch (err) {
      setError(`Login failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // Execute code function
  const executeCode = async () => {
    try {
      setIsExecuting(true);
      setOutput('');
      setError('');

      // Get token from localStorage if not in state
      const authToken = token || localStorage.getItem('token');
      
      if (!authToken) {
        setError('No authentication token available. Please login first.');
        setIsExecuting(false);
        return;
      }

      console.log('Executing code with session:', VALID_SESSION_ID);
      console.log('Using auth token:', authToken.substring(0, 20) + '...');
      
      const response = await axios.post(
        `${API_URL}/api/sessions/${VALID_SESSION_ID}/execute`,
        { code: TEST_CODE, language: LANGUAGE },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      console.log('Response:', response);
      
      if (response.data.success) {
        setOutput(response.data.data.output);
      } else {
        setError(`API returned success: false. ${response.data.message}`);
      }
    } catch (err) {
      console.error('Execution error:', err);
      setError(`Code execution failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className={`max-w-2xl mx-auto p-4 mt-8 ${theme === 'dark' ? 'dark bg-gray-900 text-white' : ''}`}>
      <h1 className="text-2xl font-bold mb-4 dark:text-white">Test Code Execution</h1>
      
      {/* Login Section */}
      <div className="bg-gray-100 dark:bg-gray-800 p-4 mb-6 rounded dark:text-white">
        <h2 className="text-lg font-semibold mb-2 dark:text-white">1. Authentication</h2>
        <div className="mb-3">
          <label className="block mb-1">Email:</label>
          <input 
            type="email" 
            value={loginEmail} 
            onChange={(e) => setLoginEmail(e.target.value)}
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>
        <div className="mb-3">
          <label className="block mb-1">Password:</label>
          <input 
            type="password" 
            value={loginPassword} 
            onChange={(e) => setLoginPassword(e.target.value)}
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>
        <button 
          onClick={handleLogin}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Login
        </button>
        {token && (
          <div className="mt-2 text-green-600">
            ✓ Authenticated successfully
          </div>
        )}
      </div>
      
      {/* Code Execution Section */}
      <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded dark:text-white">
        <h2 className="text-lg font-semibold mb-2 dark:text-white">2. Code Execution</h2>
        <div className="mb-4">
          <h3 className="font-medium">Session ID:</h3>
          <div className="bg-white dark:bg-gray-700 p-2 border rounded dark:border-gray-600 dark:text-white">{VALID_SESSION_ID}</div>
        </div>
        <div className="mb-4">
          <h3 className="font-medium">Test Code:</h3>
          <pre className="bg-white dark:bg-gray-700 p-2 border rounded dark:border-gray-600 dark:text-white">{TEST_CODE}</pre>
        </div>
        <button 
          onClick={executeCode}
          disabled={isExecuting || !token}
          className={`${token ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-400 cursor-not-allowed'} text-white px-4 py-2 rounded`}
        >
          {isExecuting ? 'Executing...' : 'Execute Code'}
        </button>
      </div>
      
      {/* Results Section */}
      {(output || error) && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Results:</h2>
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          )}
          {output && (
            <div className="bg-black text-green-400 p-4 rounded font-mono">
              <pre>{output}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TestCodeExecution;