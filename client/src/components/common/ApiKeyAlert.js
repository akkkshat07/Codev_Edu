import React, { useState, useEffect } from 'react';
import { Alert, Button } from '@mui/material';
import api from '../../services/api';

const ApiKeyAlert = () => {
  const [showAlert, setShowAlert] = useState(false);
  
  useEffect(() => {
    // Check if API key is configured correctly
    const checkApiKey = async () => {
      try {
        await api.validateAiApiKey();
        setShowAlert(false);
      } catch (error) {
        setShowAlert(true);
      }
    };
    
    checkApiKey();
  }, []);
  
  if (!showAlert) return null;
  
  return (
    <Alert 
      severity="warning" 
      sx={{ mb: 2 }}
      action={
        <Button 
          color="inherit" 
          size="small" 
          href="https://aistudio.google.com/app/apikey" 
          target="_blank"
        >
          Get API Key
        </Button>
      }
    >
      AI features require a valid Google Gemini API key. Please add it to your .env file.
    </Alert>
  );
};

export default ApiKeyAlert;