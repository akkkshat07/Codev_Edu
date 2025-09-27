import React, { useState, useEffect } from 'react';
import SubmissionAnalytics from '../components/SubmissionAnalytics';
import ApiKeyAlert from '../../../components/common/ApiKeyAlert';

const AnalyticsPanel = ({ classroom }) => {
  const [selectedView, setSelectedView] = useState('classroom');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    if (classroom && classroom.students) {
      setStudents(classroom.students.filter(s => s.isActive).map(s => s.user));
      setSelectedStudent(null);
    }
  }, [classroom]);

  const handleViewChange = (view) => {
    setSelectedView(view);
    if (view === 'classroom') {
      setSelectedStudent(null);
    } else if (view === 'student' && students.length > 0 && !selectedStudent) {
      setSelectedStudent(students[0]._id);
    }
  };

  const handleStudentChange = (e) => {
    setSelectedStudent(e.target.value);
  };

  if (!classroom) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Select a classroom to view analytics</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <ApiKeyAlert />
      
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">{classroom.name} Analytics</h2>
          <p className="text-gray-600">{classroom.description}</p>
        </div>
        
        <div className="flex items-center">
          <div className="mr-4">
            <select
              value={selectedView}
              onChange={(e) => handleViewChange(e.target.value)}
              className="py-2 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="classroom">Classroom Overview</option>
              <option value="student">Individual Student</option>
            </select>
          </div>
          
          {selectedView === 'student' && (
            <select
              value={selectedStudent || ''}
              onChange={handleStudentChange}
              className="py-2 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>Select a student</option>
              {students.map(student => (
                <option key={student._id} value={student._id}>
                  {student.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
      
      <SubmissionAnalytics 
        classroomId={classroom._id}
        studentId={selectedView === 'student' ? selectedStudent : null}
      />
    </div>
  );
};

export default AnalyticsPanel;