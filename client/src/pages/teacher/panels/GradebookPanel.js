import React, { useState, useEffect } from 'react';
import { assignmentAPI, classroomAPI } from '../../../services/api';
import toast from 'react-hot-toast';

const GradebookPanel = ({ classrooms, selectedClassroom, onClassroomChange }) => {
  const [loading, setLoading] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [gradebook, setGradebook] = useState({});
  const [filter, setFilter] = useState('all'); // all, completed, pending
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

  // Fetch gradebook data when classroom changes
  useEffect(() => {
    if (!selectedClassroom) return;

    const fetchGradebookData = async () => {
      try {
        setLoading(true);
        // Fetch assignments for selected classroom
        const assignmentsResponse = await assignmentAPI.getClassroomAssignments(selectedClassroom._id);
        const fetchedAssignments = assignmentsResponse.data.data.assignments;
        setAssignments(fetchedAssignments);

        // Get classroom details with students
        const classroomResponse = await classroomAPI.get(selectedClassroom._id);
        const fetchedStudents = classroomResponse.data.data.classroom.students.filter(s => s.isActive);
        setStudents(fetchedStudents);

        // Fetch submissions for each assignment
        const gradebookData = {};

        // Initialize student entries
        fetchedStudents.forEach(student => {
          gradebookData[student.user._id] = {
            studentName: student.user.name,
            studentEmail: student.user.email,
            submissions: {}
          };
        });

        // Fetch submissions for each assignment
        for (const assignment of fetchedAssignments) {
          const submissionsResponse = await assignmentAPI.getSubmissions(assignment._id);
          const submissions = submissionsResponse.data.data.submissions;

          submissions.forEach(submission => {
            // If we have a record for this student
            if (gradebookData[submission.student]) {
              gradebookData[submission.student].submissions[assignment._id] = {
                score: submission.score,
                status: submission.status,
                submittedAt: submission.submittedAt
              };
            }
          });
        }

        setGradebook(gradebookData);
      } catch (error) {
        console.error('Error fetching gradebook data:', error);
        toast.error('Failed to load gradebook data');
      } finally {
        setLoading(false);
      }
    };

    fetchGradebookData();
  }, [selectedClassroom]);

  const getStudentAverageScore = (studentId) => {
    const studentData = gradebook[studentId];
    if (!studentData) return 0;

    const submissions = Object.values(studentData.submissions);
    if (submissions.length === 0) return 0;

    const totalScore = submissions.reduce((sum, submission) => sum + (submission.score || 0), 0);
    return Math.round((totalScore / submissions.length) * 10) / 10; // Round to 1 decimal
  };

  const getStudentCompletionRate = (studentId) => {
    const studentData = gradebook[studentId];
    if (!studentData) return 0;

    const submissionCount = Object.keys(studentData.submissions).length;
    return assignments.length > 0 ? Math.round((submissionCount / assignments.length) * 100) : 0;
  };

  const getClassAverageScore = () => {
    const studentIds = Object.keys(gradebook);
    if (studentIds.length === 0) return 0;

    const totalAverage = studentIds.reduce((sum, studentId) => sum + getStudentAverageScore(studentId), 0);
    return Math.round((totalAverage / studentIds.length) * 10) / 10;
  };

  const getClassCompletionRate = () => {
    const studentIds = Object.keys(gradebook);
    if (studentIds.length === 0) return 0;

    const totalCompletionRate = studentIds.reduce((sum, studentId) => sum + getStudentCompletionRate(studentId), 0);
    return Math.round(totalCompletionRate / studentIds.length);
  };

  const updateGrade = async (studentId, assignmentId, newScore) => {
    // This would normally be an API call to update the grade
    // Here we'll just update the local state for demonstration
    try {
      // In a real application, you would have an API endpoint for this
      // await api.updateGrade(submissionId, { score: newScore });
      
      setGradebook(prevGradebook => ({
        ...prevGradebook,
        [studentId]: {
          ...prevGradebook[studentId],
          submissions: {
            ...prevGradebook[studentId].submissions,
            [assignmentId]: {
              ...prevGradebook[studentId].submissions[assignmentId],
              score: parseInt(newScore, 10)
            }
          }
        }
      }));
      
      toast.success('Grade updated successfully');
    } catch (error) {
      console.error('Error updating grade:', error);
      toast.error('Failed to update grade');
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getFilteredStudents = () => {
    let filteredStudentIds = Object.keys(gradebook);
    
    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filteredStudentIds = filteredStudentIds.filter(studentId => {
        const student = gradebook[studentId];
        return student.studentName.toLowerCase().includes(searchLower) || 
               student.studentEmail.toLowerCase().includes(searchLower);
      });
    }

    // Apply completion filter
    if (filter !== 'all') {
      filteredStudentIds = filteredStudentIds.filter(studentId => {
        const completionRate = getStudentCompletionRate(studentId);
        if (filter === 'completed') return completionRate === 100;
        if (filter === 'pending') return completionRate < 100;
        return true;
      });
    }

    // Apply sorting
    filteredStudentIds.sort((a, b) => {
      const studentA = gradebook[a];
      const studentB = gradebook[b];
      
      if (sortConfig.key === 'name') {
        return sortConfig.direction === 'asc'
          ? studentA.studentName.localeCompare(studentB.studentName)
          : studentB.studentName.localeCompare(studentA.studentName);
      }
      
      if (sortConfig.key === 'average') {
        const averageA = getStudentAverageScore(a);
        const averageB = getStudentAverageScore(b);
        return sortConfig.direction === 'asc' ? averageA - averageB : averageB - averageA;
      }
      
      if (sortConfig.key === 'completion') {
        const completionA = getStudentCompletionRate(a);
        const completionB = getStudentCompletionRate(b);
        return sortConfig.direction === 'asc' ? completionA - completionB : completionB - completionA;
      }
      
      return 0;
    });

    return filteredStudentIds;
  };

  if (!selectedClassroom) {
    return (
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8 text-center">
        <p className="text-lg text-gray-500 dark:text-gray-400">Please select a classroom to view gradebook</p>
        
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

  const filteredStudentIds = getFilteredStudents();

  return (
    <div className="space-y-6">
      {/* Panel Header */}
      <div>
        <h2 className="text-2xl font-semibold">Gradebook</h2>
        <p className="text-gray-600 dark:text-gray-400">{selectedClassroom.name}</p>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Students</h3>
          <p className="text-2xl font-bold mt-1">{students.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Average Score</h3>
          <p className="text-2xl font-bold mt-1">{getClassAverageScore()}%</p>
        </div>
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Completion Rate</h3>
          <p className="text-2xl font-bold mt-1">{getClassCompletionRate()}%</p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 text-sm rounded-md ${
              filter === 'all'
                ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
            }`}
          >
            All Students
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 text-sm rounded-md ${
              filter === 'completed'
                ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
            }`}
          >
            Completed All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 text-sm rounded-md ${
              filter === 'pending'
                ? 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
            }`}
          >
            Has Pending
          </button>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search students..."
            className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="absolute left-3 top-2.5 text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Gradebook Table */}
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
        <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
          <h3 className="font-semibold">Grades</h3>
        </div>

        {loading ? (
          <div className="text-center p-8">
            <p className="text-gray-500 dark:text-gray-400">Loading gradebook...</p>
          </div>
        ) : Object.keys(gradebook).length === 0 ? (
          <div className="text-center p-8">
            <p className="text-gray-500 dark:text-gray-400">No students or grades to display.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                <tr>
                  <th 
                    className="p-4 cursor-pointer" 
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center">
                      Student
                      {sortConfig.key === 'name' && (
                        <span className="ml-1">
                          {sortConfig.direction === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  {assignments.map(assignment => (
                    <th key={assignment._id} className="p-4 text-center min-w-[120px]">
                      <div className="font-medium">{assignment.title}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </div>
                    </th>
                  ))}
                  <th 
                    className="p-4 text-center cursor-pointer"
                    onClick={() => handleSort('average')}
                  >
                    <div className="flex items-center justify-center">
                      Average
                      {sortConfig.key === 'average' && (
                        <span className="ml-1">
                          {sortConfig.direction === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    className="p-4 text-center cursor-pointer"
                    onClick={() => handleSort('completion')}
                  >
                    <div className="flex items-center justify-center">
                      Completion
                      {sortConfig.key === 'completion' && (
                        <span className="ml-1">
                          {sortConfig.direction === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredStudentIds.length === 0 ? (
                  <tr>
                    <td colSpan={assignments.length + 3} className="p-4 text-center text-gray-500 dark:text-gray-400">
                      No matching students found.
                    </td>
                  </tr>
                ) : (
                  filteredStudentIds.map(studentId => {
                    const student = gradebook[studentId];
                    return (
                      <tr key={studentId} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                        <td className="p-4">
                          <div className="font-medium text-gray-900 dark:text-white">{student.studentName}</div>
                          <div className="text-gray-500 dark:text-gray-400 text-xs">{student.studentEmail}</div>
                        </td>
                        {assignments.map(assignment => {
                          const submission = student.submissions[assignment._id];
                          return (
                            <td key={assignment._id} className="p-4 text-center">
                              {submission ? (
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  className="w-16 p-1 border rounded-md text-center bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                                  value={submission.score || 0}
                                  onChange={(e) => updateGrade(studentId, assignment._id, e.target.value)}
                                />
                              ) : (
                                <span className="text-gray-400 dark:text-gray-500">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="p-4 text-center font-medium">
                          <div className={`
                            ${getStudentAverageScore(studentId) >= 70 
                              ? 'text-green-600 dark:text-green-400' 
                              : getStudentAverageScore(studentId) >= 50 
                                ? 'text-yellow-600 dark:text-yellow-400' 
                                : 'text-red-600 dark:text-red-400'
                            }
                          `}>
                            {getStudentAverageScore(studentId)}%
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="relative pt-1 w-24 mx-auto">
                            <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200 dark:bg-gray-700">
                              <div
                                style={{ width: `${getStudentCompletionRate(studentId)}%` }}
                                className={`
                                  shadow-none flex flex-col text-center whitespace-nowrap justify-center 
                                  ${getStudentCompletionRate(studentId) === 100 
                                    ? 'bg-green-500' 
                                    : getStudentCompletionRate(studentId) >= 50 
                                      ? 'bg-yellow-500' 
                                      : 'bg-red-500'
                                  }
                                `}
                              ></div>
                            </div>
                            <div className="text-xs mt-1">{getStudentCompletionRate(studentId)}%</div>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default GradebookPanel;