const User = require('../models/User');
const Classroom = require('../models/Classroom');
const { validationResult } = require('express-validator');

// Get all students associated with a teacher
const getStudentsByTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    // Verify the teacher exists
    const teacher = await User.findById(teacherId).select('_id role');
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    // Get all classrooms where this teacher is the owner
    const classrooms = await Classroom.find({ teacher: teacherId }).select('students');
    
    // Extract student IDs from all classrooms
    const studentIds = new Set();
    classrooms.forEach(classroom => {
      classroom.students.forEach(student => {
        if (student.isActive) {
          studentIds.add(student.user.toString());
        }
      });
    });
    
    // Get all student details
    const students = await User.find({
      _id: { $in: Array.from(studentIds) },
      role: 'student',
      isActive: true
    }).select('-password -refreshTokens');
    
    return res.status(200).json({
      success: true,
      data: students
    });
    
  } catch (error) {
    console.error('Error in getStudentsByTeacher:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get all students in a specific classroom
const getClassroomStudents = async (req, res) => {
  try {
    const { classroomId } = req.params;
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    // Find the classroom
    const classroom = await Classroom.findById(classroomId)
      .populate({
        path: 'students.user',
        select: 'name email profilePicture'
      });
    
    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found'
      });
    }
    
    // Check if the current user is authorized to view this classroom
    if (req.user.role === 'teacher' && classroom.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this classroom'
      });
    }
    
    // Filter active students only
    const activeStudents = classroom.students
      .filter(student => student.isActive)
      .map(student => ({
        id: student.user._id,
        name: student.user.name,
        email: student.user.email,
        profilePicture: student.user.profilePicture,
        joinedAt: student.joinedAt,
        classroomId: classroom._id
      }));
    
    return res.status(200).json({
      success: true,
      data: activeStudents
    });
    
  } catch (error) {
    console.error('Error in getClassroomStudents:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
  getStudentsByTeacher,
  getClassroomStudents
};