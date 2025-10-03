const Assignment = require('../models/Assignment');
const Classroom = require('../models/Classroom');
const Session = require('../models/Session');

// @desc    Create new assignment
// @route   POST /api/assignments
// @access  Private (Teacher only)
const createAssignment = async (req, res) => {
  try {
    const {
      title,
      description,
      instructions,
      starterCode,
      language,
      difficulty,
      classroomId,
      testCases,
      dueDate,
      timeLimit,
      maxAttempts,
      settings
    } = req.body;

    const teacherId = req.user._id;

    // Debug logging
    console.log('=== ASSIGNMENT CREATION DEBUG ===');
    console.log('User ID (teacherId):', teacherId.toString());
    console.log('User email:', req.user.email);
    console.log('User role:', req.user.role);
    console.log('Requested classroomId:', classroomId);

    // Verify classroom ownership
    const classroom = await Classroom.findById(classroomId);
    console.log('Found classroom:', classroom ? {
      _id: classroom._id.toString(),
      name: classroom.name,
      teacher: classroom.teacher.toString()
    } : 'null');
    
    if (!classroom || classroom.teacher.toString() !== teacherId.toString()) {
      console.log('ACCESS DENIED - Classroom teacher:', classroom?.teacher.toString(), 'vs User ID:', teacherId.toString());
      return res.status(403).json({
        success: false,
        message: 'Access denied to this classroom'
      });
    }

    console.log('ACCESS GRANTED - Teacher owns classroom');

    const assignment = await Assignment.create({
      title,
      description,
      instructions,
      starterCode: starterCode || '',
      language,
      difficulty,
      classroom: classroomId,
      teacher: teacherId,
      testCases: testCases || [],
      dueDate,
      timeLimit,
      maxAttempts,
      settings: settings || {}
    });

    await assignment.populate('teacher', 'name email');
    await assignment.populate('classroom', 'name code');

    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: { assignment }
    });
  } catch (error) {
    console.error('Create assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating assignment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get assignments for a classroom
// @route   GET /api/assignments/classroom/:classroomId
// @access  Private (Teacher or enrolled student)
const getClassroomAssignments = async (req, res) => {
  try {
    const { classroomId } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    // Verify access to classroom
    const classroom = await Classroom.findById(classroomId);
    if (!classroom || !classroom.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found'
      });
    }

    let hasAccess = false;
    if (userRole === 'teacher' && classroom.teacher.toString() === userId.toString()) {
      hasAccess = true;
    } else if (userRole === 'student') {
      const isEnrolled = classroom.students.some(
        s => s.student.toString() === userId.toString() && s.isActive
      );
      hasAccess = isEnrolled;
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this classroom'
      });
    }

    // Get assignments based on user role
    let assignmentQuery = { classroom: classroomId, isActive: true };
    if (userRole === 'student') {
      assignmentQuery.isPublished = true;
    }

    const assignments = await Assignment.find(assignmentQuery)
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { assignments }
    });
  } catch (error) {
    console.error('Get classroom assignments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching assignments',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single assignment
// @route   GET /api/assignments/:id
// @access  Private (Teacher or enrolled student)
const getAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const userId = req.user._id;
    const userRole = req.user.role;

    const assignment = await Assignment.findById(assignmentId)
      .populate('teacher', 'name email')
      .populate('classroom', 'name code teacher');

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Check access permissions
    let hasAccess = false;
    if (userRole === 'teacher' && assignment.teacher._id.toString() === userId.toString()) {
      hasAccess = true;
    } else if (userRole === 'student') {
      // Check if student is enrolled in the classroom and assignment is published
      const classroom = await Classroom.findById(assignment.classroom._id);
      const isEnrolled = classroom.students.some(
        s => s.student.toString() === userId.toString() && s.isActive
      );
      hasAccess = isEnrolled && assignment.isPublished;
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this assignment'
      });
    }

    // For students, only show visible test cases
    if (userRole === 'student') {
      assignment.testCases = assignment.getVisibleTestCases();
    }

    res.status(200).json({
      success: true,
      data: { assignment }
    });
  } catch (error) {
    console.error('Get assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching assignment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update assignment
// @route   PUT /api/assignments/:id
// @access  Private (Teacher only)
const updateAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const teacherId = req.user._id;
    const updateData = req.body;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Check if user is the teacher of this assignment
    if (assignment.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Update fields
    const allowedFields = [
      'title', 'description', 'instructions', 'starterCode', 'language',
      'difficulty', 'testCases', 'dueDate', 'timeLimit', 'maxAttempts',
      'settings', 'isPublished'
    ];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        assignment[field] = updateData[field];
      }
    });

    await assignment.save();
    await assignment.populate('teacher', 'name email');
    await assignment.populate('classroom', 'name code');

    res.status(200).json({
      success: true,
      message: 'Assignment updated successfully',
      data: { assignment }
    });
  } catch (error) {
    console.error('Update assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating assignment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private (Teacher only)
const deleteAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const teacherId = req.user._id;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Check if user is the teacher of this assignment
    if (assignment.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Soft delete
    assignment.isActive = false;
    await assignment.save();

    res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (error) {
    console.error('Delete assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting assignment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Publish/unpublish assignment
// @route   PATCH /api/assignments/:id/publish
// @access  Private (Teacher only)
const togglePublishAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const teacherId = req.user._id;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Check if user is the teacher of this assignment
    if (assignment.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    assignment.isPublished = !assignment.isPublished;
    await assignment.save();

    // If publishing, create sessions for all enrolled students
    if (assignment.isPublished) {
      const classroom = await Classroom.findById(assignment.classroom);
      const activeStudents = classroom.activeStudents;

      for (const studentData of activeStudents) {
        const existingSession = await Session.findOne({
          student: studentData.student,
          assignment: assignmentId
        });

        if (!existingSession) {
          await Session.create({
            student: studentData.student,
            classroom: assignment.classroom,
            assignment: assignmentId,
            code: assignment.starterCode || '',
            language: assignment.language
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      message: `Assignment ${assignment.isPublished ? 'published' : 'unpublished'} successfully`,
      data: { isPublished: assignment.isPublished }
    });
  } catch (error) {
    console.error('Toggle publish assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating assignment publish status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get assignment submissions
// @route   GET /api/assignments/:id/submissions
// @access  Private (Teacher only)
const getAssignmentSubmissions = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const teacherId = req.user._id;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Check if user is the teacher of this assignment
    if (assignment.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const sessions = await Session.find({
      assignment: assignmentId,
      'submission.isSubmitted': true
    })
    .populate('student', 'name email')
    .sort({ 'submission.submittedAt': -1 });

    res.status(200).json({
      success: true,
      data: { submissions: sessions }
    });
  } catch (error) {
    console.error('Get assignment submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching submissions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Submit an assignment solution
// @route   POST /api/assignments/:id/submit
// @access  Private (Students only)
const submitAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const studentId = req.user._id;
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Code submission is required'
      });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment || !assignment.isActive || !assignment.isPublished) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found or not available'
      });
    }

    // Check if student is enrolled in this classroom
    const classroom = await Classroom.findById(assignment.classroom);
    const isEnrolled = classroom.students.some(
      s => s.student.toString() === studentId.toString() && s.isActive
    );

    if (!isEnrolled) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this classroom'
      });
    }

    // Check for due date
    if (assignment.dueDate && new Date() > new Date(assignment.dueDate) && !classroom.settings.allowLateSubmissions) {
      return res.status(400).json({
        success: false,
        message: 'Assignment is past due and late submissions are not allowed'
      });
    }

    // Find existing session or create new one
    let session = await Session.findOne({
      student: studentId,
      assignment: assignmentId
    });

    if (!session) {
      session = new Session({
        student: studentId,
        assignment: assignmentId,
        classroom: assignment.classroom,
        code: code,
        submission: {
          isSubmitted: true,
          submittedAt: Date.now()
        }
      });
    } else {
      session.code = code;
      session.submission.isSubmitted = true;
      session.submission.submittedAt = Date.now();
    }

    await session.save();

    res.status(200).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: { session }
    });
  } catch (error) {
    console.error('Submit assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting assignment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get student's own submission
// @route   GET /api/assignments/:id/my-submission
// @access  Private
const getMySubmission = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const studentId = req.user._id;

    const session = await Session.findOne({
      student: studentId,
      assignment: assignmentId
    });

    res.status(200).json({
      success: true,
      data: { submission: session || null }
    });
  } catch (error) {
    console.error('Get my submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching submission',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all submissions for a classroom
// @route   GET /api/classrooms/:id/submissions
// @access  Private (Teacher only)
const getClassroomSubmissions = async (req, res) => {
  try {
    const classroomId = req.params.id;
    const teacherId = req.user._id;

    // Verify classroom ownership
    const classroom = await Classroom.findById(classroomId);
    if (!classroom || classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this classroom'
      });
    }

    // Get all sessions for this classroom (both submitted and in-progress)
    const sessions = await Session.find({
      classroom: classroomId
    })
    .populate('student', 'name email')
    .populate('assignment', 'title description')
    .sort({ 'submission.submittedAt': -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { submissions: sessions }
    });
  } catch (error) {
    console.error('Get classroom submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classroom submissions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Create or get existing session for an assignment
// @route   POST /api/assignments/:id/session
// @access  Private (Student only)
const createOrGetSession = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const studentId = req.user._id;

    // Check if assignment exists
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Check if assignment is published
    if (!assignment.isPublished) {
      return res.status(400).json({
        success: false,
        message: 'This assignment is not yet available'
      });
    }

    // Check if student has access to the classroom
    const classroom = await Classroom.findById(assignment.classroom);
    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found'
      });
    }

    const isEnrolled = classroom.students.some(
      s => s.student.toString() === studentId.toString() && s.isActive
    );
    if (!isEnrolled) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this classroom'
      });
    }

    // Check for existing session
    let session = await Session.findOne({
      student: studentId,
      assignment: assignmentId,
      status: { $in: ['active', 'paused'] }
    });

    // If no active session, create one
    if (!session) {
      session = await Session.create({
        student: studentId,
        classroom: assignment.classroom,
        assignment: assignmentId,
        language: assignment.language,
        code: assignment.starterCode || '',
        status: 'active'
      });

      // Log session start
      session.logActivity('session_start', { timestamp: Date.now() });
      await session.save();
    }

    // Return session information
    res.status(200).json({
      success: true,
      data: { session }
    });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating session',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Accept a student submission
// @route   POST /api/assignments/:id/submissions/:submissionId/accept
// @access  Private (Teacher only)
const acceptSubmission = async (req, res) => {
  try {
    const { id: assignmentId, submissionId } = req.params;
    const { score, comments } = req.body;
    const teacherId = req.user._id;

    // Validate input
    if (score === undefined || score < 0 || score > 100) {
      return res.status(400).json({
        success: false,
        message: 'Score must be between 0 and 100'
      });
    }

    // Find the assignment and verify teacher access
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Verify teacher owns the classroom
    const classroom = await Classroom.findById(assignment.classroom);
    if (!classroom || classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Find the session/submission
    const session = await Session.findById(submissionId)
      .populate('student', 'name email');

    if (!session || session.assignment.toString() !== assignmentId) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    if (!session.submission.isSubmitted) {
      return res.status(400).json({
        success: false,
        message: 'Submission is not submitted yet'
      });
    }

    // Accept the submission
    session.acceptSubmission(teacherId, score, comments);
    await session.save();

    res.status(200).json({
      success: true,
      message: 'Submission accepted successfully',
      data: { submission: session.submission }
    });
  } catch (error) {
    console.error('Accept submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting submission',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Reject a student submission
// @route   POST /api/assignments/:id/submissions/:submissionId/reject
// @access  Private (Teacher only)
const rejectSubmission = async (req, res) => {
  try {
    const { id: assignmentId, submissionId } = req.params;
    const { reason, comments } = req.body;
    const teacherId = req.user._id;

    // Validate input
    if (!reason || reason.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Reason for rejection is required'
      });
    }

    // Find the assignment and verify teacher access
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Verify teacher owns the classroom
    const classroom = await Classroom.findById(assignment.classroom);
    if (!classroom || classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Find the session/submission
    const session = await Session.findById(submissionId)
      .populate('student', 'name email');

    if (!session || session.assignment.toString() !== assignmentId) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    if (!session.submission.isSubmitted) {
      return res.status(400).json({
        success: false,
        message: 'Submission is not submitted yet'
      });
    }

    // Reject the submission
    session.rejectSubmission(teacherId, reason, comments);
    await session.save();

    res.status(200).json({
      success: true,
      message: 'Submission rejected successfully',
      data: { submission: session.submission }
    });
  } catch (error) {
    console.error('Reject submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting submission',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Request revision for a student submission
// @route   POST /api/assignments/:id/submissions/:submissionId/revision
// @access  Private (Teacher only)
const requestRevision = async (req, res) => {
  try {
    const { id: assignmentId, submissionId } = req.params;
    const { reason, comments, partialScore } = req.body;
    const teacherId = req.user._id;

    // Validate input
    if (!reason || reason.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Reason for revision is required'
      });
    }

    if (partialScore !== undefined && (partialScore < 0 || partialScore > 100)) {
      return res.status(400).json({
        success: false,
        message: 'Partial score must be between 0 and 100'
      });
    }

    // Find the assignment and verify teacher access
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Verify teacher owns the classroom
    const classroom = await Classroom.findById(assignment.classroom);
    if (!classroom || classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Find the session/submission
    const session = await Session.findById(submissionId)
      .populate('student', 'name email');

    if (!session || session.assignment.toString() !== assignmentId) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    if (!session.submission.isSubmitted) {
      return res.status(400).json({
        success: false,
        message: 'Submission is not submitted yet'
      });
    }

    // Request revision
    session.requestRevision(teacherId, reason, comments, partialScore);
    await session.save();

    res.status(200).json({
      success: true,
      message: 'Revision requested successfully',
      data: { submission: session.submission }
    });
  } catch (error) {
    console.error('Request revision error:', error);
    res.status(500).json({
      success: false,
      message: 'Error requesting revision',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get submission review details
// @route   GET /api/assignments/:id/submissions/:submissionId/review
// @access  Private (Teacher and Student - student can only see their own)
const getSubmissionReview = async (req, res) => {
  try {
    const { id: assignmentId, submissionId } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    // Find the session/submission
    const session = await Session.findById(submissionId)
      .populate('student', 'name email')
      .populate('submission.reviewedBy', 'name email');

    if (!session || session.assignment.toString() !== assignmentId) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    // Access control: teachers can see all, students only their own
    if (userRole === 'student' && session.student._id.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (userRole === 'teacher') {
      // Verify teacher owns the classroom
      const assignment = await Assignment.findById(assignmentId);
      const classroom = await Classroom.findById(assignment.classroom);
      if (!classroom || classroom.teacher.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        submission: session.submission,
        student: session.student,
        submissionHistory: session.submission.submissionHistory
      }
    });
  } catch (error) {
    console.error('Get submission review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching submission review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  createAssignment,
  getClassroomAssignments,
  getAssignment,
  updateAssignment,
  deleteAssignment,
  togglePublishAssignment,
  getAssignmentSubmissions,
  submitAssignment,
  getMySubmission,
  getClassroomSubmissions,
  createOrGetSession,
  acceptSubmission,
  rejectSubmission,
  requestRevision,
  getSubmissionReview
};
