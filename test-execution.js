const axios = require('axios');

const API_URL = 'http://localhost:5000';
const SESSION_ID = '68d31803686e11fbfe642af7';
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4ZDI4MzQyZjJjNThlMWIxNDlhOTE2MSIsImlhdCI6MTc1ODgzNDc1NCwiZXhwIjoxNzU4OTIxMTU0fQ.hlBs9xwb6ofm1D1zK71l2F0hageoDndvQPYTHy_-pno';

async function testExecution() {
  try {
    console.log('Testing code execution...');
    const response = await axios.post(
      `${API_URL}/api/sessions/${SESSION_ID}/execute`,
      {
        code: 'console.log("Hello, World!");',
        language: 'javascript'
      },
      {
        headers: {
          'Authorization': `Bearer ${TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testExecution();