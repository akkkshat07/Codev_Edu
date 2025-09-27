const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const codeAnnotationSchema = new Schema({
  lineNumber: {
    type: Number,
    required: true
  },
  comment: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['suggestion', 'issue', 'praise', 'question'],
    default: 'suggestion'
  }
});

const submissionReviewSchema = new Schema({
  session: {
    type: Schema.Types.ObjectId,
    ref: 'Session',
    required: true
  },
  teacher: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  overallFeedback: {
    type: String,
    trim: true,
    maxlength: 2000
  },
  codeAnnotations: [codeAnnotationSchema],
  codeQuality: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  algorithmEfficiency: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  problemSolving: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  codeStyle: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  aiSuggestions: {
    used: {
      type: Boolean,
      default: false
    },
    suggestions: [{
      type: String,
      trim: true
    }],
    generatedAt: Date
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

// Pre-save hook to update updatedAt timestamp
submissionReviewSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create a unique compound index to ensure one review per session
submissionReviewSchema.index({ session: 1 }, { unique: true });

module.exports = mongoose.model('SubmissionReview', submissionReviewSchema);