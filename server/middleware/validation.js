const { body, validationResult } = require('express-validator');

// Validation rules for user registration
const validateRegister = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name can only contain letters and spaces'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('role')
    .isIn(['teacher', 'student'])
    .withMessage('Role must be either teacher or student')
];

// Validation rules for user login
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Validation rules for classroom creation
const validateClassroom = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Classroom name must be between 3 and 100 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

// Validation rules for assignment creation
const validateAssignment = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Assignment title must be between 3 and 100 characters'),
  
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  
  body('language')
    .isIn(['javascript', 'python', 'java', 'cpp', 'c', 'html', 'css'])
    .withMessage('Invalid programming language'),
  
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Difficulty must be beginner, intermediate, or advanced'),
  
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  
  body('timeLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Time limit must be a positive number'),
  
  body('maxAttempts')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max attempts must be a positive number')
];

// Validation rules for AI requests
const validateAIRequest = [
  body('type')
    .isIn(['find-bug', 'explain', 'improve', 'general'])
    .withMessage('Invalid AI request type'),
  
  body('code')
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Code must be between 1 and 10000 characters'),
  
  body('question')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Question cannot exceed 500 characters'),
  
  body('language')
    .optional()
    .isIn(['javascript', 'python', 'java', 'cpp', 'c', 'html', 'css'])
    .withMessage('Invalid programming language')
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.param,
        message: error.msg,
        value: error.value
      }))
    });
  }
  
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateClassroom,
  validateAssignment,
  validateAIRequest,
  handleValidationErrors
};
