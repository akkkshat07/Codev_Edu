import React, { useState, useEffect } from 'react';
import { classroomAPI, assignmentAPI } from '../../../services/api';
import toast from 'react-hot-toast';

// Assume we're using a chart library like Chart.js
// In a real app, you'd need to install this: npm install chart.js react-chartjs-2
// For now, we'll create placeholder components for charts

const ProgressChart = ({ data, type }) => {
  // This is a placeholder for a chart component
  // In a real implementation, you would use a charting library
  return (
    <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-500 dark:text-gray-400">
          {type} Chart Placeholder
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          (Would use real charts with actual data in production)
        </p>
      </div>
    </div>
  );
};

const ProgressPanel = ({ classrooms, selectedClassroom, onClassroomChange }) => {
  const [loading, setLoading] = useState(false);
  const [progressData, setProgressData] = useState({
    assignments: [],
    students: [],
    completion: {
      byDay: [],
      byAssignment: [],
      byStudent: []
    },
    performance: {
      average: 0,
      byAssignment: [],
      byStudent: []
    }
  });
  const [timeRange, setTimeRange] = useState('month'); // week, month, all
  const [activeTab, setActiveTab] = useState('overview'); // overview, assignments, students

  // Fetch progress data when classroom changes
  useEffect(() => {
    if (!selectedClassroom) return;

    const fetchProgressData = async () => {
      try {
        setLoading(true);

        // Fetch classroom activity for time series data
        const activityResponse = await classroomAPI.getActivity(selectedClassroom._id);
        const activity = activityResponse.data.data;

        // Fetch assignments
        const assignmentsResponse = await assignmentAPI.getClassroomAssignments(selectedClassroom._id);
        const assignments = assignmentsResponse.data.data.assignments;

        // Fetch detailed submission data for each assignment
        const assignmentData = [];
        const studentPerformance = {};

        for (const assignment of assignments) {
          const submissionsResponse = await assignmentAPI.getSubmissions(assignment._id);
          const submissions = submissionsResponse.data.data.submissions;
          
          // Calculate completion rate
          const completionRate = selectedClassroom.students.length > 0
            ? (submissions.length / selectedClassroom.students.filter(s => s.isActive).length) * 100
            : 0;
            
          // Calculate average score
          const totalScore = submissions.reduce((sum, sub) => sum + (sub.score || 0), 0);
          const averageScore = submissions.length > 0 ? totalScore / submissions.length : 0;
          
          assignmentData.push({
            id: assignment._id,
            title: assignment.title,
            dueDate: assignment.dueDate,
            completionRate,
            averageScore,
            submissions
          });
          
          // Track performance by student
          submissions.forEach(submission => {
            if (!studentPerformance[submission.student]) {
              studentPerformance[submission.student] = {
                submissions: 0,
                totalScore: 0,
                scores: []
              };
            }
            
            studentPerformance[submission.student].submissions++;
            studentPerformance[submission.student].totalScore += (submission.score || 0);
            studentPerformance[submission.student].scores.push({
              assignmentId: assignment._id,
              assignmentTitle: assignment.title,
              score: submission.score || 0
            });
          });
        }
        
        // Prepare student-specific data
        const studentData = selectedClassroom.students
          .filter(s => s.isActive)
          .map(student => {
            const performance = studentPerformance[student.user._id] || { submissions: 0, totalScore: 0, scores: [] };
            const averageScore = performance.submissions > 0 
              ? performance.totalScore / performance.submissions 
              : 0;
            const completionRate = assignments.length > 0 
              ? (performance.submissions / assignments.length) * 100 
              : 0;
              
            return {
              id: student.user._id,
              name: student.user.name,
              email: student.user.email,
              assignments: performance.submissions,
              averageScore,
              completionRate,
              scores: performance.scores
            };
          });

        // Calculate time-based data (daily submissions for the past 14 days)
        const now = new Date();
        const days = [];
        for (let i = 13; i >= 0; i--) {
          const day = new Date(now);
          day.setDate(now.getDate() - i);
          days.push(day.toISOString().split('T')[0]);
        }
        
        const submissionsByDay = {};
        days.forEach(day => { submissionsByDay[day] = 0; });
        
        // Count submissions by day
        assignments.forEach(assignment => {
          const submissions = assignmentData.find(a => a.id === assignment._id)?.submissions || [];
          submissions.forEach(submission => {
            const submissionDate = new Date(submission.submittedAt).toISOString().split('T')[0];
            if (submissionsByDay[submissionDate] !== undefined) {
              submissionsByDay[submissionDate]++;
            }
          });
        });

        // Set all the collected data
        setProgressData({
          assignments: assignmentData,
          students: studentData,
          completion: {
            byDay: Object.entries(submissionsByDay).map(([date, count]) => ({ date, count })),
            byAssignment: assignmentData.map(a => ({
              id: a.id,
              title: a.title,
              completionRate: a.completionRate
            })),
            byStudent: studentData.map(s => ({
              id: s.id,
              name: s.name,
              completionRate: s.completionRate
            }))
          },
          performance: {
            average: studentData.reduce((sum, s) => sum + s.averageScore, 0) / 
              (studentData.length || 1),
            byAssignment: assignmentData.map(a => ({
              id: a.id,
              title: a.title,
              averageScore: a.averageScore
            })),
            byStudent: studentData.map(s => ({
              id: s.id,
              name: s.name,
              averageScore: s.averageScore
            }))
          }
        });
      } catch (error) {
        console.error('Error fetching progress data:', error);
        toast.error('Failed to load progress data');
      } finally {
        setLoading(false);
      }
    };

    fetchProgressData();
  }, [selectedClassroom]);

  if (!selectedClassroom) {
    return (
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8 text-center">
        <p className="text-lg text-gray-500 dark:text-gray-400">Please select a classroom to view progress</p>
        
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

  // Format number to fixed decimal places
  const formatNumber = (num, decimal = 1) => {
    return Number(num.toFixed(decimal));
  };

  return (
    <div className="space-y-6">
      {/* Panel Header */}
      <div>
        <h2 className="text-2xl font-semibold">Progress Tracking</h2>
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

      {loading ? (
        <div className="text-center p-8 bg-white dark:bg-gray-800 shadow-md rounded-lg">
          <p className="text-gray-500 dark:text-gray-400">Loading progress data...</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Students</h3>
              <p className="text-2xl font-bold mt-1">{progressData.students.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Assignments</h3>
              <p className="text-2xl font-bold mt-1">{progressData.assignments.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Average Score</h3>
              <p className="text-2xl font-bold mt-1">
                {formatNumber(progressData.performance.average)}%
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Completion Rate</h3>
              <p className="text-2xl font-bold mt-1">
                {formatNumber(progressData.students.reduce((sum, s) => sum + s.completionRate, 0) / 
                  (progressData.students.length || 1))}%
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 border-b-2 ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('assignments')}
              className={`px-4 py-2 border-b-2 ${
                activeTab === 'assignments'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Assignments
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`px-4 py-2 border-b-2 ${
                activeTab === 'students'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Students
            </button>
          </div>
          
          {/* Content based on active tab */}
          <div className="space-y-6">
            {activeTab === 'overview' && (
              <>
                {/* Time Range Selector */}
                <div className="flex justify-end">
                  <div className="inline-flex rounded-md shadow-sm" role="group">
                    <button
                      type="button"
                      onClick={() => setTimeRange('week')}
                      className={`px-4 py-2 text-sm font-medium rounded-l-md ${
                        timeRange === 'week'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      Week
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimeRange('month')}
                      className={`px-4 py-2 text-sm font-medium ${
                        timeRange === 'month'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      Month
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimeRange('all')}
                      className={`px-4 py-2 text-sm font-medium rounded-r-md ${
                        timeRange === 'all'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      All Time
                    </button>
                  </div>
                </div>

                {/* Activity Over Time Chart */}
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                  <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                    <h3 className="font-semibold">Activity Over Time</h3>
                  </div>
                  <div className="p-4">
                    <ProgressChart 
                      data={progressData.completion.byDay} 
                      type="Activity"
                    />
                  </div>
                </div>

                {/* Performance by Assignment Chart */}
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                  <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                    <h3 className="font-semibold">Performance by Assignment</h3>
                  </div>
                  <div className="p-4">
                    <ProgressChart 
                      data={progressData.performance.byAssignment} 
                      type="Assignment Performance"
                    />
                  </div>
                </div>

                {/* Completion Rate by Student Chart */}
                <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                  <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                    <h3 className="font-semibold">Completion Rate by Student</h3>
                  </div>
                  <div className="p-4">
                    <ProgressChart 
                      data={progressData.completion.byStudent} 
                      type="Student Completion"
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'assignments' && (
              <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                  <h3 className="font-semibold">Assignment Progress</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                      <tr>
                        <th className="p-4">Assignment</th>
                        <th className="p-4">Due Date</th>
                        <th className="p-4">Submissions</th>
                        <th className="p-4">Average Score</th>
                        <th className="p-4">Completion Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {progressData.assignments.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-4 text-center text-gray-500 dark:text-gray-400">
                            No assignments found for this classroom.
                          </td>
                        </tr>
                      ) : (
                        progressData.assignments.map(assignment => (
                          <tr key={assignment.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                            <td className="p-4 font-medium text-gray-900 dark:text-white">
                              {assignment.title}
                            </td>
                            <td className="p-4 text-gray-600 dark:text-gray-300">
                              {new Date(assignment.dueDate).toLocaleDateString()}
                            </td>
                            <td className="p-4 text-gray-600 dark:text-gray-300">
                              {assignment.submissions.length} / {progressData.students.length}
                            </td>
                            <td className="p-4">
                              <span className={`font-medium ${
                                assignment.averageScore >= 70 
                                  ? 'text-green-600 dark:text-green-400' 
                                  : assignment.averageScore >= 50 
                                    ? 'text-yellow-600 dark:text-yellow-400' 
                                    : 'text-red-600 dark:text-red-400'
                              }`}>
                                {formatNumber(assignment.averageScore)}%
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center">
                                <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mr-2">
                                  <div 
                                    className={`h-2.5 rounded-full ${
                                      assignment.completionRate >= 70
                                        ? 'bg-green-600'
                                        : assignment.completionRate >= 50
                                          ? 'bg-yellow-500'
                                          : 'bg-red-600'
                                    }`}
                                    style={{ width: `${assignment.completionRate}%` }}
                                  ></div>
                                </div>
                                <span>{formatNumber(assignment.completionRate)}%</span>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'students' && (
              <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                  <h3 className="font-semibold">Student Progress</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                      <tr>
                        <th className="p-4">Student</th>
                        <th className="p-4">Assignments Completed</th>
                        <th className="p-4">Average Score</th>
                        <th className="p-4">Completion Rate</th>
                        <th className="p-4">Progress</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {progressData.students.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-4 text-center text-gray-500 dark:text-gray-400">
                            No students found for this classroom.
                          </td>
                        </tr>
                      ) : (
                        progressData.students.map(student => (
                          <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                            <td className="p-4">
                              <div className="font-medium text-gray-900 dark:text-white">{student.name}</div>
                              <div className="text-gray-500 dark:text-gray-400 text-xs">{student.email}</div>
                            </td>
                            <td className="p-4 text-gray-600 dark:text-gray-300">
                              {student.assignments} / {progressData.assignments.length}
                            </td>
                            <td className="p-4">
                              <span className={`font-medium ${
                                student.averageScore >= 70 
                                  ? 'text-green-600 dark:text-green-400' 
                                  : student.averageScore >= 50 
                                    ? 'text-yellow-600 dark:text-yellow-400' 
                                    : 'text-red-600 dark:text-red-400'
                              }`}>
                                {formatNumber(student.averageScore)}%
                              </span>
                            </td>
                            <td className="p-4 text-gray-600 dark:text-gray-300">
                              {formatNumber(student.completionRate)}%
                            </td>
                            <td className="p-4">
                              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                <div 
                                  className={`h-2.5 rounded-full ${
                                    student.completionRate >= 70
                                      ? 'bg-green-600'
                                      : student.completionRate >= 50
                                        ? 'bg-yellow-500'
                                        : 'bg-red-600'
                                  }`}
                                  style={{ width: `${student.completionRate}%` }}
                                ></div>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ProgressPanel;