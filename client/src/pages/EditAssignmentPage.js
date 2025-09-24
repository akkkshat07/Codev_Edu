import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { assignmentAPI } from '../services/api';
import AssignmentForm from '../components/teacher/AssignmentForm';
import toast from 'react-hot-toast';

const EditAssignmentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Redirect if not a teacher
  useEffect(() => {
    if (user && user.role !== 'teacher') {
      toast.error('Only teachers can edit assignments');
      navigate('/dashboard');
    }
  }, [user, navigate]);
  
  // Fetch assignment data
  useEffect(() => {
    const fetchAssignmentData = async () => {
      try {
        setLoading(true);
        const response = await assignmentAPI.get(id);
        const assignmentData = response.data.data.assignment;
        
        // Check if the logged-in user is the teacher of this assignment
        if (user && assignmentData.teacher._id !== user._id) {
          setError('You do not have permission to edit this assignment');
          toast.error('Access denied');
          navigate('/dashboard');
          return;
        }
        
        setAssignment(assignmentData);
        setError(null);
      } catch (error) {
        console.error('Error fetching assignment:', error);
        const message = error.response?.data?.message || 'Failed to load assignment';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    
    if (user) {
      fetchAssignmentData();
    }
  }, [id, user, navigate]);
  
  const handleAssignmentSaved = (updatedAssignment) => {
    setAssignment(updatedAssignment);
    toast.success('Assignment updated successfully');
    // Navigate to the assignment page
    navigate(`/assignment/${updatedAssignment._id}`);
  };
  
  if (loading) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-600">Loading assignment...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-center max-w-xl mx-auto my-10">
        <p>{error}</p>
        <button 
          onClick={() => navigate(-1)}
          className="mt-3 text-blue-600 hover:underline"
        >
          Go Back
        </button>
      </div>
    );
  }
  
  if (!assignment) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-600">Assignment not found</p>
        <button 
          onClick={() => navigate('/dashboard')}
          className="mt-3 text-blue-600 hover:underline"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }
  
  return (
    <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <button
          onClick={() => navigate(`/assignment/${id}`)}
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Assignment
        </button>
      </div>
      
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Edit Assignment</h1>
        <p className="text-gray-600 text-sm mt-1">{assignment.title}</p>
      </div>
      
      <AssignmentForm 
        initialData={assignment}
        isEdit={true}
        onSaved={handleAssignmentSaved}
      />
    </div>
  );
};

export default EditAssignmentPage;