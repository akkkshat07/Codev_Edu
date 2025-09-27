const Assignment = require('../models/Assignment');
const Classroom = require('../models/Classroom');
const User = require('../models/User');
const Session = require('../models/Session');
const SubmissionReview = require('../models/SubmissionReview');
const aiService = require('../services/aiService');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Helper function to check if teacher has access to classroom
const validateTeacherAccess = async (teacherId, classroomId) => {
  const classroom = await Classroom.findOne({ 
    _id: classroomId,
    teacher: teacherId
  });
  
  if (!classroom) {
    throw new AppError('You do not have access to this classroom or it does not exist', 404);
  }
  
  return classroom;
};

// Get classroom-level analytics
exports.getClassroomAnalytics = catchAsync(async (req, res, next) => {
  const { classroomId } = req.params;
  const teacherId = req.user.id;
  
  // Verify teacher has access to this classroom
  const classroom = await validateTeacherAccess(teacherId, classroomId);
  
  // Get all assignments for this classroom
  const assignments = await Assignment.find({ classroom: classroomId });
  
  // Get all sessions (submissions) for these assignments
  const sessions = await Session.find({ 
    assignment: { $in: assignments.map(a => a._id) },
    submitted: true
  }).populate('student');
  
  // Get all reviews for these sessions
  const reviews = await SubmissionReview.find({
    session: { $in: sessions.map(s => s._id) }
  });
  
  // Calculate various metrics
  // (In a real implementation, this would be more sophisticated with proper aggregations)
  
  // Mock analytics data structure
  const analyticsData = {
    submissionsByDate: [],
    gradeTrends: [],
    skillBreakdown: [],
    improvementAreas: []
  };
  
  // Group submissions by date
  const submissionsByDate = {};
  sessions.forEach(session => {
    const date = session.submittedAt.toISOString().split('T')[0];
    submissionsByDate[date] = (submissionsByDate[date] || 0) + 1;
  });
  
  analyticsData.submissionsByDate = Object.keys(submissionsByDate).map(date => ({
    date,
    count: submissionsByDate[date]
  }));
  
  // Calculate grade trends by assignment
  const gradesByAssignment = {};
  sessions.forEach(session => {
    const assignmentId = session.assignment.toString();
    if (!gradesByAssignment[assignmentId]) {
      gradesByAssignment[assignmentId] = {
        scores: [],
        assignment: assignments.find(a => a._id.toString() === assignmentId)?.title || 'Unknown'
      };
    }
    if (session.grade !== undefined) {
      gradesByAssignment[assignmentId].scores.push(session.grade);
    }
  });
  
  analyticsData.gradeTrends = Object.values(gradesByAssignment).map(data => ({
    assignment: data.assignment,
    score: data.scores.length ? 
      Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length) : 
      0
  }));
  
  // Skills breakdown (mock data for now)
  analyticsData.skillBreakdown = [
    { skill: 'Problem Solving', score: 85 },
    { skill: 'Code Quality', score: 76 },
    { skill: 'Algorithm Efficiency', score: 68 },
    { skill: 'Code Style', score: 82 }
  ];
  
  // Areas for improvement (mock data for now)
  analyticsData.improvementAreas = [
    { name: 'Variable Naming', value: 35 },
    { name: 'Error Handling', value: 25 },
    { name: 'Code Comments', value: 20 },
    { name: 'Algorithm Choice', value: 15 },
    { name: 'Testing', value: 5 }
  ];
  
  res.status(200).json({
    status: 'success',
    data: analyticsData
  });
});

// Get student-specific analytics
exports.getStudentAnalytics = catchAsync(async (req, res, next) => {
  const { classroomId, studentId } = req.params;
  const teacherId = req.user.id;
  
  // Verify teacher has access to this classroom
  const classroom = await validateTeacherAccess(teacherId, classroomId);
  
  // Verify student is in this classroom
  const studentInClassroom = classroom.students.some(s => 
    s.user.toString() === studentId && s.isActive
  );
  
  if (!studentInClassroom) {
    return next(new AppError('Student is not in this classroom', 404));
  }
  
  // Get all assignments for this classroom
  const assignments = await Assignment.find({ classroom: classroomId });
  
  // Get all sessions (submissions) for this student
  const sessions = await Session.find({ 
    assignment: { $in: assignments.map(a => a._id) },
    student: studentId,
    submitted: true
  });
  
  // Get all reviews for these sessions
  const reviews = await SubmissionReview.find({
    session: { $in: sessions.map(s => s._id) }
  });
  
  // Mock analytics data structure for student
  const analyticsData = {
    submissionsByDate: [],
    gradeTrends: [],
    skillBreakdown: [],
    improvementAreas: []
  };
  
  // Group submissions by date
  const submissionsByDate = {};
  sessions.forEach(session => {
    const date = session.submittedAt.toISOString().split('T')[0];
    submissionsByDate[date] = (submissionsByDate[date] || 0) + 1;
  });
  
  analyticsData.submissionsByDate = Object.keys(submissionsByDate).map(date => ({
    date,
    count: submissionsByDate[date]
  }));
  
  // Grade trends by assignment
  analyticsData.gradeTrends = sessions.map(session => {
    const assignment = assignments.find(a => 
      a._id.toString() === session.assignment.toString()
    );
    return {
      assignment: assignment?.title || 'Unknown',
      score: session.grade || 0
    };
  });
  
  // Student skills breakdown (mock data for now)
  analyticsData.skillBreakdown = [
    { skill: 'Problem Solving', score: 80 },
    { skill: 'Code Quality', score: 70 },
    { skill: 'Algorithm Efficiency', score: 65 },
    { skill: 'Code Style', score: 75 }
  ];
  
  // Student areas for improvement (mock data for now)
  analyticsData.improvementAreas = [
    { name: 'Variable Naming', value: 40 },
    { name: 'Error Handling', value: 30 },
    { name: 'Code Comments', value: 15 },
    { name: 'Algorithm Choice', value: 10 },
    { name: 'Testing', value: 5 }
  ];
  
  res.status(200).json({
    status: 'success',
    data: analyticsData
  });
});

// Get submission analytics
exports.getSubmissionAnalytics = catchAsync(async (req, res, next) => {
  const { classroomId } = req.params;
  const teacherId = req.user.id;
  
  // Verify teacher has access to this classroom
  await validateTeacherAccess(teacherId, classroomId);
  
  // Mock data for now
  const submissionAnalytics = {
    totalSubmissions: 127,
    onTimeSubmissions: 98,
    lateSubmissions: 29,
    averageSubmissionTime: '2.3 days before deadline',
    submissionTrend: [
      { week: 'Week 1', onTime: 20, late: 5 },
      { week: 'Week 2', onTime: 18, late: 7 },
      { week: 'Week 3', onTime: 22, late: 3 },
      { week: 'Week 4', onTime: 15, late: 10 },
      { week: 'Week 5', onTime: 23, late: 4 }
    ]
  };
  
  res.status(200).json({
    status: 'success',
    data: submissionAnalytics
  });
});

// Get performance analytics
exports.getPerformanceAnalytics = catchAsync(async (req, res, next) => {
  const { classroomId } = req.params;
  const teacherId = req.user.id;
  
  // Verify teacher has access to this classroom
  await validateTeacherAccess(teacherId, classroomId);
  
  // Mock data for now
  const performanceAnalytics = {
    averageGrade: 82,
    medianGrade: 85,
    gradeDistribution: [
      { range: '90-100', count: 5 },
      { range: '80-89', count: 8 },
      { range: '70-79', count: 6 },
      { range: '60-69', count: 4 },
      { range: 'Below 60', count: 2 }
    ],
    topPerformingStudents: [
      { id: '1', name: 'Alice Johnson', averageGrade: 94 },
      { id: '2', name: 'Bob Smith', averageGrade: 91 },
      { id: '3', name: 'Carol Williams', averageGrade: 89 }
    ],
    needsAttentionStudents: [
      { id: '4', name: 'David Brown', averageGrade: 58 },
      { id: '5', name: 'Eve Davis', averageGrade: 62 }
    ]
  };
  
  res.status(200).json({
    status: 'success',
    data: performanceAnalytics
  });
});

// Get AI teaching recommendations
exports.getTeachingRecommendations = catchAsync(async (req, res, next) => {
  const { classroomId } = req.params;
  const teacherId = req.user.id;
  
  // Verify teacher has access to this classroom
  const classroom = await validateTeacherAccess(teacherId, classroomId);
  
  // Get all assignments for this classroom
  const assignments = await Assignment.find({ classroom: classroomId });
  
  // Get all sessions (submissions) for these assignments
  const submissions = await Session.find({ 
    assignment: { $in: assignments.map(a => a._id) },
    submitted: true
  });
  
  // Check if API key is configured
  const AIAssistant = new aiService();
  let recommendations;
  
  try {
    // Check if API key exists
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('API key not configured');
    }
    
    // Validate the API key
    const isAPIKeyValid = await AIAssistant.validateAPIKey();
    
    if (isAPIKeyValid) {
      // Use AI service to generate recommendations
      recommendations = await AIAssistant.generateTeachingRecommendations(classroom, submissions);
    } else {
      throw new Error('API key validation failed');
    }
  } catch (error) {
    console.warn('AI service unavailable, using fallback recommendations:', error.message);
    
    // Fallback to mock data if AI service is unavailable
    recommendations = [
      {
        id: 1,
        title: 'Focus on Algorithm Efficiency',
        description: 'Students show a need for improvement in algorithmic thinking. Consider adding focused exercises on time complexity analysis and optimization techniques.',
        impact: 'high'
      },
      {
        id: 2,
        title: 'Implement Peer Code Reviews',
        description: 'Variable naming and code style could be improved through structured peer review sessions. This would help students see different approaches to the same problem.',
        impact: 'medium'
      },
      {
        id: 3,
        title: 'Error Handling Workshops',
        description: 'Students are consistently missing proper error handling in their code. Consider running targeted workshops on defensive programming and exception handling practices.',
        impact: 'high'
      },
      {
        id: 4,
        title: 'AI Service Notice',
        description: 'For personalized AI-powered recommendations, please add a valid Google Gemini API key to your .env file.',
        impact: 'medium'
      }
    ];
  }
  
  res.status(200).json({
    status: 'success',
    data: {
      recommendations,
      classroomName: classroom.name
    }
  });
});

// Get AI student recommendations
exports.getStudentRecommendations = catchAsync(async (req, res, next) => {
  const { classroomId, studentId } = req.params;
  const teacherId = req.user.id;
  
  // Verify teacher has access to this classroom
  const classroom = await validateTeacherAccess(teacherId, classroomId);
  
  // Verify student is in this classroom
  const studentInClassroom = classroom.students.some(s => 
    s.user.toString() === studentId && s.isActive
  );
  
  if (!studentInClassroom) {
    return next(new AppError('Student is not in this classroom', 404));
  }
  
  // Get student info
  const student = await User.findById(studentId);
  
  if (!student) {
    return next(new AppError('Student not found', 404));
  }
  
  // Get all assignments for this classroom
  const assignments = await Assignment.find({ classroom: classroomId });
  
  // Get all sessions (submissions) for this student
  const submissions = await Session.find({ 
    assignment: { $in: assignments.map(a => a._id) },
    student: studentId,
    submitted: true
  });

  // Check if API key is configured
  const AIAssistant = new aiService();
  let recommendations;
  
  try {
    // Check if API key exists
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('API key not configured');
    }
    
    // Validate the API key
    const isAPIKeyValid = await AIAssistant.validateAPIKey();
    
    if (isAPIKeyValid) {
      // Use AI service to generate recommendations
      recommendations = await AIAssistant.generateStudentRecommendations(student, submissions);
    } else {
      throw new Error('API key validation failed');
    }
  } catch (error) {
    console.warn('AI service unavailable for student recommendations, using fallback:', error.message);
    
    // Mock data as fallback
    recommendations = [
      {
        id: 1,
        title: 'Improve Test Coverage',
        description: 'Student consistently neglects writing comprehensive tests. Suggest resources on testing strategies.',
        impact: 'high'
      },
      {
        id: 2,
        title: 'Focus on Code Optimization',
        description: 'Student\'s solutions work but are often inefficient. Provide specific examples of optimization.',
        impact: 'medium'
      },
      {
        id: 3,
        title: 'AI Service Notice',
        description: 'For personalized AI-powered recommendations, please add a valid Google Gemini API key to your .env file.',
        impact: 'medium'
      }
    ];
  }
  
  res.status(200).json({
    status: 'success',
    data: {
      recommendations,
      student: {
        name: student.name,
        email: student.email
      }
    }
  });
});

