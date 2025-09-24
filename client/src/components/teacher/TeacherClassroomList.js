import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const TeacherClassroomList = ({ classrooms, onJoinCodeClick }) => {
  // Function to handle clicking on a join code (for copying)
  const handleJoinCodeClick = (code, classroomName) => {
    navigator.clipboard.writeText(code);
    if (onJoinCodeClick) {
      onJoinCodeClick(code, classroomName);
    }
  };

  if (!classrooms || classrooms.length === 0) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg text-center">
        <p className="text-gray-500">No classrooms found. Create your first classroom to get started.</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <div className="p-4 border-b">
        <h2 className="text-xl font-semibold">Your Classrooms</h2>
      </div>
      
      <ul className="divide-y divide-gray-200">
        {classrooms.map((classroom) => (
          <li key={classroom._id} className="hover:bg-gray-50">
            <div className="p-4">
              <div className="flex justify-between items-start">
                <Link 
                  to={`/classroom/${classroom._id}`}
                  className="text-lg font-medium text-blue-600 hover:text-blue-800"
                >
                  {classroom.name}
                </Link>
                <span className="text-sm text-gray-500">
                  {formatDistanceToNow(new Date(classroom.createdAt), { addSuffix: true })}
                </span>
              </div>
              
              {classroom.description && (
                <p className="mt-1 text-gray-600">{classroom.description}</p>
              )}
              
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <div className="flex items-center">
                  <span className="text-sm text-gray-500 mr-1">Students:</span>
                  <span className="font-medium">{classroom.students?.length || 0}</span>
                </div>
                
                <div 
                  className="flex items-center cursor-pointer bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-sm"
                  onClick={() => handleJoinCodeClick(classroom.code, classroom.name)}
                  title="Click to copy join code"
                >
                  <span className="text-gray-500 mr-1">Join Code:</span>
                  <span className="font-medium">{classroom.code}</span>
                </div>
                
                <Link 
                  to={`/classroom/${classroom._id}/assignments/new`}
                  className="ml-auto text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md transition duration-200"
                >
                  New Assignment
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TeacherClassroomList;