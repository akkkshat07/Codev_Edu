import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const StudentClassroomList = ({ classrooms }) => {
  if (!classrooms || classrooms.length === 0) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg text-center">
        <p className="text-gray-500">You haven't joined any classrooms yet. Use a join code to enroll in a class.</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <div className="p-4 border-b">
        <h2 className="text-xl font-semibold">Your Enrolled Classes</h2>
      </div>
      
      <ul className="divide-y divide-gray-200">
        {classrooms.map((classroom) => (
          <li key={classroom._id} className="hover:bg-gray-50">
            <Link to={`/classroom/${classroom._id}`} className="block p-4">
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-medium text-blue-600">
                  {classroom.name}
                </h3>
                <span className="text-sm text-gray-500">
                  Joined {formatDistanceToNow(new Date(classroom.joinedAt || classroom.updatedAt), { addSuffix: true })}
                </span>
              </div>
              
              {classroom.description && (
                <p className="mt-1 text-gray-600">{classroom.description}</p>
              )}
              
              <div className="mt-3 flex items-center gap-4">
                <div className="flex items-center text-sm">
                  <span className="text-gray-500 mr-1">Teacher:</span>
                  <span>{classroom.teacher?.name || 'Unknown'}</span>
                </div>
                
                {classroom.pendingAssignments > 0 && (
                  <div className="flex items-center text-sm text-orange-600">
                    <span>{classroom.pendingAssignments} pending assignments</span>
                  </div>
                )}
              </div>
            </Link>
            
            {/* Quick access to assignments */}
            {classroom.recentAssignments && classroom.recentAssignments.length > 0 && (
              <div className="mt-2 px-4 pb-3">
                <p className="text-xs text-gray-500 mb-1">Active assignments:</p>
                <div className="flex flex-wrap gap-2">
                  {classroom.recentAssignments.slice(0, 2).map(assignment => (
                    <Link 
                      key={assignment._id}
                      to={`/session/${assignment._id}`}
                      className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded flex items-center hover:bg-blue-100"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                      </svg>
                      {assignment.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StudentClassroomList;