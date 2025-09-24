const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Classroom name is required'],
    trim: true,
    maxlength: [100, 'Classroom name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    minlength: [6, 'Classroom code must be at least 6 characters'],
    maxlength: [10, 'Classroom code cannot exceed 10 characters']
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Teacher is required']
  },
  students: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  settings: {
    allowLateSubmissions: {
      type: Boolean,
      default: true
    },
    autoSaveInterval: {
      type: Number,
      default: 30000 // 30 seconds
    },
    maxStudents: {
      type: Number,
      default: 50
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better performance
classroomSchema.index({ code: 1 });
classroomSchema.index({ teacher: 1 });
classroomSchema.index({ 'students.student': 1 });

// Update the updatedAt field before saving
classroomSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Generate unique classroom code
classroomSchema.statics.generateCode = async function() {
  let code;
  let isUnique = false;
  
  while (!isUnique) {
    // Generate 6-character alphanumeric code
    code = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    // Check if code already exists
    const existingClassroom = await this.findOne({ code });
    if (!existingClassroom) {
      isUnique = true;
    }
  }
  
  return code;
};

// Instance method to add student to classroom
classroomSchema.methods.addStudent = function(studentId) {
  // Check if student is already in classroom
  const existingStudent = this.students.find(
    s => s.student.toString() === studentId.toString()
  );
  
  if (existingStudent) {
    if (!existingStudent.isActive) {
      existingStudent.isActive = true;
      existingStudent.joinedAt = Date.now();
    }
    return this;
  }
  
  // Add new student
  this.students.push({
    student: studentId,
    joinedAt: Date.now(),
    isActive: true
  });
  
  return this;
};

// Instance method to remove student from classroom
classroomSchema.methods.removeStudent = function(studentId) {
  const studentIndex = this.students.findIndex(
    s => s.student.toString() === studentId.toString()
  );
  
  if (studentIndex !== -1) {
    this.students[studentIndex].isActive = false;
  }
  
  return this;
};

// Instance method to get active students count
classroomSchema.methods.getActiveStudentsCount = function() {
  return this.students.filter(s => s.isActive).length;
};

// Virtual for active students
classroomSchema.virtual('activeStudents').get(function() {
  return this.students ? this.students.filter(s => s.isActive) : [];
});

// Ensure virtual fields are serialized
classroomSchema.set('toJSON', { virtuals: true });

const Classroom = mongoose.model('Classroom', classroomSchema);

module.exports = Classroom;
