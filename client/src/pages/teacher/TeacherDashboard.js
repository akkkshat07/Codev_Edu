import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { classroomAPI } from '../../services/api';
import toast from 'react-hot-toast';

// Components
import ClassroomActivityChart from './components/ClassroomActivityChart';
import SubmissionsTable from './components/SubmissionsTable';
import StatsCards from './components/StatsCards';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [classrooms, setClassrooms] = useState([]);
  const [selectedClassroom, setSelectedClassroom] = useState(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalAssignments: 0,
    pendingSubmissions: 0,
    averageScore: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);

  // Fetch classrooms
  useEffect(() => {
    const fetchClassrooms = async () => {
      try {
        setLoading(true);
        const response = await classroomAPI.getTeacherClassrooms();
        const fetchedClassrooms = response.data.data.classrooms;
        
        setClassrooms(fetchedClassrooms);
        
        // Select the first classroom by default
        if (fetchedClassrooms.length > 0 && !selectedClassroom) {
          setSelectedClassroom(fetchedClassrooms[0]);
        }
        
      } catch (error) {
        console.error('Error fetching classrooms:', error);
        toast.error('Failed to load classrooms');
      } finally {
        setLoading(false);
      }
    };

    fetchClassrooms();
  }, []);

  // Fetch classroom activity when a classroom is selected
  useEffect(() => {
    const fetchClassroomActivity = async () => {
      if (!selectedClassroom) return;
      
      try {
        setLoading(true);
        
        const response = await classroomAPI.getActivity(selectedClassroom._id);
        const data = response.data.data;
        
        setStats({
          totalStudents: selectedClassroom.students.filter(s => s.isActive).length,
          totalAssignments: data.assignments.length,
          pendingSubmissions: data.pendingSubmissions,
          averageScore: data.averageScore
        });
        
        setRecentActivity(data.recentActivity);
        
      } catch (error) {
        console.error('Error fetching classroom activity:', error);
        toast.error('Failed to load classroom activity');
      } finally {
        setLoading(false);
      }
    };

    fetchClassroomActivity();
  }, [selectedClassroom]);

  const handleClassroomChange = (classroom) => {
    setSelectedClassroom(classroom);
  };

  if (loading && !classrooms.length) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Teacher Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}</p>
        </div>
        
        <Link to="/classroom/new" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
          + New Classroom
        </Link>
      </div>
      
      {classrooms.length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <h2 className="text-xl font-medium mb-4">No Classrooms Yet</h2>
          <p className="text-gray-600 mb-6">Create your first classroom to start teaching</p>
          <Link to="/classroom/new" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md">
            Create Classroom
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Classroom Selector */}
          <div className="bg-white shadow-md rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Classroom
            </label>
            <div className="flex flex-wrap gap-2">
              {classrooms.map(classroom => (
                <button
                  key={classroom._id}
                  onClick={() => handleClassroomChange(classroom)}
                  className={`px-4 py-2 text-sm rounded-md transition ${
                    selectedClassroom?._id === classroom._id
                      ? 'bg-blue-100 text-blue-800 font-medium'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                  }`}
                >
                  {classroom.name}
                </button>
              ))}
            </div>
          </div>

          {selectedClassroom && (
            <>
              {/* Stats Cards */}
              <StatsCards stats={stats} />
              
              {/* Activity Chart */}
              <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="p-4 border-b bg-gray-50">
                  <h2 className="text-lg font-semibold">Classroom Activity</h2>
                </div>
                <div className="p-4">
                  <ClassroomActivityChart activity={recentActivity} />
                </div>
              </div>
              
              {/* Recent Submissions */}
              <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                  <h2 className="text-lg font-semibold">Recent Submissions</h2>
                  <Link to={`/classroom/${selectedClassroom._id}`} className="text-blue-600 text-sm hover:underline">
                    View All
                  </Link>
                </div>
                <div>
                  <SubmissionsTable classroomId={selectedClassroom._id} />
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;