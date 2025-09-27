import React, { useState, useEffect } from 'react';
import { aiAPI } from '../../services/api';

/**
 * Component to display the current status of the AI API key
 * Shows a badge indicating if the API key is configured and working
 */
const ApiKeyStatus = () => {
  const [status, setStatus] = useState({
    loading: true,
    configured: false,
    working: false,
    message: 'Checking API status...'
  });

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        const response = await aiAPI.getStatus();
        const { configured, working, message } = response.data.data;
        
        setStatus({
          loading: false,
          configured,
          working,
          message
        });
      } catch (error) {
        console.error('Error checking API status:', error);
        setStatus({
          loading: false,
          configured: false,
          working: false,
          message: 'Failed to check API status'
        });
      }
    };

    checkApiStatus();
  }, []);

  const getBadgeColor = () => {
    if (status.loading) return 'bg-gray-200 text-gray-800';
    if (status.working) return 'bg-green-100 text-green-800 border-green-200';
    if (status.configured) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <div className="flex items-center">
      <span 
        className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${getBadgeColor()}`}
        title={status.message}
      >
        {status.loading ? 'Checking API...' : 
          status.working ? 'AI: Active' :
          status.configured ? 'AI: Configured' : 
          'AI: Inactive'}
      </span>
    </div>
  );
};

export default ApiKeyStatus;