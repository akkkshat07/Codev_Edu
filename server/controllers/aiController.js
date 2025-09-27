const AITeachingAssistant = require('../services/aiService');
const Session = require('../models/Session');

const aiAssistant = new AITeachingAssistant();

// @desc    Get AI help for finding bugs
// @route   POST /api/ai/find-bug
// @access  Private (Student only)
const findBug = async (req, res) => {
  try {
    const { code, errorMessage, language, sessionId } = req.body;
    
    // Validate AI service
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'AI service not configured'
      });
    }

    // Get AI hint
    const hint = await aiAssistant.findBug(code, errorMessage, language);

    // Log AI request in session if provided
    if (sessionId) {
      const session = await Session.findById(sessionId);
      if (session && session.student.toString() === req.user._id.toString()) {
        session.logActivity('ai_request', {
          type: 'find-bug',
          codeLength: code.length,
          hasError: !!errorMessage
        });
        await session.save();
      }
    }

    res.status(200).json({
      success: true,
      data: {
        hint,
        type: 'find-bug'
      }
    });
  } catch (error) {
    console.error('Find bug AI error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting AI assistance',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get AI explanation for code
// @route   POST /api/ai/explain
// @access  Private (Student only)
const explainCode = async (req, res) => {
  try {
    const { code, language, sessionId } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'AI service not configured'
      });
    }

    const explanation = await aiAssistant.explainCode(code, language);

    // Log AI request in session if provided
    if (sessionId) {
      const session = await Session.findById(sessionId);
      if (session && session.student.toString() === req.user._id.toString()) {
        session.logActivity('ai_request', {
          type: 'explain',
          codeLength: code.length
        });
        await session.save();
      }
    }

    res.status(200).json({
      success: true,
      data: {
        explanation,
        type: 'explain'
      }
    });
  } catch (error) {
    console.error('Explain code AI error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting AI explanation',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get AI suggestions for improvement
// @route   POST /api/ai/improve
// @access  Private (Student only)
const suggestImprovement = async (req, res) => {
  try {
    const { code, language, sessionId } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'AI service not configured'
      });
    }

    const suggestions = await aiAssistant.suggestImprovement(code, language);

    // Log AI request in session if provided
    if (sessionId) {
      const session = await Session.findById(sessionId);
      if (session && session.student.toString() === req.user._id.toString()) {
        session.logActivity('ai_request', {
          type: 'improve',
          codeLength: code.length
        });
        await session.save();
      }
    }

    res.status(200).json({
      success: true,
      data: {
        suggestions,
        type: 'improve'
      }
    });
  } catch (error) {
    console.error('Suggest improvement AI error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting AI suggestions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get AI answer for general question
// @route   POST /api/ai/ask
// @access  Private (Student only)
const askQuestion = async (req, res) => {
  try {
    const { question, code, language, sessionId } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'AI service not configured'
      });
    }

    const answer = await aiAssistant.answerGeneralQuestion(question, code, language);

    // Log AI request in session if provided
    if (sessionId) {
      const session = await Session.findById(sessionId);
      if (session && session.student.toString() === req.user._id.toString()) {
        session.logActivity('ai_request', {
          type: 'general',
          question: question.substring(0, 100), // Store first 100 chars
          hasCode: !!code
        });
        await session.save();
      }
    }

    res.status(200).json({
      success: true,
      data: {
        answer,
        type: 'general',
        question
      }
    });
  } catch (error) {
    console.error('Ask question AI error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting AI answer',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get AI hint for specific concept
// @route   POST /api/ai/hint
// @access  Private (Student only)
const getHint = async (req, res) => {
  try {
    const { code, concept, language, sessionId } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'AI service not configured'
      });
    }

    const hint = await aiAssistant.generateHint(code, concept, language);

    // Log AI request in session if provided
    if (sessionId) {
      const session = await Session.findById(sessionId);
      if (session && session.student.toString() === req.user._id.toString()) {
        session.logActivity('ai_request', {
          type: 'hint',
          concept: concept,
          codeLength: code.length
        });
        await session.save();
      }
    }

    res.status(200).json({
      success: true,
      data: {
        hint,
        type: 'hint',
        concept
      }
    });
  } catch (error) {
    console.error('Get hint AI error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting AI hint',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Check AI service status
// @route   GET /api/ai/status
// @access  Private
const getStatus = async (req, res) => {
  try {
    const isConfigured = !!process.env.GEMINI_API_KEY;
    let isWorking = false;

    if (isConfigured) {
      isWorking = await aiAssistant.validateAPIKey();
    }

    res.status(200).json({
      success: true,
      data: {
        configured: isConfigured,
        working: isWorking,
        message: isConfigured ? 
          (isWorking ? 'AI service is ready' : 'AI service configured but not responding') :
          'AI service not configured'
      }
    });
  } catch (error) {
    console.error('AI status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking AI service status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Validate AI API key
// @route   GET /api/ai/validate-key
// @access  Private
const validateApiKey = async (req, res) => {
  try {
    const isConfigured = !!process.env.GEMINI_API_KEY;
    let isWorking = false;

    if (isConfigured) {
      isWorking = await aiAssistant.validateAPIKey();
    }

    res.status(200).json({
      success: true,
      data: {
        configured: isConfigured,
        working: isWorking,
        message: isConfigured ? 
          (isWorking ? 'API key is valid' : 'API key is invalid or service is not responding') :
          'API key is not configured'
      }
    });
  } catch (error) {
    console.error('API key validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error validating API key',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  findBug,
  explainCode,
  suggestImprovement,
  askQuestion,
  getHint,
  getStatus,
  validateApiKey
};
