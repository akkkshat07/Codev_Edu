const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now
  },
  action: {
    type: String,
    required: true,
    enum: [
      'code_change',
      'save',
      'run_test',
      'ai_request',
      'help_request',
      'error_occurred',
      'session_start',
      'session_end'
    ]
  },
  details: {
    type: mongoose.Schema.Types.Mixed // Flexible object for action-specific data
  }
});

const sessionSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  classroom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    required: [true, 'Classroom is required']
  },
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: [true, 'Assignment is required']
  },
  code: {
    type: String,
    default: ''
  },
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'python', 'java', 'cpp', 'c', 'html', 'css'],
    default: 'javascript'
  },
  status: {
    type: String,
    enum: ['active', 'submitted', 'paused', 'abandoned'],
    default: 'active'
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  activityLogs: [activityLogSchema],
  metrics: {
    totalKeystrokes: {
      type: Number,
      default: 0
    },
    totalTimeSpent: {
      type: Number, // in milliseconds
      default: 0
    },
    testRunCount: {
      type: Number,
      default: 0
    },
    aiRequestCount: {
      type: Number,
      default: 0
    },
    helpRequestCount: {
      type: Number,
      default: 0
    },
    errorCount: {
      type: Number,
      default: 0
    },
    linesOfCode: {
      type: Number,
      default: 0
    },
    deletionCount: {
      type: Number,
      default: 0
    }
  },
  strugglingIndicators: {
    timeSinceLastChange: {
      type: Number, // in milliseconds
      default: 0
    },
    consecutiveErrors: {
      type: Number,
      default: 0
    },
    deletionRatio: {
      type: Number, // deletions / total keystrokes
      default: 0
    },
    isStruggling: {
      type: Boolean,
      default: false
    },
    strugglingLevel: {
      type: String,
      enum: ['none', 'mild', 'moderate', 'severe'],
      default: 'none'
    }
  },
  teacherObservation: {
    isBeingObserved: {
      type: Boolean,
      default: false
    },
    observedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    observationStarted: {
      type: Date
    },
    teacherNotes: {
      type: String,
      maxlength: [1000, 'Teacher notes cannot exceed 1000 characters']
    }
  },
  submission: {
    isSubmitted: {
      type: Boolean,
      default: false
    },
    submittedAt: {
      type: Date
    },
    submittedCode: {
      type: String
    },
    grade: {
      type: Number,
      min: 0,
      max: 100
    },
    feedback: {
      type: String,
      maxlength: [2000, 'Feedback cannot exceed 2000 characters']
    },
    testResults: [{
      testCaseId: {
        type: mongoose.Schema.Types.ObjectId
      },
      passed: {
        type: Boolean,
        required: true
      },
      input: String,
      expectedOutput: String,
      actualOutput: String,
      error: String,
      executionTime: Number // in milliseconds
    }]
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
sessionSchema.index({ student: 1, assignment: 1 });
sessionSchema.index({ classroom: 1, status: 1 });
sessionSchema.index({ lastActivity: 1 });
sessionSchema.index({ 'strugglingIndicators.isStruggling': 1 });

// Update the updatedAt field and lastActivity before saving
sessionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  this.lastActivity = Date.now();
  next();
});

// Instance method to log activity
sessionSchema.methods.logActivity = function(action, details = {}) {
  this.activityLogs.push({
    action,
    details,
    timestamp: Date.now()
  });
  
  // Update relevant metrics
  switch (action) {
    case 'code_change':
      this.metrics.totalKeystrokes += details.keystrokes || 1;
      if (details.isDeleting) {
        this.metrics.deletionCount += 1;
      }
      break;
    case 'run_test':
      this.metrics.testRunCount += 1;
      break;
    case 'ai_request':
      this.metrics.aiRequestCount += 1;
      break;
    case 'help_request':
      this.metrics.helpRequestCount += 1;
      break;
    case 'error_occurred':
      this.metrics.errorCount += 1;
      this.strugglingIndicators.consecutiveErrors += 1;
      break;
  }
  
  // Update struggling indicators
  this.updateStruggling();
  
  return this;
};

// Instance method to update struggling detection
sessionSchema.methods.updateStruggling = function() {
  const now = Date.now();
  const timeSinceLastChange = now - this.lastActivity;
  const deletionRatio = this.metrics.deletionCount / Math.max(this.metrics.totalKeystrokes, 1);
  
  this.strugglingIndicators.timeSinceLastChange = timeSinceLastChange;
  this.strugglingIndicators.deletionRatio = deletionRatio;
  
  // Struggling detection algorithm
  const timeThreshold = 5 * 60 * 1000; // 5 minutes
  const errorThreshold = 5;
  const deletionThreshold = 0.3; // 30% deletions
  
  let strugglingScore = 0;
  
  if (timeSinceLastChange > timeThreshold) strugglingScore += 2;
  if (this.strugglingIndicators.consecutiveErrors > errorThreshold) strugglingScore += 2;
  if (deletionRatio > deletionThreshold) strugglingScore += 1;
  
  // Determine struggling level
  if (strugglingScore >= 4) {
    this.strugglingIndicators.strugglingLevel = 'severe';
    this.strugglingIndicators.isStruggling = true;
  } else if (strugglingScore >= 3) {
    this.strugglingIndicators.strugglingLevel = 'moderate';
    this.strugglingIndicators.isStruggling = true;
  } else if (strugglingScore >= 2) {
    this.strugglingIndicators.strugglingLevel = 'mild';
    this.strugglingIndicators.isStruggling = true;
  } else {
    this.strugglingIndicators.strugglingLevel = 'none';
    this.strugglingIndicators.isStruggling = false;
  }
  
  return this;
};

// Instance method to start teacher observation
sessionSchema.methods.startObservation = function(teacherId) {
  this.teacherObservation.isBeingObserved = true;
  this.teacherObservation.observedBy = teacherId;
  this.teacherObservation.observationStarted = Date.now();
  return this;
};

// Instance method to end teacher observation
sessionSchema.methods.endObservation = function() {
  this.teacherObservation.isBeingObserved = false;
  this.teacherObservation.observedBy = null;
  this.teacherObservation.observationStarted = null;
  return this;
};

// Static method to find struggling students
sessionSchema.statics.findStrugglingStudents = function(classroomId) {
  return this.find({
    classroom: classroomId,
    status: 'active',
    'strugglingIndicators.isStruggling': true
  }).populate('student', 'name email')
    .sort({ 'strugglingIndicators.strugglingLevel': -1, lastActivity: 1 });
};

// Static method to get classroom activity overview
sessionSchema.statics.getClassroomActivity = function(classroomId) {
  return this.aggregate([
    { $match: { classroom: mongoose.Types.ObjectId(classroomId), status: 'active' } },
    {
      $group: {
        _id: null,
        totalStudents: { $sum: 1 },
        strugglingStudents: {
          $sum: { $cond: ['$strugglingIndicators.isStruggling', 1, 0] }
        },
        avgTestRuns: { $avg: '$metrics.testRunCount' },
        avgAiRequests: { $avg: '$metrics.aiRequestCount' },
        totalErrors: { $sum: '$metrics.errorCount' }
      }
    }
  ]);
};

const Session = mongoose.model('Session', sessionSchema);

module.exports = Session;
