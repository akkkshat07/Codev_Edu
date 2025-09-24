// This is a test file to debug the form submission issue
import React, { useEffect } from 'react';

const TestFormData = () => {
  useEffect(() => {
    // Sample form data structure
    const formData = {
      title: "Test Assignment",
      description: "This is a test assignment with at least 10 characters",
      language: "javascript",
      classroomId: "68d27d7a3e227e26e9417f24",  // Replace with an actual classroom ID
      difficulty: "beginner",
      starterCode: "// Write your code here",
      instructions: "Follow these instructions",
      testCases: [
        { 
          input: "test input", 
          expectedOutput: "expected output" 
        }
      ]
    };

    console.log('Form data structure that should work:', formData);
    
    // Check if the required fields are present and valid
    const requiredFields = ['title', 'description', 'language', 'classroomId'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
    } else {
      console.log('All required fields are present');
    }
    
    // Check title length
    if (formData.title.length < 3 || formData.title.length > 100) {
      console.error('Title must be between 3 and 100 characters');
    } else {
      console.log('Title length is valid');
    }
    
    // Check description length
    if (formData.description.length < 10 || formData.description.length > 2000) {
      console.error('Description must be between 10 and 2000 characters');
    } else {
      console.log('Description length is valid');
    }
    
    // Check if language is valid
    const validLanguages = ['javascript', 'python', 'java', 'cpp', 'c', 'html', 'css'];
    if (!validLanguages.includes(formData.language)) {
      console.error('Invalid programming language');
    } else {
      console.log('Language is valid');
    }
    
    // Validate test cases
    if (formData.testCases && Array.isArray(formData.testCases)) {
      const validTestCases = formData.testCases.every(tc => 
        tc && typeof tc === 'object' && tc.input !== undefined && tc.expectedOutput !== undefined
      );
      
      if (!validTestCases) {
        console.error('Test cases must be objects with input and expectedOutput properties');
      } else {
        console.log('Test cases are valid');
      }
    }
  }, []);

  return (
    <div className="p-4 bg-gray-100 border border-gray-300 rounded">
      <h2 className="text-xl font-bold">Form Data Debugging</h2>
      <p className="mt-2">
        Open the browser console (F12) to see debugging information about the expected form data structure.
      </p>
    </div>
  );
};

export default TestFormData;