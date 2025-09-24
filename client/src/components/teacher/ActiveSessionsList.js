import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSocket } from '../../contexts/SocketContext';
import { format } from 'date-fns';
import { ExternalLink, Clock, AlertCircle, Eye, Code } from 'lucide-react';

const ActiveSessionsList = ({ classroomId }) => {
  const [activeSessions, setActiveSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addEventListener, removeEventListener, startObservation } = useSocket();

  // Fetch active sessions on component mount
  useEffect(() => {
    // Fetch active sessions from the socket
    const handleClassroomStatus = (data) => {
      if (data.activeSessions) {
        setActiveSessions(data.activeSessions);
      }
      setLoading(false);
    };

    // Set up listeners
    addEventListener('classroom-status', handleClassroomStatus);
    
    // Request active sessions
    // This would emit a socket event to the server requesting active sessions
    // The server would respond with classroom-status event
    
    // Clean up
    return () => {
      removeEventListener('classroom-status', handleClassroomStatus);
    };
  }, [classroomId, addEventListener, removeEventListener]);

  // Handle real-time updates to sessions
  useEffect(() => {
    const handleStudentJoined = (data) => {
      if (data.session && data.session.classroom === classroomId) {
        setActiveSessions(prev => {
          // Check if session already exists in the list
          const exists = prev.some(s => s._id === data.session._id);
          if (exists) {
            return prev.map(s => s._id === data.session._id ? data.session : s);
          } else {
            return [...prev, data.session];
          }
        });
      }
    };

    const handleStudentLeft = (data) => {
      if (data.sessionId) {
        setActiveSessions(prev => prev.filter(s => s._id !== data.sessionId));
      }
    };

    const handleStudentCodeUpdate = (data) => {
      if (data.sessionId) {
        setActiveSessions(prev => 
          prev.map(s => {
            if (s._id === data.sessionId) {
              return {
                ...s,
                lastActivity: data.lastActivity,
                strugglingIndicators: data.strugglingIndicators
              };
            }
            return s;
          })
        );
      }
    };

    // Set up listeners
    addEventListener('student-joined', handleStudentJoined);
    addEventListener('student-left', handleStudentLeft);
    addEventListener('student-code-update', handleStudentCodeUpdate);

    // Clean up
    return () => {
      removeEventListener('student-joined', handleStudentJoined);
      removeEventListener('student-left', handleStudentLeft);
      removeEventListener('student-code-update', handleStudentCodeUpdate);
    };
  }, [classroomId, addEventListener, removeEventListener]);

  // Start observation of a student
  const handleStartObservation = (sessionId, studentId) => {
    startObservation(sessionId, studentId);
  };

  if (loading) {
    return (
      <div className="text-center py-6">
        <p className="text-gray-500 text-sm">Loading active sessions...</p>
      </div>
    );
  }

  if (activeSessions.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-md p-4 text-center">
        <p className="text-gray-500">No students currently active in this classroom.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
      <div className="bg-gray-50 p-3 border-b">
        <h3 className="font-medium">Active Student Sessions</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-700">
            <tr>
              <th className="px-4 py-2 text-left">Student</th>
              <th className="px-4 py-2 text-left">Assignment</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Last Activity</th>
              <th className="px-4 py-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {activeSessions.map((session) => (
              <tr key={session._id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  {session.student.name}
                </td>
                <td className="px-4 py-3">
                  {session.assignment.title}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center">
                    {session.strugglingIndicators?.isStruggling ? (
                      <span className="flex items-center text-yellow-700">
                        <AlertCircle size={14} className="mr-1" />
                        Struggling
                      </span>
                    ) : (
                      <span className="flex items-center text-green-700">
                        <Code size={14} className="mr-1" />
                        Coding
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="flex items-center text-gray-500">
                    <Clock size={14} className="mr-1" />
                    {session.lastActivity ? format(new Date(session.lastActivity), 'h:mm a') : 'N/A'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <Link
                    to={`/observe/${session._id}`}
                    className="inline-flex items-center px-2.5 py-1.5 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 mr-2"
                    onClick={() => handleStartObservation(session._id, session.student._id)}
                  >
                    <Eye size={14} className="mr-1" />
                    Observe
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActiveSessionsList;