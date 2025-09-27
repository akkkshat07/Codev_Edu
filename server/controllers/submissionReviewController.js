const SubmissionReview = require('../models/SubmissionReview');
const Session = require('../models/Session');
const User = require('../models/User');
const aiService = require('../services/aiService');

// Create or update a submission review
const createOrUpdateReview = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const teacherId = req.user._id;
    const { 
      overallFeedback,
      codeAnnotations,
      codeQuality,
      algorithmEfficiency,
      problemSolving,
      codeStyle
    } = req.body;

    // Verify the session exists and belongs to a classroom where this teacher is the owner
    const session = await Session.findById(sessionId)
      .populate({
        path: 'classroom',
        select: 'teacher'
      });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Submission session not found'
      });
    }

    if (!session.submission.isSubmitted) {
      return res.status(400).json({
        success: false,
        message: 'Cannot review a submission that has not been submitted yet'
      });
    }

    // Check if user is the teacher of this classroom
    if (session.classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - you are not the teacher of this classroom'
      });
    }

    // Find existing review or create a new one
    let review = await SubmissionReview.findOne({ session: sessionId });

    if (review) {
      // Update existing review
      review.overallFeedback = overallFeedback || review.overallFeedback;
      if (codeAnnotations) review.codeAnnotations = codeAnnotations;
      if (codeQuality) review.codeQuality = codeQuality;
      if (algorithmEfficiency) review.algorithmEfficiency = algorithmEfficiency;
      if (problemSolving) review.problemSolving = problemSolving;
      if (codeStyle) review.codeStyle = codeStyle;
    } else {
      // Create a new review
      review = new SubmissionReview({
        session: sessionId,
        teacher: teacherId,
        overallFeedback,
        codeAnnotations: codeAnnotations || [],
        codeQuality,
        algorithmEfficiency,
        problemSolving,
        codeStyle
      });
    }

    await review.save();

    // Update the session with the review grade
    const averageScore = calculateAverageScore(review);
    
    await Session.findByIdAndUpdate(sessionId, {
      'submission.grade': averageScore,
      'submission.feedback': overallFeedback
    });

    res.status(200).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Create/Update review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get a submission review
const getReview = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const teacherId = req.user._id;

    // Verify the session exists and belongs to a classroom where this teacher is the owner
    const session = await Session.findById(sessionId)
      .populate({
        path: 'classroom',
        select: 'teacher'
      });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Submission session not found'
      });
    }

    // Check if user is the teacher of this classroom
    if (session.classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - you are not the teacher of this classroom'
      });
    }

    const review = await SubmissionReview.findOne({ session: sessionId });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'No review found for this submission'
      });
    }

    res.status(200).json({
      success: true,
      data: { review }
    });
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Generate AI suggestions for student code improvement
const generateAISuggestions = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const teacherId = req.user._id;

    // Verify the session exists and belongs to a classroom where this teacher is the owner
    const session = await Session.findById(sessionId)
      .populate({
        path: 'classroom',
        select: 'teacher'
      })
      .populate({
        path: 'assignment',
        select: 'title instructions language'
      })
      .populate({
        path: 'student',
        select: 'name'
      });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Submission session not found'
      });
    }

    // Check if user is the teacher of this classroom
    if (session.classroom.teacher.toString() !== teacherId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - you are not the teacher of this classroom'
      });
    }

    if (!session.submission.isSubmitted) {
      return res.status(400).json({
        success: false,
        message: 'Cannot generate suggestions for a submission that has not been submitted yet'
      });
    }

    // Get code from the submission
    const code = session.submission.submittedCode;
    const language = session.assignment.language;
    const assignmentTitle = session.assignment.title;
    const assignmentInstructions = session.assignment.instructions;
    const studentName = session.student.name;

    // Find or initialize review
    let review = await SubmissionReview.findOne({ session: sessionId });
    if (!review) {
      review = new SubmissionReview({
        session: sessionId,
        teacher: teacherId,
        codeAnnotations: []
      });
    }

    // Generate AI suggestions
    const aiAssistant = new aiService.AITeachingAssistant();
    const prompt = `
You are an experienced programming educator reviewing a student's code submission.

Student: ${studentName}
Assignment: ${assignmentTitle}
Instructions: ${assignmentInstructions}
Language: ${language}

Student's submitted code:
\`\`\`${language}
${code}
\`\`\`

Please provide 3-5 specific, actionable suggestions to help this student improve their code. For each suggestion:
1. Identify a specific area for improvement (efficiency, readability, problem-solving approach, etc.)
2. Explain why this is important for their learning
3. Provide a concrete example of how they could improve this aspect
4. Connect this feedback to broader programming principles they should understand

Format your response as numbered points. Be encouraging and constructive, assuming this student is still developing their programming skills.
`;

    const aiResponse = await aiAssistant.makeRequest(prompt);

    // Parse suggestions from AI response
    const suggestions = aiResponse
      .split(/\d+\.\s+/) // Split by numbered points
      .filter(suggestion => suggestion.trim().length > 0); // Remove empty items

    // Update review with AI suggestions
    review.aiSuggestions = {
      used: true,
      suggestions: suggestions,
      generatedAt: Date.now()
    };

    await review.save();

    res.status(200).json({
      success: true,
      message: 'AI suggestions generated successfully',
      data: {
        suggestions: suggestions
      }
    });
  } catch (error) {
    console.error('Generate AI suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating AI suggestions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Helper function to calculate average score from review metrics
const calculateAverageScore = (review) => {
  const { codeQuality, algorithmEfficiency, problemSolving, codeStyle } = review;
  const total = codeQuality + algorithmEfficiency + problemSolving + codeStyle;
  // Convert from 1-5 scale to 0-100 scale
  return Math.round((total / 20) * 100);
};

module.exports = {
  createOrUpdateReview,
  getReview,
  generateAISuggestions
};