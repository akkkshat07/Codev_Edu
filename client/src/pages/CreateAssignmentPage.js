import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentAPI, classroomAPI } from '../services/api';
import toast from 'react-hot-toast';

const LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' }
];

const DIFFICULTY_OPTIONS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' }
];

const CreateAssignmentPage = () => {
  const { classroomId } = useParams();
  const navigate = useNavigate();
  
  const [classroom, setClassroom] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [difficulty, setDifficulty] = useState('beginner');
  const [dueDate, setDueDate] = useState('');
  const [timeLimit, setTimeLimit] = useState('');
  const [maxAttempts, setMaxAttempts] = useState('');
  const [starterCode, setStarterCode] = useState('');
  const [instructions, setInstructions] = useState('');
  const [testCases, setTestCases] = useState('');
  const [errors, setErrors] = useState({});

  // Fetch classroom details
  useEffect(() => {
    const fetchClassroom = async () => {
      try {
        setLoading(true);
        const response = await classroomAPI.get(classroomId);
        setClassroom(response.data.data.classroom);
      } catch (error) {
        console.error('Error fetching classroom:', error);
        toast.error('Failed to load classroom details');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchClassroom();
  }, [classroomId, navigate]);

  // Validate form fields
  const validateForm = () => {
    const newErrors = {};
    
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!language) newErrors.language = 'Programming language is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setSubmitting(true);
    
    // Parse test cases from JSON string if it exists
    let parsedTestCases = [];
    if (testCases && testCases.trim()) {
      try {
        parsedTestCases = JSON.parse(testCases);
        console.log('Parsed test cases:', parsedTestCases);
        
        // Validate that each test case has input and expectedOutput
        const validTestCases = Array.isArray(parsedTestCases) && parsedTestCases.every(
          tc => tc && typeof tc === 'object' && tc.input !== undefined && tc.expectedOutput !== undefined
        );
        
        if (!validTestCases) {
          toast.error('Test cases must be a valid array with input and expectedOutput properties');
          console.error('Invalid test cases structure:', parsedTestCases);
          setSubmitting(false);
          return;
        }
      } catch (error) {
        console.error('Test cases parsing error:', error);
        toast.error('Invalid JSON format for test cases. Please check your format.');
        setSubmitting(false);
        return;
      }
    } else {
      // If test cases field is empty, use an empty array
      console.log('No test cases provided');
    }
    
    // Prepare assignment data
    const assignmentData = {
      title,
      description,
      language,
      classroom: classroomId,  // Changed from classroomId to classroom to match model schema
      difficulty,
      starterCode,
      instructions,
      testCases: parsedTestCases
    };
    
    // Add optional fields if they have values
    if (dueDate) assignmentData.dueDate = dueDate;
    if (timeLimit) assignmentData.timeLimit = parseInt(timeLimit, 10);
    if (maxAttempts) assignmentData.maxAttempts = parseInt(maxAttempts, 10);
    
    try {
      const response = await assignmentAPI.create(assignmentData);
      const newAssignment = response.data.data.assignment;
      
      toast.success('Assignment created successfully!');
      
      // Redirect to the assignment page
      navigate(`/assignment/${newAssignment._id}`);
    } catch (error) {
      console.error('Error creating assignment:', error);
      
      const errorData = error.response?.data;
      if (errorData?.errors && errorData.errors.length > 0) {
        // Format validation errors
        const newErrors = {};
        errorData.errors.forEach(err => {
          newErrors[err.field] = err.message;
          // Also show a toast for each validation error
          toast.error(`${err.field}: ${err.message}`);
        });
        setErrors(newErrors);
      } else {
        // Show general error message
        toast.error(errorData?.message || 'Failed to create assignment');
      }
      
      // Log the full error response for debugging
      console.log('Full error response:', error.response?.data);
    } finally {
      setSubmitting(false);
    }
  };

  // Format today's date for min attribute of date input
  const today = new Date().toISOString().split('T')[0];

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Loading classroom details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Create New Assignment</h1>
        {classroom && (
          <p className="text-gray-600 mt-1">
            For classroom: {classroom.name}
          </p>
        )}
      </div>
      
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6">
          {/* Title */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assignment Title*
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full border rounded px-3 py-2 ${errors.title ? 'border-red-500' : ''}`}
              placeholder="Enter a descriptive title"
              maxLength={100}
            />
            {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title}</p>}
          </div>
          
          {/* Description */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description*
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full border rounded px-3 py-2 min-h-[100px] ${errors.description ? 'border-red-500' : ''}`}
              placeholder="Explain the assignment objectives and requirements"
              maxLength={2000}
            />
            {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description}</p>}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* Programming Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Programming Language*
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={`w-full border rounded px-3 py-2 ${errors.language ? 'border-red-500' : ''}`}
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.language && <p className="mt-1 text-sm text-red-500">{errors.language}</p>}
            </div>
            
            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full border rounded px-3 py-2"
              >
                {DIFFICULTY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Due Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                min={today}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            
            {/* Time Limit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time Limit (minutes)
              </label>
              <input
                type="number"
                value={timeLimit}
                onChange={(e) => setTimeLimit(e.target.value)}
                className="w-full border rounded px-3 py-2"
                min="1"
                placeholder="Optional"
              />
            </div>
            
            {/* Max Attempts */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Attempts
              </label>
              <input
                type="number"
                value={maxAttempts}
                onChange={(e) => setMaxAttempts(e.target.value)}
                className="w-full border rounded px-3 py-2"
                min="1"
                placeholder="Optional"
              />
            </div>
          </div>
          
          {/* Starter Code */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Starter Code
            </label>
            <textarea
              value={starterCode}
              onChange={(e) => setStarterCode(e.target.value)}
              className="w-full border rounded px-3 py-2 min-h-[120px] font-mono"
              placeholder="Provide any starter code for students"
            />
          </div>
          
          {/* Detailed Instructions */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Detailed Instructions
            </label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full border rounded px-3 py-2 min-h-[120px]"
              placeholder="Provide step-by-step instructions for completing the assignment"
            />
          </div>
          
          {/* Test Cases */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Test Cases
            </label>
            <textarea
              value={testCases}
              onChange={(e) => setTestCases(e.target.value)}
              className="w-full border rounded px-3 py-2 min-h-[120px] font-mono"
              placeholder="Define test cases in JSON format"
            />
            <p className="mt-1 text-xs text-gray-500">
              Format: [&#123;"input": "value", "expectedOutput": "value"&#125;, ...]
            </p>
          </div>
          
          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(`/classroom/${classroomId}`)}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              {submitting ? 'Creating...' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAssignmentPage;