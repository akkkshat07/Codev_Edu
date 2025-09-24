import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { assignmentAPI } from '../services/api';
import toast from 'react-hot-toast';

// This component serves as a bridge to create or get a session and redirect to the workspace
const SessionLauncherPage = () => {
  const { id } = useParams(); // Assignment ID
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const createOrGetSession = async () => {
      try {
        setLoading(true);
        
        // Request to create or get an existing session
        const response = await assignmentAPI.createSession(id);
        const sessionId = response.data.data.session._id;
        
        // Redirect to workspace with the session ID
        navigate(`/workspace/${sessionId}`);
        
      } catch (error) {
        console.error('Error creating session:', error);
        const message = error.response?.data?.message || 'Failed to start workspace';
        setError(message);
        toast.error(message);
        setLoading(false);
      }
    };

    createOrGetSession();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-3 text-gray-600">Preparing your workspace...</p>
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

  return null;
};

export default SessionLauncherPage;