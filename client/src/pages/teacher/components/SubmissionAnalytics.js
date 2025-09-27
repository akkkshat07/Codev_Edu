import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../../../services/api';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const SubmissionAnalytics = ({ classroomId, studentId }) => {
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState({
    submissionsByDate: [],
    gradeTrends: [],
    skillBreakdown: [],
    improvementAreas: []
  });

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        
        // In a production environment, we would make API calls to fetch actual data
        // For this prototype, we'll use mock data but structure it as if from an API
        
        let data;
        // This would be replaced with actual API calls in production
        if (studentId) {
          // Get student-specific analytics
          // data = await analyticsAPI.getStudentAnalytics(classroomId, studentId);
          
          // Mock student data
          data = {
            submissionsByDate: [
              { date: '2025-08-01', count: 1 },
              { date: '2025-08-08', count: 1 },
              { date: '2025-08-15', count: 0 },
              { date: '2025-08-22', count: 1 },
              { date: '2025-08-29', count: 0 },
              { date: '2025-09-05', count: 1 },
              { date: '2025-09-12', count: 1 },
              { date: '2025-09-19', count: 0 },
              { date: '2025-09-26', count: 1 }
            ],
            gradeTrends: [
              { assignment: 'Intro to Variables', score: 70 },
              { assignment: 'Functions Basics', score: 75 },
              { assignment: 'Arrays & Loops', score: 68 },
              { assignment: 'Object Fundamentals', score: 82 },
              { assignment: 'DOM Manipulation', score: 88 },
              { assignment: 'API Requests', score: 85 }
            ],
            skillBreakdown: [
              { skill: 'Problem Solving', score: 80 },
              { skill: 'Code Quality', score: 70 },
              { skill: 'Algorithm Efficiency', score: 65 },
              { skill: 'Code Style', score: 75 }
            ],
            improvementAreas: [
              { name: 'Variable Naming', value: 40 },
              { name: 'Error Handling', value: 30 },
              { name: 'Code Comments', value: 15 },
              { name: 'Algorithm Choice', value: 10 },
              { name: 'Testing', value: 5 }
            ]
          };
        } else {
          // Get classroom-level analytics
          // data = await analyticsAPI.getClassroomAnalytics(classroomId);
          
          // Mock classroom data
          data = {
            submissionsByDate: [
              { date: '2025-08-01', count: 3 },
              { date: '2025-08-08', count: 5 },
              { date: '2025-08-15', count: 2 },
              { date: '2025-08-22', count: 7 },
              { date: '2025-08-29', count: 4 },
              { date: '2025-09-05', count: 6 },
              { date: '2025-09-12', count: 8 },
              { date: '2025-09-19', count: 5 },
              { date: '2025-09-26', count: 9 }
            ],
            gradeTrends: [
              { assignment: 'Intro to Variables', score: 75 },
              { assignment: 'Functions Basics', score: 82 },
              { assignment: 'Arrays & Loops', score: 78 },
              { assignment: 'Object Fundamentals', score: 85 },
              { assignment: 'DOM Manipulation', score: 90 },
              { assignment: 'API Requests', score: 88 }
            ],
            skillBreakdown: [
              { skill: 'Problem Solving', score: 85 },
              { skill: 'Code Quality', score: 76 },
              { skill: 'Algorithm Efficiency', score: 68 },
              { skill: 'Code Style', score: 82 }
            ],
            improvementAreas: [
              { name: 'Variable Naming', value: 35 },
              { name: 'Error Handling', value: 25 },
              { name: 'Code Comments', value: 20 },
              { name: 'Algorithm Choice', value: 15 },
              { name: 'Testing', value: 5 }
            ]
          };
        }
        
        setAnalyticsData(data);
        setLoading(false);
        
      } catch (error) {
        console.error('Error fetching analytics data:', error);
        setLoading(false);
      }
    };
    
    if (classroomId) {
      fetchAnalyticsData();
    }
  }, [classroomId, studentId]);
  
  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];
  
  if (loading) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Loading analytics data...</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold mb-4">Submission Analytics</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submission Frequency */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Submission Frequency</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData.submissionsByDate}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={(date) => {
                  const d = new Date(date);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }} />
                <YAxis />
                <Tooltip formatter={(value) => [`${value} submissions`, 'Count']} />
                <Bar dataKey="count" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Grade Trends */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Grade Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analyticsData.gradeTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="assignment" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => [`${value}%`, 'Score']} />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#10B981"
                  strokeWidth={2}
                  activeDot={{ r: 8 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Skills Breakdown */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Skills Assessment</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                layout="vertical" 
                data={analyticsData.skillBreakdown}
                margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="skill" type="category" tick={{ fontSize: 12 }} width={120} />
                <Tooltip formatter={(value) => [`${value}/100`, 'Score']} />
                <Bar dataKey="score" fill="#8884d8">
                  {analyticsData.skillBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Areas for Improvement */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Areas for Improvement</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analyticsData.improvementAreas}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {analyticsData.improvementAreas.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}%`, 'Frequency']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* AI-Generated Recommendations */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">
          AI-Powered {studentId ? 'Student-Specific' : 'Classroom'} Recommendations
        </h3>
        
        <div className="space-y-4">
          {studentId ? (
            // Student-specific recommendations
            <>
              <div className="flex items-start p-4 bg-blue-50 rounded-lg">
                <div className="flex-shrink-0 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-md font-semibold text-blue-800">Improve Testing Approach</h4>
                  <p className="text-sm text-gray-700 mt-1">
                    This student is consistently submitting code without adequate testing. Suggest resources on unit testing fundamentals and provide 1-on-1 guidance on test case creation.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start p-4 bg-yellow-50 rounded-lg">
                <div className="flex-shrink-0 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-md font-semibold text-yellow-800">Focus on Submission Timeliness</h4>
                  <p className="text-sm text-gray-700 mt-1">
                    This student has submitted several assignments late. Consider discussing time management strategies or offering deadline flexibility when appropriate.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start p-4 bg-green-50 rounded-lg">
                <div className="flex-shrink-0 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-md font-semibold text-green-800">Positive Trend in Problem Solving</h4>
                  <p className="text-sm text-gray-700 mt-1">
                    This student shows strong growth in problem-solving skills. Consider providing more challenging assignments or offering an advanced project to maintain engagement.
                  </p>
                </div>
              </div>
            </>
          ) : (
            // Classroom-wide recommendations
            <>
              <div className="flex items-start p-4 bg-blue-50 rounded-lg">
                <div className="flex-shrink-0 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-md font-semibold text-blue-800">Focus on Algorithm Efficiency</h4>
                  <p className="text-sm text-gray-700 mt-1">
                    Students show a need for improvement in algorithmic thinking. Consider adding focused exercises on time complexity analysis and optimization techniques.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start p-4 bg-purple-50 rounded-lg">
                <div className="flex-shrink-0 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-md font-semibold text-purple-800">Implement Peer Code Reviews</h4>
                  <p className="text-sm text-gray-700 mt-1">
                    Variable naming and code style could be improved through structured peer review sessions. This would help students see different approaches to the same problem.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start p-4 bg-green-50 rounded-lg">
                <div className="flex-shrink-0 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-md font-semibold text-green-800">Error Handling Workshops</h4>
                  <p className="text-sm text-gray-700 mt-1">
                    Students are consistently missing proper error handling in their code. Consider running targeted workshops on defensive programming and exception handling practices.
                  </p>
                </div>
              </div>
            </>
          )}
          
          <div className="mt-6 flex justify-end">
            <button className="text-blue-600 hover:text-blue-800 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh AI Recommendations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmissionAnalytics;