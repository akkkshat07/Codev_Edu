import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { classroomAPI } from '../../../services/api';

const SubmissionsTable = ({ classroomId }) => {
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const fetchSubmissions = async () => {
      if (!classroomId) return;
      
      try {
        setLoading(true);
        
        // Fetch all submissions for this classroom
        const response = await classroomAPI.getSubmissions(classroomId);
        const submissions = response.data.data.submissions || [];
        
        setSubmissions(submissions);
        setLoading(false);
        
      } catch (error) {
        console.error('Error fetching submissions:', error);
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [classroomId]);

  if (loading) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Loading submissions...</p>
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">No submissions yet</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Student
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Assignment
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Submitted
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {submissions.map((session) => (
            <tr key={session._id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{session.student.name}</div>
                <div className="text-sm text-gray-500">{session.student.email}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{session.assignment.title}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-500">
                  {session.submission?.submittedAt 
                    ? new Date(session.submission.submittedAt).toLocaleDateString() + ' at ' + 
                      new Date(session.submission.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'Not submitted'
                  }
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  session.submission?.isSubmitted 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {session.submission?.isSubmitted ? 'Submitted' : 'In Progress'}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <Link 
                  to={`/observe/${session._id}`} 
                  className="text-blue-600 hover:text-blue-900 mr-2"
                >
                  Review
                </Link>
                <Link 
                  to={`/assignment/${session.assignment._id}`} 
                  className="text-blue-600 hover:text-blue-900"
                >
                  View Assignment
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SubmissionsTable;