import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { assignmentAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AssignmentForm = ({ initialData, classroomId, onSaved, isEdit = false }) => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructions: '',
    language: 'javascript',
    difficulty: 'beginner',
    starterCode: '',
    dueDate: '',
    classroomId: classroomId || '',
    testCases: []
  });
  
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Load initial data for editing
  useEffect(() => {
    if (initialData) {
      const dueDate = initialData.dueDate 
        ? new Date(initialData.dueDate).toISOString().split('T')[0] 
        : '';
        
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        instructions: initialData.instructions || '',
        language: initialData.language || 'javascript',
        difficulty: initialData.difficulty || 'beginner',
        starterCode: initialData.starterCode || '',
        dueDate,
        classroomId: initialData.classroom?._id || classroomId || '',
        testCases: initialData.testCases || []
      });
    } else if (classroomId) {
      setFormData(prev => ({
        ...prev,
        classroomId
      }));
    }
  }, [initialData, classroomId]);
  
  // Fetch classrooms if classroom ID is not provided
  useEffect(() => {
    const fetchClassrooms = async () => {
      try {
        const response = await assignmentAPI.getClassroomAssignments(classroomId);
        setClassrooms(response.data.data.classrooms || []);
      } catch (error) {
        console.error('Error fetching classrooms:', error);
      }
    };
    
    if (!classroomId && !initialData?.classroom) {
      fetchClassrooms();
    }
  }, [classroomId, initialData]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length < 3 || formData.title.length > 100) {
      newErrors.title = 'Title must be between 3 and 100 characters';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 10 || formData.description.length > 2000) {
      newErrors.description = 'Description must be between 10 and 2000 characters';
    }
    
    if (!formData.classroomId) {
      newErrors.classroomId = 'Classroom is required';
    }
    
    if (!['javascript', 'python', 'java', 'cpp', 'c', 'html', 'css'].includes(formData.language)) {
      newErrors.language = 'Invalid programming language';
    }
    
    if (!['beginner', 'intermediate', 'advanced'].includes(formData.difficulty)) {
      newErrors.difficulty = 'Invalid difficulty level';
    }
    
    if (formData.dueDate) {
      const now = new Date();
      const due = new Date(formData.dueDate);
      if (due < now) {
        newErrors.dueDate = 'Due date cannot be in the past';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleAddTestCase = () => {
    const newTestCase = {
      input: '',
      expectedOutput: '',
      description: '',
      isHidden: false,
      _id: Date.now().toString() // temporary id for UI management
    };
    
    setFormData(prev => ({
      ...prev,
      testCases: [...prev.testCases, newTestCase]
    }));
  };
  
  const handleTestCaseChange = (index, field, value) => {
    const updatedTestCases = [...formData.testCases];
    updatedTestCases[index] = {
      ...updatedTestCases[index],
      [field]: field === 'isHidden' ? !updatedTestCases[index].isHidden : value
    };
    
    setFormData(prev => ({
      ...prev,
      testCases: updatedTestCases
    }));
  };
  
  const handleRemoveTestCase = (index) => {
    const updatedTestCases = formData.testCases.filter((_, i) => i !== index);
    
    setFormData(prev => ({
      ...prev,
      testCases: updatedTestCases
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setLoading(true);
    
    try {
      // Create a copy of form data for debugging
      const debugData = { ...formData };
      
      // Log critical field values for debugging
      console.log('Form Data Details:');
      console.log('- classroomId:', debugData.classroomId);
      console.log('- title:', debugData.title);
      console.log('- description length:', debugData.description?.length || 0);
      console.log('- language:', debugData.language);
      console.log('- testCases:', Array.isArray(debugData.testCases) ? debugData.testCases.length : 'Not an array');
      
      let response;
      
      // For update, send PUT request with id
      if (isEdit && initialData?._id) {
        response = await assignmentAPI.update(initialData._id, formData);
        toast.success('Assignment updated successfully');
      } else {
        // For new assignment, send POST request
        console.log('Creating new assignment with data:', formData);
        response = await assignmentAPI.create(formData);
        toast.success('Assignment created successfully');
      }
      
      // Call the callback with the saved assignment
      if (onSaved) {
        onSaved(response.data.data.assignment);
      } else {
        // Redirect to the assignment page
        navigate(`/assignment/${response.data.data.assignment._id}`);
      }
    } catch (error) {
      console.error('Assignment save error:', error);
      console.error('Error response:', error.response?.data);
      
      // Display error message
      const errorMessage = error.response?.data?.message || 'Failed to save assignment';
      toast.error(errorMessage);
      
      // Show validation errors separately for clarity
      if (error.response?.data?.errors && Array.isArray(error.response?.data?.errors)) {
        console.table(error.response.data.errors);
        
        error.response.data.errors.forEach(err => {
          toast.error(`${err.field}: ${err.message}`);
        });
        
        // Update form errors
        const serverErrors = {};
        error.response.data.errors.forEach(err => {
          serverErrors[err.field] = err.message;
        });
        setErrors(prev => ({ ...prev, ...serverErrors }));
      }
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-6">
        {isEdit ? 'Edit Assignment' : 'Create New Assignment'}
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-xs text-gray-500">(3-100 characters)</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full border rounded px-3 py-2 ${errors.title ? 'border-red-500' : ''}`}
              maxLength={100}
              required
            />
            {errors.title && (
              <p className="text-red-500 text-xs mt-1">{errors.title}</p>
            )}
          </div>
          
          {/* Classroom selection (if not provided) */}
          {!classroomId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Classroom
              </label>
              <select
                name="classroomId"
                value={formData.classroomId}
                onChange={handleChange}
                className={`w-full border rounded px-3 py-2 ${errors.classroomId ? 'border-red-500' : ''}`}
                required
              >
                <option value="">Select a classroom</option>
                {classrooms.map(classroom => (
                  <option key={classroom._id} value={classroom._id}>
                    {classroom.name}
                  </option>
                ))}
              </select>
              {errors.classroomId && (
                <p className="text-red-500 text-xs mt-1">{errors.classroomId}</p>
              )}
            </div>
          )}
          
          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Programming Language
            </label>
            <select
              name="language"
              value={formData.language}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
            </select>
            {errors.language && (
              <p className="text-red-500 text-xs mt-1">{errors.language}</p>
            )}
          </div>
          
          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty Level
            </label>
            <select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            {errors.difficulty && (
              <p className="text-red-500 text-xs mt-1">{errors.difficulty}</p>
            )}
          </div>
          
          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Due Date <span className="text-xs text-gray-500">(optional)</span>
            </label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className={`w-full border rounded px-3 py-2 ${errors.dueDate ? 'border-red-500' : ''}`}
            />
            {errors.dueDate && (
              <p className="text-red-500 text-xs mt-1">{errors.dueDate}</p>
            )}
          </div>
        </div>
        
        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-xs text-gray-500">(10-2000 characters)</span>
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 min-h-[100px] ${errors.description ? 'border-red-500' : ''}`}
            maxLength={2000}
            required
          />
          <p className="text-xs text-gray-500 mt-1 text-right">
            {formData.description.length}/2000 characters
          </p>
          {errors.description && (
            <p className="text-red-500 text-xs mt-1">{errors.description}</p>
          )}
        </div>
        
        {/* Instructions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Detailed Instructions <span className="text-xs text-gray-500">(optional)</span>
          </label>
          <textarea
            name="instructions"
            value={formData.instructions}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2 min-h-[150px]"
            maxLength={5000}
          />
          <p className="text-xs text-gray-500 mt-1 text-right">
            {formData.instructions.length}/5000 characters
          </p>
        </div>
        
        {/* Starter Code */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Starter Code <span className="text-xs text-gray-500">(optional)</span>
          </label>
          <div className="border rounded-md overflow-hidden">
            <div className="bg-gray-800 text-white text-xs py-1 px-3">
              <span className="font-mono">{formData.language}</span>
            </div>
            <textarea
              name="starterCode"
              value={formData.starterCode}
              onChange={handleChange}
              className="w-full border-0 font-mono p-3 min-h-[200px] text-sm"
              placeholder={`// Provide starter code for students\n// Example: function calculateSum(a, b) {\n//   // Students will implement this\n// }`}
              spellCheck="false"
            />
          </div>
        </div>
        
        {/* Test Cases */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Test Cases <span className="text-xs text-gray-500">(optional)</span>
            </label>
            <button 
              type="button" 
              onClick={handleAddTestCase}
              className="bg-blue-100 hover:bg-blue-200 text-blue-700 py-1 px-3 rounded-md text-sm"
            >
              Add Test Case
            </button>
          </div>
          
          <div className="space-y-4">
            {formData.testCases.length === 0 ? (
              <p className="text-gray-500 text-sm py-4 text-center border rounded-md">
                No test cases added yet
              </p>
            ) : (
              formData.testCases.map((testCase, index) => (
                <div key={testCase._id || index} className="border rounded-md p-4 bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-sm font-medium">Test Case #{index + 1}</h4>
                    <button
                      type="button"
                      onClick={() => handleRemoveTestCase(index)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Input</label>
                      <textarea
                        value={testCase.input}
                        onChange={(e) => handleTestCaseChange(index, 'input', e.target.value)}
                        className="w-full border rounded px-3 py-2 text-sm font-mono h-20"
                        placeholder="Test case input"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Expected Output</label>
                      <textarea
                        value={testCase.expectedOutput}
                        onChange={(e) => handleTestCaseChange(index, 'expectedOutput', e.target.value)}
                        className="w-full border rounded px-3 py-2 text-sm font-mono h-20"
                        placeholder="Expected output"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Description (optional)</label>
                    <input
                      type="text"
                      value={testCase.description || ''}
                      onChange={(e) => handleTestCaseChange(index, 'description', e.target.value)}
                      className="w-full border rounded px-3 py-2 text-sm"
                      placeholder="Brief description of what this test case checks"
                      maxLength={200}
                    />
                  </div>
                  
                  <div className="mt-2 flex items-center">
                    <input
                      type="checkbox"
                      id={`hidden-${index}`}
                      checked={testCase.isHidden || false}
                      onChange={() => handleTestCaseChange(index, 'isHidden')}
                      className="mr-2"
                    />
                    <label htmlFor={`hidden-${index}`} className="text-xs text-gray-600">
                      Hide from students (only used for grading)
                    </label>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Form Buttons */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm"
          >
            {loading ? 'Saving...' : isEdit ? 'Update Assignment' : 'Create Assignment'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssignmentForm;