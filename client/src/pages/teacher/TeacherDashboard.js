import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { classroomAPI } from '../../services/api';
import toast from 'react-hot-toast';

// Components
import TeacherSidebar from '../../components/teacher/TeacherSidebar';
import ClassroomActivityChart from './components/ClassroomActivityChart';
import SubmissionsTable from './components/SubmissionsTable';
import StatsCards from './components/StatsCards';
import ApiKeyAlert from '../../components/common/ApiKeyAlert';
import ApiKeyStatus from '../../components/common/ApiKeyStatus';

// Dashboard Panel Components
import AssignmentsPanel from './panels/AssignmentsPanel';
import GradebookPanel from './panels/GradebookPanel';
import ProgressPanel from './panels/ProgressPanel';
import ConfigurationPanel from './panels/ConfigurationPanel';
import AttendancePanel from './panels/AttendancePanel';
import MessagingPanel from './panels/MessagingPanel';
import AnalyticsPanel from './panels/AnalyticsPanel';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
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

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Render the active panel based on the selected tab
  const renderActivePanel = () => {
    switch(activeTab) {
      case 'dashboard':
        return renderDashboardPanel();
      case 'assignments':
        return <AssignmentsPanel classrooms={classrooms} selectedClassroom={selectedClassroom} onClassroomChange={handleClassroomChange} />;
      case 'gradebook':
        return <GradebookPanel classrooms={classrooms} selectedClassroom={selectedClassroom} onClassroomChange={handleClassroomChange} />;
      case 'progress':
        return <ProgressPanel classrooms={classrooms} selectedClassroom={selectedClassroom} onClassroomChange={handleClassroomChange} />;
      case 'analytics':
        return <AnalyticsPanel classroom={selectedClassroom} />;
      case 'configuration':
        return <ConfigurationPanel classrooms={classrooms} selectedClassroom={selectedClassroom} onClassroomChange={handleClassroomChange} />;
      case 'attendance':
        return <AttendancePanel classrooms={classrooms} selectedClassroom={selectedClassroom} onClassroomChange={handleClassroomChange} />;
      case 'messaging':
        return <MessagingPanel classrooms={classrooms} selectedClassroom={selectedClassroom} onClassroomChange={handleClassroomChange} />;
      default:
        return renderDashboardPanel();
    }
  };

  // Original dashboard panel content
  const renderDashboardPanel = () => {
    if (loading && !classrooms.length) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {classrooms.length === 0 ? (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
            <h2 className="text-xl font-medium mb-4">No Classrooms Yet</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">Create your first classroom to start teaching</p>
            <Link to="/classroom/new" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md">
              Create Classroom
            </Link>
          </div>
        ) : (
          <>
            {/* Classroom Selector */}
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Classroom
              </label>
              <div className="flex flex-wrap gap-2">
                {classrooms.map(classroom => (
                  <button
                    key={classroom._id}
                    onClick={() => handleClassroomChange(classroom)}
                    className={`px-4 py-2 text-sm rounded-md transition ${
                      selectedClassroom?._id === classroom._id
                        ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 font-medium'
                        : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200'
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
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                  <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                    <h2 className="text-lg font-semibold">Classroom Activity</h2>
                  </div>
                  <div className="p-4">
                    <ClassroomActivityChart activity={recentActivity} />
                  </div>
                </div>
                
                {/* Recent Submissions */}
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                  <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600 flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Recent Submissions</h2>
                    <Link to={`/classroom/${selectedClassroom._id}`} className="text-blue-600 dark:text-blue-400 text-sm hover:underline">
                      View All
                    </Link>
                  </div>
                  <div>
                    <SubmissionsTable classroomId={selectedClassroom._id} />
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* API Key Alert */}
      <ApiKeyAlert />
      
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Teacher Dashboard</h1>
          <div className="flex items-center gap-2">
            <p className="text-gray-600 dark:text-gray-300">Welcome back, {user?.name}</p>
            <ApiKeyStatus />
          </div>
        </div>
        
        <Link to="/classroom/new" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition">
          + New Classroom
        </Link>
      </div>
      
      {/* Dashboard Layout */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar - fixed on larger screens */}
        <div className="md:w-64 flex-shrink-0">
          <TeacherSidebar selectedTab={activeTab} onTabChange={handleTabChange} />
        </div>
        
        {/* Main Content Area */}
        <div className="flex-grow">
          {renderActivePanel()}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;