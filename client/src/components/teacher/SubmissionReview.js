import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useTheme } from '../../contexts/ThemeContext';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Clock,
  FileText,
  Eye,
  Star,
  MessageSquare,
  RotateCcw,
  Award,
  Calendar,
  Code
} from 'lucide-react';

const SubmissionReview = ({ 
  submission, 
  assignment,
  student,
  onAccept,
  onReject,
  onRequestRevision,
  showHistory = false 
}) => {
  const { theme } = useTheme();
  const [showCode, setShowCode] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [reviewAction, setReviewAction] = useState('');
  const [score, setScore] = useState('');
  const [comments, setComments] = useState('');
  const [reason, setReason] = useState('');

  if (!submission || !submission.isSubmitted) {
    return (
      <div className={`border rounded-lg p-6 text-center ${
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        <Clock className={`w-12 h-12 mx-auto mb-2 ${
          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
        }`} />
        <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
          No submission yet
        </p>
      </div>
    );
  }

  const submittedDate = new Date(submission.submittedAt);
  const wasLate = assignment.dueDate && submittedDate > new Date(assignment.dueDate);

  // Get status styling
  const getStatusStyle = () => {
    switch (submission.status) {
      case 'accepted':
        return {
          bgColor: theme === 'dark' ? 'bg-green-900/20' : 'bg-green-50',
          borderColor: theme === 'dark' ? 'border-green-800' : 'border-green-200',
          badgeColor: theme === 'dark' ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-800',
          icon: CheckCircle,
          iconColor: theme === 'dark' ? 'text-green-400' : 'text-green-600'
        };
      case 'rejected':
        return {
          bgColor: theme === 'dark' ? 'bg-red-900/20' : 'bg-red-50',
          borderColor: theme === 'dark' ? 'border-red-800' : 'border-red-200',
          badgeColor: theme === 'dark' ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-800',
          icon: XCircle,
          iconColor: theme === 'dark' ? 'text-red-400' : 'text-red-600'
        };
      case 'needs_revision':
        return {
          bgColor: theme === 'dark' ? 'bg-yellow-900/20' : 'bg-yellow-50',
          borderColor: theme === 'dark' ? 'border-yellow-800' : 'border-yellow-200',
          badgeColor: theme === 'dark' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-800',
          icon: AlertCircle,
          iconColor: theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
        };
      default:
        return {
          bgColor: theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50',
          borderColor: theme === 'dark' ? 'border-blue-800' : 'border-blue-200',
          badgeColor: theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-800',
          icon: Clock,
          iconColor: theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
        };
    }
  };

  const statusStyle = getStatusStyle();
  const StatusIcon = statusStyle.icon;

  const handleReviewSubmit = async () => {
    const reviewData = {
      score: reviewAction === 'accept' ? parseInt(score) : undefined,
      comments: comments.trim(),
      reason: reason.trim()
    };

    try {
      if (reviewAction === 'accept') {
        await onAccept(reviewData);
      } else if (reviewAction === 'reject') {
        await onReject(reviewData);
      } else if (reviewAction === 'revision') {
        await onRequestRevision(reviewData);
      }
      
      setShowReviewDialog(false);
      setScore('');
      setComments('');
      setReason('');
    } catch (error) {
      console.error('Review submission error:', error);
    }
  };

  const openReviewDialog = (action) => {
    setReviewAction(action);
    setShowReviewDialog(true);
  };

  return (
    <div className={`border rounded-lg shadow-sm overflow-hidden ${
      theme === 'dark' 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-200'
    }`}>
      {/* Header */}
      <div className={`${statusStyle.bgColor} ${statusStyle.borderColor} border-b p-6`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <StatusIcon className={`w-5 h-5 mr-3 ${statusStyle.iconColor}`} />
            <div>
              <h3 className={`text-lg font-medium ${
                theme === 'dark' ? 'text-white' : 'text-gray-800'
              }`}>
                {student.name}'s Submission
              </h3>
              <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                Submitted {formatDistanceToNow(submittedDate, { addSuffix: true })}
                {wasLate && (
                  <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                    theme === 'dark' 
                      ? 'bg-red-900/30 text-red-400' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    Late
                  </span>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex flex-col items-end">
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusStyle.badgeColor}`}>
              {submission.status === 'accepted' ? 'Accepted' :
               submission.status === 'rejected' ? 'Rejected' :
               submission.status === 'needs_revision' ? 'Needs Revision' : 'Pending Review'}
            </span>
            {submission.score !== undefined && (
              <div className="mt-2 flex items-center">
                <Star className="w-4 h-4 text-yellow-500 mr-1" />
                <span className="text-sm font-medium">
                  {submission.score}/100
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submission Details */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div className={`flex items-center text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <User className={`w-4 h-4 mr-2 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <span className="font-medium">{student.name}</span>
              <span className={`ml-1 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>({student.email})</span>
            </div>
            
            <div className={`flex items-center text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <Calendar className={`w-4 h-4 mr-2 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <span>{submittedDate.toLocaleString()}</span>
            </div>

            <div className="flex items-center text-sm">
              <Code className={`w-4 h-4 mr-2 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <span className={`font-mono px-2 py-1 rounded text-xs ${
                theme === 'dark' 
                  ? 'bg-gray-700 text-gray-300' 
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {assignment.language}
              </span>
            </div>

            {submission.attemptNumber > 1 && (
              <div className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Attempt #{submission.attemptNumber}
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {submission.testResults && (
              <div>
                <h5 className={`text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>Test Results</h5>
                <div className="text-sm">
                  <span className={`font-medium ${
                    theme === 'dark' ? 'text-green-400' : 'text-green-600'
                  }`}>
                    {submission.testResults.filter(r => r.passed).length}
                  </span>
                  <span className={`${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}> / {submission.testResults.length} tests passed</span>
                </div>
              </div>
            )}

            {submission.reviewedAt && (
              <div>
                <h5 className={`text-sm font-medium mb-1 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>Last Review</h5>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {formatDistanceToNow(new Date(submission.reviewedAt), { addSuffix: true })}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Code Preview */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className={`text-sm font-medium flex items-center ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
            }`}>
              <FileText className="w-4 h-4 mr-2" />
              Submitted Code
            </h4>
            <button
              onClick={() => setShowCode(!showCode)}
              className={`flex items-center text-sm transition-colors ${
                theme === 'dark'
                  ? 'text-purple-400 hover:text-purple-300'
                  : 'text-blue-600 hover:text-blue-800'
              }`}
            >
              <Eye className="w-4 h-4 mr-1" />
              {showCode ? 'Hide Code' : 'View Code'}
            </button>
          </div>

          {showCode && (
            <div className={`border rounded-lg overflow-hidden ${
              theme === 'dark' ? 'border-gray-600' : 'border-gray-300'
            }`}>
              <div className="bg-gray-800 text-white text-xs py-2 px-3">
                <span className="font-mono">{assignment.language}</span>
              </div>
              <pre className={`p-4 text-sm font-mono overflow-x-auto max-h-96 overflow-y-auto ${
                theme === 'dark' 
                  ? 'bg-gray-900 text-gray-300' 
                  : 'bg-gray-50 text-gray-900'
              }`}>
                {submission.submittedCode || 'No code available'}
              </pre>
            </div>
          )}
        </div>

        {/* Current Review Status */}
        {submission.teacherComments && (
          <div className={`mb-6 p-4 rounded-lg ${
            theme === 'dark' 
              ? 'bg-gray-700 border border-gray-600' 
              : 'bg-gray-50 border border-gray-200'
          }`}>
            <h5 className={`text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>Your Comments</h5>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
            }`}>{submission.teacherComments}</p>
          </div>
        )}

        {submission.revisionReason && (
          <div className={`mb-6 p-4 border rounded-lg ${
            theme === 'dark' 
              ? 'bg-yellow-900/20 border-yellow-800' 
              : 'bg-yellow-50 border-yellow-200'
          }`}>
            <h5 className={`text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-yellow-300' : 'text-yellow-800'
            }`}>Revision Request</h5>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-yellow-200' : 'text-yellow-700'
            }`}>{submission.revisionReason}</p>
          </div>
        )}

        {/* Action Buttons */}
        {submission.status === 'pending' && (
          <div className={`flex flex-wrap gap-3 pt-4 border-t ${
            theme === 'dark' ? 'border-gray-600' : 'border-gray-200'
          }`}>
            <button
              onClick={() => openReviewDialog('accept')}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Accept Submission
            </button>
            
            <button
              onClick={() => openReviewDialog('revision')}
              className="flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Request Revision
            </button>
            
            <button
              onClick={() => openReviewDialog('reject')}
              className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject Submission
            </button>
          </div>
        )}

        {submission.status !== 'pending' && (
          <div className={`pt-4 border-t ${
            theme === 'dark' ? 'border-gray-600' : 'border-gray-200'
          }`}>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              This submission has been {submission.status.replace('_', ' ')} and cannot be reviewed again.
            </p>
          </div>
        )}
      </div>

      {/* Review Dialog */}
      {showReviewDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto ${
            theme === 'dark' 
              ? 'bg-gray-800 border border-gray-700' 
              : 'bg-white border border-gray-200'
          }`}>
            <div className="p-6">
              <h3 className={`text-lg font-medium mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {reviewAction === 'accept' ? 'Accept Submission' :
                 reviewAction === 'reject' ? 'Reject Submission' : 'Request Revision'}
              </h3>

              {reviewAction === 'accept' && (
                <div className="mb-4">
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Score (0-100) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg transition-colors outline-none ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/20'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    }`}
                    placeholder="Enter score..."
                  />
                </div>
              )}

              {(reviewAction === 'reject' || reviewAction === 'revision') && (
                <div className="mb-4">
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {reviewAction === 'reject' ? 'Reason for rejection *' : 'Reason for revision *'}
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    className={`w-full px-3 py-2 border rounded-lg transition-colors outline-none ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    }`}
                    placeholder={`Explain why this submission ${reviewAction === 'reject' ? 'is rejected' : 'needs revision'}...`}
                  />
                </div>
              )}

              <div className="mb-6">
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Additional Comments
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={4}
                  className={`w-full px-3 py-2 border rounded-lg transition-colors outline-none ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  }`}
                  placeholder="Provide feedback to the student..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowReviewDialog(false)}
                  className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleReviewSubmit}
                  disabled={
                    (reviewAction === 'accept' && (!score || score < 0 || score > 100)) ||
                    ((reviewAction === 'reject' || reviewAction === 'revision') && !reason.trim())
                  }
                  className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors ${
                    reviewAction === 'accept' ? 'bg-green-600 hover:bg-green-700' :
                    reviewAction === 'reject' ? 'bg-red-600 hover:bg-red-700' :
                    'bg-yellow-600 hover:bg-yellow-700'
                  } disabled:bg-gray-400 disabled:cursor-not-allowed`}
                >
                  {reviewAction === 'accept' ? 'Accept' :
                   reviewAction === 'reject' ? 'Reject' : 'Request Revision'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionReview;