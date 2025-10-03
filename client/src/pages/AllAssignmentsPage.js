import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { assignmentAPI, classroomAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  Book, 
  Plus, 
  Calendar, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';

const AllAssignmentsPage = () => {
  const { currentUser } = useAuth();
  const { theme } = useTheme();
  const [assignments, setAssignments] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClassroom, setSelectedClassroom] = useState('all');
  const [sortBy, setSortBy] = useState('dueDate');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch classrooms first
      const classroomsResponse = await classroomAPI.getTeacherClassrooms();
      const userClassrooms = classroomsResponse.data.data.classrooms;
      setClassrooms(userClassrooms);
      
      // Fetch assignments from all classrooms
      const allAssignments = [];
      for (const classroom of userClassrooms) {
        try {
          const assignmentsResponse = await assignmentAPI.getClassroomAssignments(classroom._id);
          const classroomAssignments = assignmentsResponse.data.data.assignments.map(assignment => ({
            ...assignment,
            classroom: classroom
          }));
          allAssignments.push(...classroomAssignments);
        } catch (error) {
          console.error(`Error fetching assignments for classroom ${classroom.name}:`, error);
        }
      }
      
      setAssignments(allAssignments);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAssignment = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to delete this assignment? This action cannot be undone.')) {
      return;
    }
    
    try {
      await assignmentAPI.delete(assignmentId);
      setAssignments(assignments.filter(assignment => assignment._id !== assignmentId));
      toast.success('Assignment deleted successfully');
    } catch (error) {
      console.error('Error deleting assignment:', error);
      toast.error('Failed to delete assignment');
    }
  };

  const handleTogglePublish = async (assignmentId, isPublished) => {
    try {
      await assignmentAPI.togglePublish(assignmentId);
      setAssignments(assignments.map(assignment => 
        assignment._id === assignmentId 
          ? { ...assignment, isPublished: !isPublished } 
          : assignment
      ));
      toast.success(`Assignment ${isPublished ? 'unpublished' : 'published'} successfully`);
    } catch (error) {
      console.error('Error toggling assignment publish status:', error);
      toast.error('Failed to update assignment status');
    }
  };

  const getStatusInfo = (assignment) => {
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    
    if (!assignment.isPublished) {
      return { 
        status: 'Draft', 
        color: theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600',
        bg: theme === 'dark' ? 'bg-yellow-900/20' : 'bg-yellow-50',
        border: theme === 'dark' ? 'border-yellow-500/30' : 'border-yellow-200',
        icon: AlertCircle
      };
    }
    
    if (now > dueDate) {
      return { 
        status: 'Closed', 
        color: theme === 'dark' ? 'text-red-400' : 'text-red-600',
        bg: theme === 'dark' ? 'bg-red-900/20' : 'bg-red-50',
        border: theme === 'dark' ? 'border-red-500/30' : 'border-red-200',
        icon: XCircle
      };
    }
    
    return { 
      status: 'Active', 
      color: theme === 'dark' ? 'text-green-400' : 'text-green-600',
      bg: theme === 'dark' ? 'bg-green-900/20' : 'bg-green-50',
      border: theme === 'dark' ? 'border-green-500/30' : 'border-green-200',
      icon: CheckCircle
    };
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return theme === 'dark' ? 'text-green-400 bg-green-900/20' : 'text-green-700 bg-green-100';
      case 'medium':
        return theme === 'dark' ? 'text-yellow-400 bg-yellow-900/20' : 'text-yellow-700 bg-yellow-100';
      case 'hard':
        return theme === 'dark' ? 'text-red-400 bg-red-900/20' : 'text-red-700 bg-red-100';
      default:
        return theme === 'dark' ? 'text-gray-400 bg-gray-800' : 'text-gray-600 bg-gray-100';
    }
  };

  const filteredAndSortedAssignments = assignments
    .filter(assignment => selectedClassroom === 'all' || assignment.classroom._id === selectedClassroom)
    .sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          return new Date(a.dueDate) - new Date(b.dueDate);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'classroom':
          return a.classroom.name.localeCompare(b.classroom.name);
        case 'status':
          return getStatusInfo(a).status.localeCompare(getStatusInfo(b).status);
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="text-center">
          <div className={`w-12 h-12 border-4 border-t-4 rounded-full animate-spin mx-auto mb-4 ${
            theme === 'dark' ? 'border-gray-700 border-t-purple-400' : 'border-gray-200 border-t-blue-600'
          }`}></div>
          <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>Loading assignments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className={`text-3xl font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              All Assignments
            </h1>
            <p className={`mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Manage assignments across all your classrooms
            </p>
          </div>
          
          <div className="mt-4 sm:mt-0">
            <Link
              to={classrooms.length > 0 ? `/classroom/${classrooms[0]._id}/assignments/new` : "#"}
              onClick={classrooms.length === 0 ? (e) => { e.preventDefault(); toast.error('Please create a classroom first'); } : undefined}
              className={`inline-flex items-center px-6 py-3 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border border-purple-500/30'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border border-blue-500/30'
              }`}
            >
              <Plus className="w-5 h-5 mr-2" />
              New Assignment
            </Link>
          </div>
        </div>

        {/* Filters and Controls */}
        <div className={`mb-6 p-6 rounded-2xl border ${
          theme === 'dark' 
            ? 'bg-gray-800/50 border-gray-700 backdrop-blur-sm' 
            : 'bg-white border-gray-200 shadow-sm'
        }`}>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex-1">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Filter by Classroom
              </label>
              <select
                value={selectedClassroom}
                onChange={(e) => setSelectedClassroom(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                } focus:ring-2 focus:ring-blue-200 dark:focus:ring-purple-800 outline-none`}
              >
                <option value="all">All Classrooms</option>
                {classrooms.map(classroom => (
                  <option key={classroom._id} value={classroom._id}>
                    {classroom.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Sort by
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border transition-colors ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                } focus:ring-2 focus:ring-blue-200 dark:focus:ring-purple-800 outline-none`}
              >
                <option value="dueDate">Due Date</option>
                <option value="title">Title</option>
                <option value="classroom">Classroom</option>
                <option value="status">Status</option>
              </select>
            </div>

            <div className="text-center">
              <p className={`text-sm font-medium ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Total Assignments
              </p>
              <p className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
              }`}>
                {filteredAndSortedAssignments.length}
              </p>
            </div>
          </div>
        </div>

        {/* Assignments List */}
        {filteredAndSortedAssignments.length === 0 ? (
          <div className={`text-center py-12 rounded-2xl border ${
            theme === 'dark' 
              ? 'bg-gray-800/50 border-gray-700' 
              : 'bg-white border-gray-200 shadow-sm'
          }`}>
            <Book className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <h3 className={`text-xl font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {selectedClassroom === 'all' ? 'No assignments found' : 'No assignments in this classroom'}
            </h3>
            <p className={`mb-6 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
              Get started by creating your first assignment
            </p>
            <Link
              to={classrooms.length > 0 ? `/classroom/${classrooms[0]._id}/assignments/new` : "#"}
              onClick={classrooms.length === 0 ? (e) => { e.preventDefault(); toast.error('Please create a classroom first'); } : undefined}
              className={`inline-flex items-center px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                theme === 'dark'
                  ? 'bg-purple-600 hover:bg-purple-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Assignment
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredAndSortedAssignments.map((assignment) => {
              const statusInfo = getStatusInfo(assignment);
              const StatusIcon = statusInfo.icon;
              
              return (
                <div
                  key={assignment._id}
                  className={`p-6 rounded-2xl border transition-all duration-300 hover:shadow-lg ${
                    theme === 'dark' 
                      ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600 backdrop-blur-sm' 
                      : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Assignment Info */}
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`p-2 rounded-xl ${
                          theme === 'dark' ? 'bg-purple-900/30' : 'bg-blue-50'
                        }`}>
                          <Book className={`w-5 h-5 ${
                            theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <h3 className={`text-xl font-bold mb-1 ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            <Link 
                              to={`/assignment/${assignment._id}`}
                              className={`hover:underline ${
                                theme === 'dark' ? 'hover:text-purple-400' : 'hover:text-blue-600'
                              }`}
                            >
                              {assignment.title}
                            </Link>
                          </h3>
                          <p className={`text-sm mb-2 ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {assignment.description || 'No description'}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {assignment.classroom.name}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(assignment.difficulty)}`}>
                              {assignment.difficulty}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {assignment.language}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Assignment Stats */}
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className={`w-4 h-4 ${
                            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                          }`} />
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className={`w-4 h-4 ${
                            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                          }`} />
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                            {assignment.submissions?.length || 0} / {assignment.classroom.students?.length || 0} submitted
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status and Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
                      {/* Status Badge */}
                      <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${statusInfo.bg} ${statusInfo.border}`}>
                        <StatusIcon className={`w-4 h-4 ${statusInfo.color}`} />
                        <span className={`text-sm font-medium ${statusInfo.color}`}>
                          {statusInfo.status}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Link
                          to={`/assignment/${assignment._id}`}
                          className={`p-2 rounded-lg transition-colors ${
                            theme === 'dark' 
                              ? 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white' 
                              : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900'
                          }`}
                          title="View Assignment"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/assignment/${assignment._id}/edit`}
                          className={`p-2 rounded-lg transition-colors ${
                            theme === 'dark' 
                              ? 'bg-blue-900/30 hover:bg-blue-800/50 text-blue-400 hover:text-blue-300' 
                              : 'bg-blue-100 hover:bg-blue-200 text-blue-600 hover:text-blue-700'
                          }`}
                          title="Edit Assignment"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleTogglePublish(assignment._id, assignment.isPublished)}
                          className={`p-2 rounded-lg transition-colors ${
                            assignment.isPublished
                              ? theme === 'dark' 
                                ? 'bg-yellow-900/30 hover:bg-yellow-800/50 text-yellow-400 hover:text-yellow-300' 
                                : 'bg-yellow-100 hover:bg-yellow-200 text-yellow-600 hover:text-yellow-700'
                              : theme === 'dark' 
                                ? 'bg-green-900/30 hover:bg-green-800/50 text-green-400 hover:text-green-300' 
                                : 'bg-green-100 hover:bg-green-200 text-green-600 hover:text-green-700'
                          }`}
                          title={assignment.isPublished ? 'Unpublish' : 'Publish'}
                        >
                          {assignment.isPublished ? <Clock className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleDeleteAssignment(assignment._id)}
                          className={`p-2 rounded-lg transition-colors ${
                            theme === 'dark' 
                              ? 'bg-red-900/30 hover:bg-red-800/50 text-red-400 hover:text-red-300' 
                              : 'bg-red-100 hover:bg-red-200 text-red-600 hover:text-red-700'
                          }`}
                          title="Delete Assignment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllAssignmentsPage;