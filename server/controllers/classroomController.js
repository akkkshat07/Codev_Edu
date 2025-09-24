const Classroom = require('../models/Classroom');
const User = require('../models/User');
const Session = require('../models/Session');

// @desc    Create new classroom
// @route   POST /api/classrooms
// @access  Private (Teacher only)
const createClassroom = async (req, res) => {
  try {
    const { name, description } = req.body;
    const teacherId = req.user._id;

    // Generate unique classroom code
    const code = await Classroom.generateCode();

    const classroom = await Classroom.create({
      name,
      description,
      code,
      teacher: teacherId
    });

    // Populate teacher information
    await classroom.populate('teacher', 'name email');

    res.status(201).json({
      success: true,
      message: 'Classroom created successfully',
      data: { classroom }
    });
  } catch (error) {
    console.error('Create classroom error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating classroom',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get teacher's classrooms
// @route   GET /api/classrooms
// @access  Private (Teacher only)
const getTeacherClassrooms = async (req, res) => {
  try {
    const teacherId = req.user._id;

    const classrooms = await Classroom.find({
      teacher: teacherId,
      isActive: true
    })
    .populate('teacher', 'name email')
    .populate('students.student', 'name email')
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { classrooms }
    });
  } catch (error) {
    console.error('Get teacher classrooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classrooms',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get student's classrooms
// @route   GET /api/classrooms/student
// @access  Private (Student only)
const getStudentClassrooms = async (req, res) => {
  try {
    const studentId = req.user._id;

    // Get classrooms the student is enrolled in
    const classrooms = await Classroom.find({
      'students.student': studentId,
      'students.isActive': true,
      isActive: true
    })
    .populate('teacher', 'name email')
    .sort({ createdAt: -1 });

    // Get assignments for each classroom
    const classroomsWithAssignments = await Promise.all(classrooms.map(async (classroom) => {
      // Find recent active assignments for this classroom
      const Assignment = require('../models/Assignment');
      const recentAssignments = await Assignment.find({
        classroom: classroom._id,
        isPublished: true,
        dueDate: { $gte: new Date() }
      })
      .select('_id title language difficulty dueDate')
      .sort({ dueDate: 1 })
      .limit(5);
      
      // Count pending assignments
      const pendingAssignments = recentAssignments.length;
      
      // Convert to plain object to add the extra fields
      const classroomObj = classroom.toObject();
      classroomObj.pendingAssignments = pendingAssignments;
      classroomObj.recentAssignments = recentAssignments;
      
      return classroomObj;
    }));

    res.status(200).json({
      success: true,
      data: { classrooms: classroomsWithAssignments }
    });
  } catch (error) {
    console.error('Get student classrooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classrooms',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Join classroom by code
// @route   POST /api/classrooms/join
// @access  Private (Student only)
const joinClassroom = async (req, res) => {
  try {
    const { code } = req.body;
    const studentId = req.user._id;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Classroom code is required'
      });
    }

    // Find classroom by code
    const classroom = await Classroom.findOne({
      code: code.toUpperCase(),
      isActive: true
    });

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found with this code'
      });
    }

    // Check if classroom is full
    if (classroom.getActiveStudentsCount() >= classroom.settings.maxStudents) {
      return res.status(400).json({
        success: false,
        message: 'Classroom is full'
      });
    }

    // Add student to classroom
    classroom.addStudent(studentId);
    await classroom.save();

    // Populate the updated classroom
    await classroom.populate('teacher', 'name email');
    await classroom.populate('students.student', 'name email');

    res.status(200).json({
      success: true,
      message: 'Successfully joined classroom',
      data: { classroom }
    });
  } catch (error) {
    console.error('Join classroom error:', error);
    res.status(500).json({
      success: false,
      message: 'Error joining classroom',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get classroom details
// @route   GET /api/classrooms/:id
// @access  Private (Teacher or enrolled student)
const getClassroom = async (req, res) => {
  try {
    const classroomId = req.params.id;
    const userId = req.user._id;
    const userRole = req.user.role;

    const classroom = await Classroom.findById(classroomId)
      .populate('teacher', 'name email')
      .populate('students.student', 'name email');

    if (!classroom || !classroom.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found'
      });
    }

    // Check access permissions
    let hasAccess = false;
    if (userRole === 'teacher' && classroom.teacher._id.toString() === userId.toString()) {
      hasAccess = true;
    } else if (userRole === 'student') {
      const isEnrolled = classroom.students.some(
        s => s.student._id.toString() === userId.toString() && s.isActive
      );
      hasAccess = isEnrolled;
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this classroom'
      });
    }

    res.status(200).json({
      success: true,
      data: { classroom }
    });
  } catch (error) {
    console.error('Get classroom error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classroom',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update classroom
// @route   PUT /api/classrooms/:id
// @access  Private (Teacher only)
const updateClassroom = async (req, res) => {
  try {
    const classroomId = req.params.id;
    const teacherId = req.user._id;
    const { name, description, settings } = req.body;

    const classroom = await Classroom.findById(classroomId);

    if (!classroom || !classroom.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found'
      });
    }

    // Check if user is the teacher of this classroom
    if (classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Update fields
    if (name) classroom.name = name;
    if (description !== undefined) classroom.description = description;
    if (settings) {
      classroom.settings = { ...classroom.settings, ...settings };
    }

    await classroom.save();
    await classroom.populate('teacher', 'name email');
    await classroom.populate('students.student', 'name email');

    res.status(200).json({
      success: true,
      message: 'Classroom updated successfully',
      data: { classroom }
    });
  } catch (error) {
    console.error('Update classroom error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating classroom',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Remove student from classroom
// @route   DELETE /api/classrooms/:id/students/:studentId
// @access  Private (Teacher only)
const removeStudent = async (req, res) => {
  try {
    const { id: classroomId, studentId } = req.params;
    const teacherId = req.user._id;

    const classroom = await Classroom.findById(classroomId);

    if (!classroom || !classroom.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found'
      });
    }

    // Check if user is the teacher of this classroom
    if (classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Remove student
    classroom.removeStudent(studentId);
    await classroom.save();

    res.status(200).json({
      success: true,
      message: 'Student removed from classroom'
    });
  } catch (error) {
    console.error('Remove student error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing student',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get classroom activity overview
// @route   GET /api/classrooms/:id/activity
// @access  Private (Teacher only)
const getClassroomActivity = async (req, res) => {
  try {
    const classroomId = req.params.id;
    const teacherId = req.user._id;

    const classroom = await Classroom.findById(classroomId);

    if (!classroom || !classroom.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found'
      });
    }

    // Check if user is the teacher of this classroom
    if (classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Get activity overview
    const activityData = await Session.getClassroomActivity(classroomId);
    const strugglingStudents = await Session.findStrugglingStudents(classroomId);

    res.status(200).json({
      success: true,
      data: {
        overview: activityData[0] || {
          totalStudents: 0,
          strugglingStudents: 0,
          avgTestRuns: 0,
          avgAiRequests: 0,
          totalErrors: 0
        },
        strugglingStudents
      }
    });
  } catch (error) {
    console.error('Get classroom activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classroom activity',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Leave classroom
// @route   POST /api/classrooms/:id/leave
// @access  Private (Student only)
const leaveClassroom = async (req, res) => {
  try {
    const classroomId = req.params.id;
    const studentId = req.user._id;

    const classroom = await Classroom.findById(classroomId);

    if (!classroom || !classroom.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found'
      });
    }

    // Remove student
    classroom.removeStudent(studentId);
    await classroom.save();

    res.status(200).json({
      success: true,
      message: 'Successfully left classroom'
    });
  } catch (error) {
    console.error('Leave classroom error:', error);
    res.status(500).json({
      success: false,
      message: 'Error leaving classroom',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  createClassroom,
  getTeacherClassrooms,
  getStudentClassrooms,
  joinClassroom,
  getClassroom,
  updateClassroom,
  removeStudent,
  getClassroomActivity,
  leaveClassroom
};
