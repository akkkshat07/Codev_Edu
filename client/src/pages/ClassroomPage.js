import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { classroomAPI, assignmentAPI } from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import ActiveSessionsList from '../components/teacher/ActiveSessionsList';

const ClassroomPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [classroom, setClassroom] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showJoinCode, setShowJoinCode] = useState(false);

  const isTeacher = user && user.role === 'teacher';

  // Fetch classroom data
  useEffect(() => {
    const fetchClassroomData = async () => {
      try {
        setLoading(true);
        
        // Get classroom details
        const classroomResponse = await classroomAPI.get(id);
        const classroomData = classroomResponse.data.data.classroom;
        setClassroom(classroomData);
        
        // Get classroom assignments
        const assignmentsResponse = await assignmentAPI.getClassroomAssignments(id);
        setAssignments(assignmentsResponse.data.data.assignments || []);
        
        // Extract student information
        if (classroomData.students) {
          setStudents(classroomData.students.filter(s => s.isActive).map(s => s.student));
        }
        
        setError(null);
      } catch (error) {
        console.error('Error fetching classroom data:', error);
        const message = error.response?.data?.message || 'Failed to load classroom';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchClassroomData();
  }, [id]);

  // Join the socket room when classroom data is loaded
  useEffect(() => {
    // Socket connection will be implemented later
    // Currently disabled to avoid errors
  }, [classroom, id]);

  const copyJoinCode = () => {
    if (classroom?.code) {
      navigator.clipboard.writeText(classroom.code);
      toast.success('Join code copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Loading classroom...</p>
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

  if (!classroom) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Classroom not found</p>
        <Link to="/dashboard" className="text-blue-600 hover:underline">Return to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-semibold">{classroom.name}</h1>
          {classroom.description && (
            <p className="text-gray-600 mt-1">{classroom.description}</p>
          )}
        </div>
        
        {isTeacher && (
          <div className="flex gap-2">
            <div className="relative">
              <button
                onClick={() => setShowJoinCode(!showJoinCode)}
                className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-3 py-1.5 rounded-md text-sm transition"
              >
                {showJoinCode ? 'Hide Join Code' : 'Show Join Code'}
              </button>
              
              {showJoinCode && (
                <div className="absolute right-0 mt-2 w-64 bg-white border shadow-lg rounded-md p-3 z-10">
                  <p className="text-sm text-gray-600 mb-1">Share this code with students:</p>
                  <div className="flex">
                    <code className="bg-gray-100 px-3 py-1.5 rounded flex-grow font-mono">
                      {classroom.code}
                    </code>
                    <button
                      onClick={copyJoinCode}
                      className="ml-2 bg-gray-200 hover:bg-gray-300 px-2 rounded"
                      title="Copy join code"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <Link
              to={`/classroom/${id}/monitor`}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm"
            >
              Live Monitor
            </Link>
            
            <Link
              to={`/classroom/${id}/assignments/new`}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-md text-sm"
            >
              New Assignment
            </Link>
          </div>
        )}
      </div>
      
      <div className="flex gap-6 flex-col md:flex-row">
        {/* Main content - Assignments */}
        <div className="flex-grow">
          <h2 className="text-xl font-semibold mb-3">Assignments</h2>
          
          {assignments.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
              <p className="text-gray-600">No assignments yet.</p>
              {isTeacher && (
                <Link
                  to={`/classroom/${id}/assignments/new`}
                  className="mt-3 inline-block text-blue-600 hover:underline"
                >
                  Create your first assignment
                </Link>
              )}
            </div>
          ) : (
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {assignments.map((assignment) => (
                  <li key={assignment._id} className="hover:bg-gray-50">
                    <Link to={`/assignment/${assignment._id}`} className="block p-4">
                      <div className="flex justify-between">
                        <h3 className="font-medium text-blue-600">{assignment.title}</h3>
                        {!assignment.isPublished && (
                          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">Draft</span>
                        )}
                      </div>
                      
                      {assignment.description && (
                        <p className="mt-1 text-sm text-gray-600 line-clamp-2">{assignment.description}</p>
                      )}
                      
                      <div className="mt-2 flex flex-wrap gap-3 text-xs">
                        <span className="bg-gray-100 px-2 py-0.5 rounded-full">
                          {assignment.language}
                        </span>
                        
                        {assignment.dueDate && (
                          <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded-full">
                            Due: {format(new Date(assignment.dueDate), 'MMM d, yyyy')}
                          </span>
                        )}
                        
                        {isTeacher && (
                          <span className="bg-purple-50 text-purple-800 px-2 py-0.5 rounded-full">
                            {assignment.submissions?.length || 0} submissions
                          </span>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        
        {/* Sidebar - Students */}
        <div className="w-full md:w-64 shrink-0">
          {/* Show active sessions for teachers */}
          {isTeacher && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">Live Sessions</h2>
              <ActiveSessionsList classroomId={id} />
            </div>
          )}
          
          {/* Show progress link for students */}
          {!isTeacher && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">My Progress</h2>
              <Link
                to={`/classroom/${id}/my-progress`}
                className="flex items-center w-full bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 px-4 rounded-lg transition mb-4"
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z"></path>
                  <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z"></path>
                </svg>
                View My Progress
              </Link>
            </div>
          )}
          
          <h2 className="text-xl font-semibold mb-3">Students</h2>
          
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <div className="p-3 border-b bg-gray-50">
              <p className="text-sm font-medium">{students.length} enrolled</p>
            </div>
            
            {students.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">
                No students enrolled yet
              </div>
            ) : (
              <ul className="max-h-80 overflow-y-auto">
                {students.map((student) => (
                  <li key={student._id} className="p-3 border-b last:border-b-0 hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className="h-8 w-8 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-sm">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.email}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassroomPage;
