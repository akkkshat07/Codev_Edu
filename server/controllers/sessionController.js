const Session = require('../models/Session');
const Assignment = require('../models/Assignment');
const { executeCodeSafely } = require('../services/codeExecutionService');

// @desc    Get session details with assignment data
// @route   GET /api/sessions/:id
// @access  Private (Session owner or teacher)
const getSession = async (req, res) => {
  try {
    const sessionId = req.params.id;
    
    // Find session with populated fields
    const session = await Session.findById(sessionId)
      .populate('student', 'name email')
      .populate({
        path: 'assignment',
        populate: [
          {
            path: 'teacher',
            select: 'name email'
          },
          {
            path: 'classroom',
            select: 'teacher'
          }
        ]
      });
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }
    
    // Check authorization - student must own the session or teacher must teach the class
    const isOwner = session.student._id.toString() === req.user._id.toString();
    const isTeacher = req.user.role === 'teacher' && 
      session.assignment?.classroom?.teacher?.toString() === req.user._id.toString();
    
    if (!isOwner && !isTeacher) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this session'
      });
    }
    
    // Get assignment details
    const assignment = session.assignment;
    
    return res.status(200).json({
      success: true,
      data: {
        session,
        assignment
      }
    });
  } catch (error) {
    console.error('Get session error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error getting session'
    });
  }
};

// @desc    Update session code
// @route   PUT /api/sessions/:id
// @access  Private (Session owner only)
const updateSession = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { code } = req.body;
    
    const session = await Session.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }
    
    // Check ownership
    if (session.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this session'
      });
    }
    
    // Update code
    session.code = code;
    
    // Log activity
    session.logActivity('save', {
      codeLength: code.length,
      timestamp: Date.now()
    });
    
    await session.save();
    
    return res.status(200).json({
      success: true,
      data: session
    });
  } catch (error) {
    console.error('Update session error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error updating session'
    });
  }
};

// @desc    Submit assignment
// @route   POST /api/sessions/:id/submit
// @access  Private (Session owner only)
const submitSession = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { code } = req.body;
    
    const session = await Session.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }
    
    // Check ownership
    if (session.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to submit this assignment'
      });
    }
    
    // Check if already submitted
    if (session.submission.isSubmitted) {
      return res.status(400).json({
        success: false,
        message: 'Assignment already submitted'
      });
    }
    
    // Submit assignment
    session.submission.isSubmitted = true;
    session.submission.submittedAt = Date.now();
    session.submission.submittedCode = code || session.code;
    session.status = 'submitted';
    
    // Log activity
    session.logActivity('session_end', {
      reason: 'submission',
      timestamp: Date.now()
    });
    
    await session.save();
    
    return res.status(200).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: {
        submittedAt: session.submission.submittedAt
      }
    });
  } catch (error) {
    console.error('Submit session error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error submitting assignment'
    });
  }
};

// @desc    Run tests for session
// @route   POST /api/sessions/:id/test
// @access  Private (Session owner only)
const runTests = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { code } = req.body;
    
    const session = await Session.findById(sessionId).populate('assignment');
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }
    
    // Check ownership
    if (session.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to run tests for this session'
      });
    }
    
    // Get test cases from assignment
    const testCases = session.assignment.testCases || [];
    
    if (testCases.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No test cases available for this assignment'
      });
    }
    
    // Run tests using code execution service
    const testResults = await Promise.all(testCases.map(async (testCase) => {
      try {
        const codeToRun = code || session.code;
        const result = await executeCodeSafely(
          codeToRun, 
          session.assignment.language, 
          testCase.input
        );
        
        const passed = result.output.trim() === testCase.expectedOutput.trim();
        
        return {
          testCaseId: testCase._id,
          passed,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: result.output,
          error: result.error || null,
          executionTime: result.executionTime
        };
      } catch (error) {
        return {
          testCaseId: testCase._id,
          passed: false,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: '',
          error: error.message,
          executionTime: 0
        };
      }
    }));
    
    // Update session with test results
    session.submission.testResults = testResults;
    
    // Log activity
    session.logActivity('run_test', {
      codeLength: (code || session.code).length,
      timestamp: Date.now(),
      passedTests: testResults.filter(t => t.passed).length,
      totalTests: testResults.length
    });
    
    await session.save();
    
    return res.status(200).json({
      success: true,
      data: {
        results: testResults,
        allPassed: testResults.every(r => r.passed),
        passedCount: testResults.filter(r => r.passed).length,
        totalCount: testResults.length
      }
    });
  } catch (error) {
    console.error('Run tests error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error running tests'
    });
  }
};

// @desc    Execute code
// @route   POST /api/sessions/:id/execute
// @access  Private (Session owner only)
const executeCode = async (req, res) => {
  try {
    console.log('⚙️ Execute code request received');
    const sessionId = req.params.id;
    const { code, language, input = '' } = req.body;
    
    console.log(`⚙️ Executing code for session ${sessionId}`);
    console.log(`⚙️ Language: ${language}`);
    console.log(`⚙️ Code length: ${code?.length || 0} characters`);
    
    const session = await Session.findById(sessionId);
    
    if (!session) {
      console.log(`❌ Session ${sessionId} not found`);
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }
    
    // Check ownership
    if (session.student.toString() !== req.user._id.toString()) {
      console.log(`❌ Authorization failed for user ${req.user._id} on session ${sessionId}`);
      return res.status(403).json({
        success: false,
        message: 'Not authorized to execute code in this session'
      });
    }
    
    console.log(`⚙️ Starting code execution with language: ${language || session.language}`);
    
    // Execute the code
    const result = await executeCodeSafely(
      code, 
      language || session.language, 
      input
    );
    
    console.log('⚙️ Execution completed with result:', {
      outputLength: result.output?.length || 0,
      error: result.error,
      executionTime: result.executionTime
    });
    
    // Log activity
    session.logActivity('code_change', {
      codeLength: code.length,
      timestamp: Date.now(),
      execution: true
    });
    
    await session.save();
    
    console.log('⚙️ Sending successful response');
    
    return res.status(200).json({
      success: true,
      data: {
        output: result.output,
        error: result.error,
        executionTime: result.executionTime
      }
    });
  } catch (error) {
    console.error('❌ Code execution error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error executing code',
      error: error.message
    });
  }
};

module.exports = {
  getSession,
  updateSession,
  submitSession,
  runTests,
  executeCode
};