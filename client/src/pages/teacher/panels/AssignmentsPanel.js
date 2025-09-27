import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assignmentAPI } from '../../../services/api';
import toast from 'react-hot-toast';

const AssignmentsPanel = ({ classrooms, selectedClassroom, onClassroomChange }) => {
  const [loading, setLoading] = useState(false);
  const [assignments, setAssignments] = useState([]);

  // Fetch assignments when classroom changes
  useEffect(() => {
    if (!selectedClassroom) return;

    const fetchAssignments = async () => {
      try {
        setLoading(true);
        const response = await assignmentAPI.getClassroomAssignments(selectedClassroom._id);
        setAssignments(response.data.data.assignments);
      } catch (error) {
        console.error('Error fetching assignments:', error);
        toast.error('Failed to load assignments');
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [selectedClassroom]);

  const handleTogglePublish = async (assignmentId, isPublished) => {
    try {
      setLoading(true);
      await assignmentAPI.togglePublish(assignmentId);
      
      // Update local state
      setAssignments(assignments.map(assignment => 
        assignment._id === assignmentId 
          ? { ...assignment, isPublished: !isPublished } 
          : assignment
      ));
      
      toast.success(`Assignment ${isPublished ? 'unpublished' : 'published'} successfully`);
    } catch (error) {
      console.error('Error toggling assignment publish status:', error);
      toast.error('Failed to update assignment status');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAssignment = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) {
      return;
    }
    
    try {
      setLoading(true);
      await assignmentAPI.delete(assignmentId);
      
      // Remove from local state
      setAssignments(assignments.filter(assignment => assignment._id !== assignmentId));
      
      toast.success('Assignment deleted successfully');
    } catch (error) {
      console.error('Error deleting assignment:', error);
      toast.error('Failed to delete assignment');
    } finally {
      setLoading(false);
    }
  };

  const renderStatus = (dueDate, isPublished) => {
    const now = new Date();
    const due = new Date(dueDate);
    
    if (!isPublished) {
      return <span className="text-yellow-600 dark:text-yellow-400">Draft</span>;
    }
    
    if (now > due) {
      return <span className="text-red-600 dark:text-red-400">Closed</span>;
    }
    
    return <span className="text-green-600 dark:text-green-400">Active</span>;
  };

  if (!selectedClassroom) {
    return (
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8 text-center">
        <p className="text-lg text-gray-500 dark:text-gray-400">Please select a classroom to manage assignments</p>
        
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          {classrooms.map(classroom => (
            <button
              key={classroom._id}
              onClick={() => onClassroomChange(classroom)}
              className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-gray-800 dark:text-gray-200"
            >
              {classroom.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Panel Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Assignments</h2>
          <p className="text-gray-600 dark:text-gray-400">{selectedClassroom.name}</p>
        </div>
        <Link 
          to={`/classroom/${selectedClassroom._id}/assignments/new`}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition"
        >
          + New Assignment
        </Link>
      </div>

      {/* Classroom Selector */}
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select Classroom
        </label>
        <div className="flex flex-wrap gap-2">
          {classrooms.map(classroom => (
            <button
              key={classroom._id}
              onClick={() => onClassroomChange(classroom)}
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

      {/* Assignments Table */}
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
        <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
          <h3 className="font-semibold">Assignments</h3>
        </div>

        {loading ? (
          <div className="text-center p-8">
            <p className="text-gray-500 dark:text-gray-400">Loading assignments...</p>
          </div>
        ) : assignments.length === 0 ? (
          <div className="text-center p-8">
            <p className="text-gray-500 dark:text-gray-400">No assignments found for this classroom.</p>
            <Link 
              to={`/classroom/${selectedClassroom._id}/assignments/new`}
              className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition"
            >
              Create Your First Assignment
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                <tr>
                  <th className="p-4">Assignment Name</th>
                  <th className="p-4">Due Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Submissions</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {assignments.map((assignment) => (
                  <tr key={assignment._id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="p-4 font-medium text-gray-900 dark:text-white">
                      <Link to={`/assignment/${assignment._id}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                        {assignment.title}
                      </Link>
                    </td>
                    <td className="p-4 text-gray-600 dark:text-gray-300">
                      {new Date(assignment.dueDate).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {renderStatus(assignment.dueDate, assignment.isPublished)}
                    </td>
                    <td className="p-4 text-gray-600 dark:text-gray-300">
                      {assignment.submissions?.length || 0} / {selectedClassroom.students?.length || 0}
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-2">
                        <Link 
                          to={`/assignment/${assignment._id}/edit`}
                          className="text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Edit
                        </Link>
                        <button 
                          onClick={() => handleTogglePublish(assignment._id, assignment.isPublished)}
                          className={`${
                            assignment.isPublished 
                              ? 'text-yellow-600 dark:text-yellow-400' 
                              : 'text-green-600 dark:text-green-400'
                          } hover:underline`}
                        >
                          {assignment.isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                        <button 
                          onClick={() => handleDeleteAssignment(assignment._id)}
                          className="text-red-600 dark:text-red-400 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentsPanel;