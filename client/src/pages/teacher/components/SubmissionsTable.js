import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assignmentAPI } from '../../../services/api';

const SubmissionsTable = ({ classroomId }) => {
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const fetchSubmissions = async () => {
      if (!classroomId) return;
      
      try {
        setLoading(true);
        
        // In a real implementation, you would fetch submissions for the classroom
        // For now, we'll use a mock implementation
        setTimeout(() => {
          setSubmissions([
            {
              _id: 'sub1',
              student: { name: 'Alex Johnson', _id: 'student1' },
              assignment: { title: 'Basic Arrays', _id: 'assignment1' },
              submittedAt: new Date('2025-09-22T10:30:00'),
              status: 'submitted'
            },
            {
              _id: 'sub2',
              student: { name: 'Taylor Wilson', _id: 'student2' },
              assignment: { title: 'Functions Introduction', _id: 'assignment2' },
              submittedAt: new Date('2025-09-21T15:45:00'),
              status: 'submitted'
            },
            {
              _id: 'sub3',
              student: { name: 'Morgan Lee', _id: 'student3' },
              assignment: { title: 'Basic Arrays', _id: 'assignment1' },
              submittedAt: new Date('2025-09-20T09:15:00'),
              status: 'submitted'
            }
          ]);
          setLoading(false);
        }, 500);
        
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
          {submissions.map((submission) => (
            <tr key={submission._id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{submission.student.name}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{submission.assignment.title}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-500">
                  {submission.submittedAt.toLocaleDateString()} at {submission.submittedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                  {submission.status}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <Link to={`/assignment/${submission.assignment._id}`} className="text-blue-600 hover:text-blue-900">
                  View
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