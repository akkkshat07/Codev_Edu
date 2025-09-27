import React, { useState, useEffect } from 'react';
import { classroomAPI } from '../../../services/api';
import toast from 'react-hot-toast';

const AttendancePanel = ({ classrooms, selectedClassroom, onClassroomChange }) => {
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [dates, setDates] = useState([]);
  const [attendanceData, setAttendanceData] = useState({});
  const [viewMode, setViewMode] = useState('calendar'); // calendar or list
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Generate mock attendance data since we don't have this API yet
  useEffect(() => {
    if (!selectedClassroom) return;

    const fetchAttendanceData = async () => {
      try {
        setLoading(true);
        
        // Get classroom details with students
        const response = await classroomAPI.get(selectedClassroom._id);
        const classroomDetails = response.data.data.classroom;
        const fetchedStudents = classroomDetails.students.filter(s => s.isActive);
        setStudents(fetchedStudents);
        
        // Generate mock dates for the past 14 days
        const mockDates = [];
        const today = new Date();
        for (let i = 13; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);
          mockDates.push(date.toISOString().split('T')[0]);
        }
        setDates(mockDates);
        
        // Generate mock attendance data
        const mockAttendanceData = {};
        fetchedStudents.forEach(student => {
          mockAttendanceData[student.user._id] = {};
          
          mockDates.forEach(date => {
            // Random attendance status with higher probability of present
            const rand = Math.random();
            let status;
            if (rand < 0.7) status = 'present';
            else if (rand < 0.85) status = 'absent';
            else status = 'late';
            
            mockAttendanceData[student.user._id][date] = status;
          });
        });
        
        setAttendanceData(mockAttendanceData);
      } catch (error) {
        console.error('Error fetching attendance data:', error);
        toast.error('Failed to load attendance data');
      } finally {
        setLoading(false);
      }
    };

    fetchAttendanceData();
  }, [selectedClassroom]);

  const updateAttendance = (studentId, date, status) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [date]: status
      }
    }));
    
    // In a real app, this would be an API call
    toast.success('Attendance updated');
  };

  const getAttendanceStats = (studentId) => {
    if (!attendanceData[studentId]) return { present: 0, absent: 0, late: 0 };
    
    const studentAttendance = attendanceData[studentId];
    const stats = { present: 0, absent: 0, late: 0 };
    
    Object.values(studentAttendance).forEach(status => {
      if (stats[status] !== undefined) {
        stats[status]++;
      }
    });
    
    return stats;
  };

  const getDailyAttendanceStats = (date) => {
    const stats = { present: 0, absent: 0, late: 0, total: students.length };
    
    students.forEach(student => {
      const studentId = student.user._id;
      if (attendanceData[studentId] && attendanceData[studentId][date]) {
        const status = attendanceData[studentId][date];
        stats[status]++;
      }
    });
    
    return stats;
  };

  const getTotalAttendanceRate = () => {
    let totalPresent = 0;
    let totalDays = 0;
    
    Object.values(attendanceData).forEach(studentData => {
      Object.values(studentData).forEach(status => {
        totalDays++;
        if (status === 'present') {
          totalPresent++;
        }
      });
    });
    
    return totalDays > 0 ? (totalPresent / totalDays) * 100 : 0;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present':
        return 'bg-green-500 dark:bg-green-600';
      case 'absent':
        return 'bg-red-500 dark:bg-red-600';
      case 'late':
        return 'bg-yellow-500 dark:bg-yellow-600';
      default:
        return 'bg-gray-300 dark:bg-gray-600';
    }
  };

  if (!selectedClassroom) {
    return (
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8 text-center">
        <p className="text-lg text-gray-500 dark:text-gray-400">Please select a classroom to view attendance</p>
        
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
      <div>
        <h2 className="text-2xl font-semibold">Attendance Tracking</h2>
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
          <p className="text-gray-500 dark:text-gray-400">Loading attendance data...</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Students</h3>
              <p className="text-2xl font-bold mt-1">{students.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Attendance Rate</h3>
              <p className="text-2xl font-bold mt-1">{Math.round(getTotalAttendanceRate())}%</p>
            </div>
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Today's Attendance</h3>
              <div className="flex items-center mt-1 space-x-2">
                <div className="h-3 w-3 rounded-full bg-green-500"></div>
                <span className="text-sm">
                  {getDailyAttendanceStats(dates[dates.length - 1]).present} present
                </span>
                <div className="h-3 w-3 rounded-full bg-red-500"></div>
                <span className="text-sm">
                  {getDailyAttendanceStats(dates[dates.length - 1]).absent} absent
                </span>
                <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                <span className="text-sm">
                  {getDailyAttendanceStats(dates[dates.length - 1]).late} late
                </span>
              </div>
            </div>
          </div>

          {/* Toggle View Mode */}
          <div className="flex justify-between">
            <div className="inline-flex rounded-md shadow-sm" role="group">
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`px-4 py-2 text-sm font-medium rounded-l-md ${
                  viewMode === 'calendar'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                Calendar View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 text-sm font-medium rounded-r-md ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                List View
              </button>
            </div>

            {viewMode === 'list' && (
              <div>
                <select
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  {dates.map(date => (
                    <option key={date} value={date}>
                      {new Date(date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Attendance Table */}
          <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
            <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
              <h3 className="font-semibold">
                {viewMode === 'calendar' ? 'Attendance Calendar' : `Attendance for ${new Date(selectedDate).toLocaleDateString()}`}
              </h3>
            </div>

            {viewMode === 'calendar' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    <tr>
                      <th className="p-4 whitespace-nowrap">Student</th>
                      {dates.map(date => (
                        <th key={date} className="p-4 text-center whitespace-nowrap">
                          {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </th>
                      ))}
                      <th className="p-4 whitespace-nowrap text-center">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {students.map(student => {
                      const stats = getAttendanceStats(student.user._id);
                      const attendanceRate = dates.length > 0 
                        ? Math.round((stats.present / dates.length) * 100) 
                        : 0;
                      
                      return (
                        <tr key={student.user._id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                          <td className="p-4 whitespace-nowrap">
                            <div className="font-medium text-gray-900 dark:text-white">{student.user.name}</div>
                            <div className="text-gray-500 dark:text-gray-400 text-xs">{student.user.email}</div>
                          </td>
                          
                          {dates.map(date => {
                            const status = attendanceData[student.user._id]?.[date] || 'absent';
                            
                            return (
                              <td key={date} className="p-4 text-center">
                                <div className="relative inline-block">
                                  <button
                                    className={`w-6 h-6 rounded-full ${getStatusColor(status)}`}
                                    onClick={() => {
                                      const nextStatus = status === 'present' 
                                        ? 'absent' 
                                        : status === 'absent' 
                                          ? 'late' 
                                          : 'present';
                                      updateAttendance(student.user._id, date, nextStatus);
                                    }}
                                    title={`Click to change status (current: ${status})`}
                                  ></button>
                                </div>
                              </td>
                            );
                          })}
                          
                          <td className="p-4 text-center">
                            <div className="flex justify-center items-center space-x-2">
                              <div className="flex items-center">
                                <div className="h-3 w-3 rounded-full bg-green-500 mr-1"></div>
                                <span>{stats.present}</span>
                              </div>
                              <div className="flex items-center">
                                <div className="h-3 w-3 rounded-full bg-red-500 mr-1"></div>
                                <span>{stats.absent}</span>
                              </div>
                              <div className="flex items-center">
                                <div className="h-3 w-3 rounded-full bg-yellow-500 mr-1"></div>
                                <span>{stats.late}</span>
                              </div>
                              <span className={`font-medium ml-2 ${
                                attendanceRate >= 80 
                                  ? 'text-green-600 dark:text-green-400' 
                                  : attendanceRate >= 60 
                                    ? 'text-yellow-600 dark:text-yellow-400' 
                                    : 'text-red-600 dark:text-red-400'
                              }`}>
                                {attendanceRate}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    <tr>
                      <th className="p-4">Student</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {students.map(student => {
                      const status = attendanceData[student.user._id]?.[selectedDate] || 'absent';
                      
                      return (
                        <tr key={student.user._id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                          <td className="p-4">
                            <div className="font-medium text-gray-900 dark:text-white">{student.user.name}</div>
                            <div className="text-gray-500 dark:text-gray-400 text-xs">{student.user.email}</div>
                          </td>
                          <td className="p-4">
                            <div className="flex justify-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                status === 'present' 
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                  : status === 'absent' 
                                    ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              }`}>
                                <span className={`w-2 h-2 mr-1 rounded-full ${getStatusColor(status)}`}></span>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex rounded-md shadow-sm" role="group">
                              <button
                                type="button"
                                onClick={() => updateAttendance(student.user._id, selectedDate, 'present')}
                                className={`px-3 py-1 text-xs font-medium rounded-l-md ${
                                  status === 'present'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                                }`}
                              >
                                Present
                              </button>
                              <button
                                type="button"
                                onClick={() => updateAttendance(student.user._id, selectedDate, 'absent')}
                                className={`px-3 py-1 text-xs font-medium ${
                                  status === 'absent'
                                    ? 'bg-red-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                                }`}
                              >
                                Absent
                              </button>
                              <button
                                type="button"
                                onClick={() => updateAttendance(student.user._id, selectedDate, 'late')}
                                className={`px-3 py-1 text-xs font-medium rounded-r-md ${
                                  status === 'late'
                                    ? 'bg-yellow-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
                                }`}
                              >
                                Late
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          
          {/* Legend */}
          <div className="p-4 bg-white dark:bg-gray-800 shadow-md rounded-lg">
            <h3 className="font-medium mb-2">Legend</h3>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center">
                <div className="h-4 w-4 rounded-full bg-green-500 mr-2"></div>
                <span className="text-sm">Present</span>
              </div>
              <div className="flex items-center">
                <div className="h-4 w-4 rounded-full bg-red-500 mr-2"></div>
                <span className="text-sm">Absent</span>
              </div>
              <div className="flex items-center">
                <div className="h-4 w-4 rounded-full bg-yellow-500 mr-2"></div>
                <span className="text-sm">Late</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Click on the status dots to toggle between Present, Absent, and Late in Calendar view.
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default AttendancePanel;