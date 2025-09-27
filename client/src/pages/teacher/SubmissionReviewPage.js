import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentAPI, reviewAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import CodeEditor from '../components/CodeEditor';
import AIFeedbackPanel from '../components/AIFeedbackPanel';

const SubmissionReviewPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [submission, setSubmission] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [student, setStudent] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [isGeneratingAISuggestions, setIsGeneratingAISuggestions] = useState(false);
  
  // Form state
  const [overallFeedback, setOverallFeedback] = useState('');
  const [codeAnnotations, setCodeAnnotations] = useState([]);
  const [codeQuality, setCodeQuality] = useState(3);
  const [algorithmEfficiency, setAlgorithmEfficiency] = useState(3);
  const [problemSolving, setProblemSolving] = useState(3);
  const [codeStyle, setCodeStyle] = useState(3);
  
  useEffect(() => {
    const fetchSubmissionData = async () => {
      try {
        setLoading(true);
        
        // Fetch submission session
        const sessionResponse = await assignmentAPI.getSession(sessionId);
        const sessionData = sessionResponse.data.data.session;
        setSubmission(sessionData);
        
        // Fetch related assignment
        if (sessionData.assignment) {
          const assignmentResponse = await assignmentAPI.get(sessionData.assignment);
          setAssignment(assignmentResponse.data.data.assignment);
        }
        
        // Get student details
        setStudent(sessionData.student);
        
        // Check for existing review
        try {
          const reviewResponse = await reviewAPI.getReview(sessionId);
          const reviewData = reviewResponse.data.data.review;
          setExistingReview(reviewData);
          
          // Pre-fill form with existing review data
          setOverallFeedback(reviewData.overallFeedback || '');
          setCodeAnnotations(reviewData.codeAnnotations || []);
          setCodeQuality(reviewData.codeQuality || 3);
          setAlgorithmEfficiency(reviewData.algorithmEfficiency || 3);
          setProblemSolving(reviewData.problemSolving || 3);
          setCodeStyle(reviewData.codeStyle || 3);
          
          // Set AI suggestions if they exist
          if (reviewData.aiSuggestions && reviewData.aiSuggestions.suggestions) {
            setAiSuggestions(reviewData.aiSuggestions.suggestions);
          }
        } catch (error) {
          // No existing review, that's okay
          console.log('No existing review found');
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching submission data:', error);
        toast.error('Failed to load submission data');
        setLoading(false);
      }
    };
    
    fetchSubmissionData();
  }, [sessionId]);
  
  const handleGenerateAISuggestions = async () => {
    try {
      setIsGeneratingAISuggestions(true);
      toast.loading('Generating AI suggestions...');
      
      const response = await reviewAPI.generateAISuggestions(sessionId);
      setAiSuggestions(response.data.data.suggestions);
      
      toast.dismiss();
      toast.success('AI suggestions generated successfully');
    } catch (error) {
      console.error('Error generating AI suggestions:', error);
      toast.dismiss();
      toast.error('Failed to generate AI suggestions');
    } finally {
      setIsGeneratingAISuggestions(false);
    }
  };
  
  const handleAddAnnotation = (lineNumber, comment, type = 'suggestion') => {
    const newAnnotation = {
      lineNumber,
      comment,
      type
    };
    
    setCodeAnnotations([...codeAnnotations, newAnnotation]);
  };
  
  const handleDeleteAnnotation = (index) => {
    const updatedAnnotations = [...codeAnnotations];
    updatedAnnotations.splice(index, 1);
    setCodeAnnotations(updatedAnnotations);
  };
  
  const handleSubmitReview = async () => {
    try {
      const reviewData = {
        overallFeedback,
        codeAnnotations,
        codeQuality,
        algorithmEfficiency,
        problemSolving,
        codeStyle
      };
      
      toast.loading('Saving review...');
      await reviewAPI.createOrUpdateReview(sessionId, reviewData);
      
      toast.dismiss();
      toast.success('Review submitted successfully');
      
      // Redirect back to submissions list or dashboard
      navigate('/teacher-dashboard');
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.dismiss();
      toast.error('Failed to submit review');
    }
  };
  
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-pulse text-xl">Loading submission...</div>
      </div>
    );
  }
  
  if (!submission || !submission.submission || !submission.submission.isSubmitted) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">No submission found or submission is not complete</div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate('/teacher-dashboard')}
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 010 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Dashboard
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Student & Assignment Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Submission Details</h2>
          
          <div className="mb-4">
            <h3 className="font-semibold text-gray-700">Student</h3>
            <p>{student?.name}</p>
          </div>
          
          <div className="mb-4">
            <h3 className="font-semibold text-gray-700">Assignment</h3>
            <p>{assignment?.title}</p>
          </div>
          
          <div className="mb-4">
            <h3 className="font-semibold text-gray-700">Language</h3>
            <p className="capitalize">{submission.language}</p>
          </div>
          
          <div className="mb-4">
            <h3 className="font-semibold text-gray-700">Submitted</h3>
            <p>{new Date(submission.submission.submittedAt).toLocaleDateString()} at {new Date(submission.submission.submittedAt).toLocaleTimeString()}</p>
          </div>
          
          <div className="mb-4">
            <h3 className="font-semibold text-gray-700">Test Results</h3>
            {submission.submission.testResults && submission.submission.testResults.length > 0 ? (
              <div>
                <p className="text-sm">
                  {submission.submission.testResults.filter(t => t.passed).length} / {submission.submission.testResults.length} tests passed
                </p>
                <div className="mt-2 h-2 bg-gray-200 rounded-full">
                  <div 
                    className="h-2 bg-green-500 rounded-full" 
                    style={{ width: `${(submission.submission.testResults.filter(t => t.passed).length / submission.submission.testResults.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No test results available</p>
            )}
          </div>
        </div>
        
        {/* Middle column - Code Review */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Code Submission</h2>
            <button
              onClick={handleGenerateAISuggestions}
              disabled={isGeneratingAISuggestions}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-purple-300"
            >
              {isGeneratingAISuggestions ? 'Generating...' : 'Generate AI Suggestions'}
            </button>
          </div>
          
          <div className="mb-6">
            <CodeEditor
              code={submission.submission.submittedCode}
              language={submission.language}
              readOnly={true}
              annotations={codeAnnotations}
              onAddAnnotation={handleAddAnnotation}
            />
          </div>
          
          {/* Code Annotations List */}
          <div className="mt-6">
            <h3 className="font-semibold text-gray-700 mb-2">Code Annotations</h3>
            {codeAnnotations.length === 0 ? (
              <p className="text-sm text-gray-500">No annotations added yet. Click on line numbers in the code to add annotations.</p>
            ) : (
              <div className="space-y-2">
                {codeAnnotations.map((annotation, index) => (
                  <div key={index} className="flex items-start p-2 bg-gray-50 rounded">
                    <div className="mr-2 px-2 py-1 bg-gray-200 rounded text-xs font-mono">
                      Line {annotation.lineNumber}
                    </div>
                    <div className="flex-grow">
                      <div className={`text-sm ${
                        annotation.type === 'issue' ? 'text-red-700' :
                        annotation.type === 'praise' ? 'text-green-700' :
                        annotation.type === 'question' ? 'text-blue-700' :
                        'text-gray-700'
                      }`}>
                        {annotation.comment}
                      </div>
                      <div className="text-xs text-gray-500 mt-1 capitalize">{annotation.type}</div>
                    </div>
                    <button
                      onClick={() => handleDeleteAnnotation(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Right column - AI Suggestions & Review Form */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-3">
          <h2 className="text-xl font-bold mb-4">Submission Review</h2>
          
          {/* AI Suggestions Panel */}
          {aiSuggestions.length > 0 && (
            <div className="mb-6">
              <AIFeedbackPanel suggestions={aiSuggestions} />
            </div>
          )}
          
          {/* Review Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Overall Feedback</label>
              <textarea
                value={overallFeedback}
                onChange={(e) => setOverallFeedback(e.target.value)}
                rows={5}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Provide overall feedback for the student's submission..."
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Code Quality (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={codeQuality}
                  onChange={(e) => setCodeQuality(parseInt(e.target.value))}
                  className="mt-1 block w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Needs Work</span>
                  <span>Excellent</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Algorithm Efficiency (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={algorithmEfficiency}
                  onChange={(e) => setAlgorithmEfficiency(parseInt(e.target.value))}
                  className="mt-1 block w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Needs Work</span>
                  <span>Excellent</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Problem Solving (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={problemSolving}
                  onChange={(e) => setProblemSolving(parseInt(e.target.value))}
                  className="mt-1 block w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Needs Work</span>
                  <span>Excellent</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Code Style (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={codeStyle}
                  onChange={(e) => setCodeStyle(parseInt(e.target.value))}
                  className="mt-1 block w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Needs Work</span>
                  <span>Excellent</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end">
              <button
                onClick={() => navigate('/teacher-dashboard')}
                className="mr-4 px-6 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmissionReviewPage;