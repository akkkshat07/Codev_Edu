const axios = require('axios');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Configuration
const API_URL = 'http://localhost:5000'; // Change this if your API is running on a different port
const SESSION_ID = '68d31803686e11fbfe642af7'; // Valid session ID we found in the database
const CODE = 'console.log("Hello, World!");';
const LANGUAGE = 'javascript';

// Generate a valid token for the student user
async function getAuthToken() {
  try {
    console.log('Generating authentication token...');
    
    // Connect to the database
    await mongoose.connect('mongodb://admin:password123@mongodb:27017/codev_edu?authSource=admin');
    console.log('Connected to MongoDB');
    
    // Find the student user that owns the session
    const Session = mongoose.model('Session', new mongoose.Schema({
      student: mongoose.Schema.Types.ObjectId
    }));
    
    const session = await Session.findById(SESSION_ID);
    if (!session) {
      throw new Error(`Session ${SESSION_ID} not found`);
    }
    
    const studentId = session.student.toString();
    console.log(`Found student ID: ${studentId}`);
    
    // Generate JWT token manually with the secret from .env
    const token = jwt.sign({ id: studentId }, 'your_super_secret_jwt_key_here_change_in_production', {
      expiresIn: '1h'
    });
    
    // Close database connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
    
    console.log('Token generated successfully');
    return token;
  } catch (error) {
    console.error('Error generating authentication token:', error.message);
    throw error;
  }
}

// Test function to execute code
async function testCodeExecution(token) {
  try {
    console.log('Testing code execution with session ID:', SESSION_ID);
    console.log('Code to execute:', CODE);
    console.log('Language:', LANGUAGE);

    const response = await axios.post(`${API_URL}/api/sessions/${SESSION_ID}/execute`, {
      code: CODE,
      language: LANGUAGE
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('\nAPI Response:');
    console.log('Status:', response.status);
    console.log('Data:', JSON.stringify(response.data, null, 2));
    
    return response.data;
  } catch (error) {
    console.error('\nError executing code:');
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received:', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Error message:', error.message);
    }
    throw error;
  }
}

// Run the test
async function runTest() {
  try {
    const token = await getAuthToken();
    await testCodeExecution(token);
    console.log('\nTest completed successfully.');
  } catch (error) {
    console.log('\nTest failed.');
  }
}

runTest();