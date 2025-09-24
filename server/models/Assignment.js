const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  input: {
    type: String,
    required: true
  },
  expectedOutput: {
    type: String,
    required: true
  },
  description: {
    type: String,
    maxlength: [200, 'Test case description cannot exceed 200 characters']
  },
  isHidden: {
    type: Boolean,
    default: false
  }
});

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Assignment title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Assignment description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  instructions: {
    type: String,
    trim: true,
    maxlength: [5000, 'Instructions cannot exceed 5000 characters']
  },
  starterCode: {
    type: String,
    default: ''
  },
  language: {
    type: String,
    required: [true, 'Programming language is required'],
    enum: ['javascript', 'python', 'java', 'cpp', 'c', 'html', 'css'],
    default: 'javascript'
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  classroom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    required: [true, 'Classroom is required']
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Teacher is required']
  },
  testCases: [testCaseSchema],
  dueDate: {
    type: Date
  },
  timeLimit: {
    type: Number, // in minutes
    default: null
  },
  maxAttempts: {
    type: Number,
    default: null // unlimited if null
  },
  settings: {
    allowCollaboration: {
      type: Boolean,
      default: false
    },
    showTestCases: {
      type: Boolean,
      default: true
    },
    autoGrade: {
      type: Boolean,
      default: true
    },
    plagiarismCheck: {
      type: Boolean,
      default: false
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPublished: {
    type: Boolean,
    default: false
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
assignmentSchema.index({ classroom: 1 });
assignmentSchema.index({ teacher: 1 });
assignmentSchema.index({ isPublished: 1, isActive: 1 });
assignmentSchema.index({ dueDate: 1 });

// Update the updatedAt field before saving
assignmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for checking if assignment is overdue
assignmentSchema.virtual('isOverdue').get(function() {
  if (!this.dueDate) return false;
  return new Date() > this.dueDate;
});

// Instance method to add test case
assignmentSchema.methods.addTestCase = function(testCase) {
  this.testCases.push(testCase);
  return this;
};

// Instance method to get visible test cases (non-hidden)
assignmentSchema.methods.getVisibleTestCases = function() {
  return this.testCases.filter(tc => !tc.isHidden);
};

// Instance method to get all test cases (for teachers)
assignmentSchema.methods.getAllTestCases = function() {
  return this.testCases;
};

// Static method to find published assignments for a classroom
assignmentSchema.statics.findPublishedByClassroom = function(classroomId) {
  return this.find({
    classroom: classroomId,
    isPublished: true,
    isActive: true
  }).sort({ createdAt: -1 });
};

// Static method to find assignments due soon
assignmentSchema.statics.findDueSoon = function(hours = 24) {
  const now = new Date();
  const soon = new Date(now.getTime() + (hours * 60 * 60 * 1000));
  
  return this.find({
    dueDate: {
      $gte: now,
      $lte: soon
    },
    isPublished: true,
    isActive: true
  });
};

// Ensure virtual fields are serialized
assignmentSchema.set('toJSON', { virtuals: true });

const Assignment = mongoose.model('Assignment', assignmentSchema);

module.exports = Assignment;