// Get student's own progress analytics
exports.getMyProgress = catchAsync(async (req, res, next) => {
  const { classroomId } = req.params;
  const studentId = req.user.id;
  
  // Verify classroom exists and student is in this classroom
  const classroom = await Classroom.findById(classroomId);
  
  if (!classroom) {
    return next(new AppError('Classroom not found', 404));
  }
  
  const studentInClassroom = classroom.students.some(s => 
    s.user.toString() === studentId && s.isActive
  );
  
  if (!studentInClassroom) {
    return next(new AppError('You are not enrolled in this classroom', 403));
  }
  
  // Get all assignments for this classroom
  const assignments = await Assignment.find({ classroom: classroomId });
  
  // Get all sessions (submissions) for this student
  const sessions = await Session.find({ 
    assignment: { $in: assignments.map(a => a._id) },
    student: studentId
  }).populate('assignment');
  
  // Calculate student progress metrics
  const totalAssignments = assignments.length;
  const submittedAssignments = sessions.filter(s => s.submitted).length;
  const completionRate = totalAssignments > 0 ? (submittedAssignments / totalAssignments) * 100 : 0;
  
  // Calculate average grade
  const gradedSessions = sessions.filter(s => s.submitted && s.grade !== undefined);
  const averageGrade = gradedSessions.length > 0 ? 
    gradedSessions.reduce((sum, session) => sum + session.grade, 0) / gradedSessions.length : 0;
  
  // Progress over time data
  const progressByDate = {};
  sessions.forEach(session => {
    if (session.submitted) {
      const date = session.submittedAt.toISOString().split('T')[0];
      progressByDate[date] = (progressByDate[date] || 0) + 1;
    }
  });
  
  // Create analytics data object
  const analyticsData = {
    summary: {
      assignmentCount: totalAssignments,
      submissionCount: submittedAssignments,
      completionRate: Math.round(completionRate),
      averageGrade: Math.round(averageGrade)
    },
    recentActivity: sessions
      .filter(s => s.submitted)
      .sort((a, b) => b.submittedAt - a.submittedAt)
      .slice(0, 5)
      .map(s => ({
        assignmentName: s.assignment.title,
        submittedAt: s.submittedAt,
        grade: s.grade,
        status: s.grade ? 'graded' : 'submitted'
      })),
    progressByDate: Object.keys(progressByDate).map(date => ({
      date,
      count: progressByDate[date]
    })),
    // Placeholder for future AI-powered insights
    insights: [
      'Complete assignments consistently to improve your learning outcomes',
      'Review feedback from your teacher to understand areas for improvement',
      'Try to submit assignments before the deadline for better results'
    ]
  };
  
  res.status(200).json({
    status: 'success',
    data: analyticsData
  });
});