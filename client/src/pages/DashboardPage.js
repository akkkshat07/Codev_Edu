import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { classroomAPI } from '../services/api';
import toast from 'react-hot-toast';

// Teacher components
import CreateClassroomForm from '../components/teacher/CreateClassroomForm';
import TeacherClassroomList from '../components/teacher/TeacherClassroomList';

// Student components
import JoinClassroomForm from '../components/student/JoinClassroomForm';
import StudentClassroomList from '../components/student/StudentClassroomList';

const DashboardPage = () => {
  const { user } = useAuth();
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  const isTeacher = user && user.role === 'teacher';

  // Fetch classrooms
  useEffect(() => {
    const fetchClassrooms = async () => {
      try {
        const response = isTeacher
          ? await classroomAPI.getTeacherClassrooms()
          : await classroomAPI.getStudentClassrooms();
        
        setClassrooms(response.data.data.classrooms);
      } catch (error) {
        console.error('Error fetching classrooms:', error);
        toast.error('Failed to load classrooms');
      } finally {
        setLoading(false);
      }
    };

    fetchClassrooms();
  }, [isTeacher]);

  // Handle classroom creation
  const handleClassroomCreated = (newClassroom) => {
    setClassrooms([newClassroom, ...classrooms]);
    setShowCreateForm(false);
    toast.success(`Classroom "${newClassroom.name}" created! Share the join code with your students.`);
  };

  // Handle join code click (copy to clipboard)
  const handleJoinCodeClick = (code, classroomName) => {
    toast.success(`Join code for "${classroomName}" copied to clipboard!`);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {user?.name}!
          </p>
        </div>
        
        {isTeacher && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
          >
            {showCreateForm ? 'Cancel' : '+ New Classroom'}
          </button>
        )}
      </div>

      {showCreateForm && isTeacher && (
        <div className="mb-6">
          <CreateClassroomForm onCreated={handleClassroomCreated} />
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Loading classrooms...</p>
        </div>
      ) : (
        <>
          {isTeacher ? (
            <TeacherClassroomList 
              classrooms={classrooms} 
              onJoinCodeClick={handleJoinCodeClick} 
            />
          ) : (
            <div>
              <JoinClassroomForm onJoined={(classroom) => {
                setClassrooms([classroom, ...classrooms]);
                toast.success(`Successfully joined "${classroom.name}"!`);
              }} />
              <div className="mt-6">
                <StudentClassroomList classrooms={classrooms} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DashboardPage;
