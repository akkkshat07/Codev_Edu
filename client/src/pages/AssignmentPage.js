import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { assignmentAPI } from '../services/api';
import toast from 'react-hot-toast';
import AiAssistant from '../components/common/AiAssistant/AiAssistant';

const AssignmentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [assignment, setAssignment] = useState(null);
  const [classroom, setClassroom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const isTeacher = user && user.role === 'teacher';

  // Fetch assignment data
  useEffect(() => {
    const fetchAssignmentData = async () => {
      try {
        setLoading(true);
        
        // Get assignment details
        const response = await assignmentAPI.get(id);
        const { assignment, classroom } = response.data.data;
        
        setAssignment(assignment);
        setClassroom(classroom);
        
        // If student, check for existing submission
        if (user && user.role === 'student') {
          try {
            const submissionResponse = await assignmentAPI.getMySubmission(id);
            const submission = submissionResponse.data.data.submission;
            
            if (submission && submission.code) {
              // Use submitted code if available
              setCode(submission.code);
            } else if (assignment.starterCode) {
              // Fall back to starter code
              setCode(assignment.starterCode);
            }
          } catch (submissionError) {
            console.error('Error fetching submission:', submissionError);
            // If submission fetch fails, still use starter code if available
            if (assignment.starterCode) {
              setCode(assignment.starterCode);
            }
          }
        } else if (assignment.starterCode) {
          // For teachers, just show the starter code
          setCode(assignment.starterCode);
        }
        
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

    fetchAssignmentData();
  }, [id, user]);

  // Handle publish toggle (for teachers)
  const handleTogglePublish = async () => {
    try {
      await assignmentAPI.togglePublish(id);
      setAssignment({
        ...assignment,
        isPublished: !assignment.isPublished
      });
      
      toast.success(assignment.isPublished ? 
        'Assignment unpublished - students can no longer see it' : 
        'Assignment published - now visible to students'
      );
    } catch (error) {
      console.error('Error toggling publish status:', error);
      toast.error('Failed to update assignment status');
    }
  };

  // Handle code submission (for students)
  const handleSubmitAssignment = async () => {
    if (!code.trim()) {
      toast.error('You cannot submit empty code');
      return;
    }
    
    setSubmitting(true);
    
    try {
      // Submit the code
      const response = await assignmentAPI.submit(id, { code });
      setAssignment({
        ...assignment,
        submission: response.data.data.session
      });
      toast.success('Assignment submitted successfully!');
    } catch (error) {
      console.error('Error submitting assignment:', error);
      const message = error.response?.data?.message || 'Failed to submit assignment';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Loading assignment...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-center">
        <p>{error}</p>
        <button 
          onClick={() => navigate('/dashboard')}
          className="mt-3 text-blue-600 hover:underline"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Assignment not found</p>
        <Link to="/dashboard" className="text-blue-600 hover:underline">Return to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* AI Assistant for students */}
      {!isTeacher && <AiAssistant code={code} language={assignment?.language} sessionId={assignment?._id} />}
      
      {/* Assignment Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-semibold">{assignment.title}</h1>
          {classroom && (
            <Link 
              to={`/classroom/${classroom._id}`}
              className="text-sm text-blue-600 hover:underline"
            >
              {classroom.name}
            </Link>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          {!assignment.isPublished && (
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">
              Draft
            </span>
          )}
          
          {isTeacher && (
            <>
              <button
                onClick={handleTogglePublish}
                className={`px-3 py-1 rounded-md text-sm ${
                  assignment.isPublished
                    ? 'bg-red-100 hover:bg-red-200 text-red-800'
                    : 'bg-green-100 hover:bg-green-200 text-green-800'
                }`}
              >
                {assignment.isPublished ? 'Unpublish' : 'Publish'}
              </button>
              
              <Link
                to={`/assignment/${id}/edit`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm"
              >
                Edit
              </Link>
            </>
          )}
        </div>
      </div>
      
      {/* Assignment Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white shadow-sm rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Language</h3>
          <p className="text-lg">{assignment.language}</p>
        </div>
        
        <div className="bg-white shadow-sm rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Difficulty</h3>
          <p className="text-lg capitalize">{assignment.difficulty}</p>
        </div>
        
        {assignment.dueDate && (
          <div className="bg-white shadow-sm rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Due Date</h3>
            <p className="text-lg">{new Date(assignment.dueDate).toLocaleDateString()}</p>
          </div>
        )}
      </div>
      
      {/* Assignment Description */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden mb-6">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="text-lg font-semibold">Assignment Description</h2>
        </div>
        <div className="p-6">
          <p className="whitespace-pre-line">{assignment.description}</p>
        </div>
      </div>
      
      {/* Detailed Instructions */}
      {assignment.instructions && (
        <div className="bg-white shadow-md rounded-lg overflow-hidden mb-6">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="text-lg font-semibold">Instructions</h2>
          </div>
          <div className="p-6">
            <p className="whitespace-pre-line">{assignment.instructions}</p>
          </div>
        </div>
      )}
      
      {/* Code Editor Section (for students) */}
      {!isTeacher && (
        <div className="bg-white shadow-md rounded-lg overflow-hidden mb-6">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold">Your Solution</h2>
              {assignment?.submission?.isSubmitted && (
                <p className="text-sm text-green-600">
                  Submitted {new Date(assignment.submission.submittedAt).toLocaleString()}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Link
                to={`/session/${assignment._id}`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded-md text-sm flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                Launch Code Editor
              </Link>
              <button
                onClick={() => setCode(assignment.starterCode || '')}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1 rounded-md text-sm"
              >
                Reset to Starter Code
              </button>
              <button
                onClick={handleSubmitAssignment}
                disabled={submitting}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded-md text-sm"
              >
                {submitting ? 'Submitting...' : 'Submit Solution'}
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-800 text-white text-xs py-1 px-3">
                <span className="font-mono">{assignment?.language || 'Code'}</span>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full border-t-0 font-mono p-3 min-h-[400px] text-sm"
                placeholder="Write your code here..."
                spellCheck="false"
              />
            </div>
            <div className="mt-3 text-xs text-gray-500">
              <p>Remember to test your code thoroughly before submitting.</p>
              {assignment?.dueDate && (
                <p className="mt-1">
                  Due: {new Date(assignment.dueDate).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Submissions Section (for teachers) */}
      {isTeacher && (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="text-lg font-semibold">Student Submissions</h2>
            <button
              onClick={async () => {
                try {
                  const response = await assignmentAPI.getSubmissions(id);
                  const submissions = response.data.data.submissions || [];
                  setAssignment({
                    ...assignment,
                    submissions: submissions
                  });
                  toast.success(`Loaded ${submissions.length} submissions`);
                } catch (error) {
                  console.error('Error fetching submissions:', error);
                  toast.error('Failed to refresh submissions');
                }
              }}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Refresh
            </button>
          </div>
          
          {!assignment?.submissions || assignment.submissions.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <p>No submissions yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Student</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Submitted</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {assignment.submissions.map(submission => (
                    <tr key={submission._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{submission.student.name}</p>
                          <p className="text-sm text-gray-500">{submission.student.email}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {new Date(submission.submission.submittedAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          Submitted
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            // Set up a view for the submission
                            setCode(submission.code);
                          }}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          View Code
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AssignmentPage;
