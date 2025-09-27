import React from 'react';

const AIFeedbackPanel = ({ suggestions }) => {
  return (
    <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
      <div className="flex items-center mb-4">
        <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center mr-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zm0 14a6 6 0 110-12 6 6 0 010 12z" clipRule="evenodd" />
            <path fillRule="evenodd" d="M10 4a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 4z" clipRule="evenodd" />
            <path fillRule="evenodd" d="M10 11a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-purple-800">AI-Generated Feedback</h3>
      </div>
      
      {suggestions.length === 0 ? (
        <p className="text-gray-600 italic">No AI suggestions available yet. Click "Generate AI Suggestions" to analyze this submission.</p>
      ) : (
        <div className="space-y-4">
          {suggestions.map((suggestion, index) => (
            <div key={index} className="bg-white p-4 rounded shadow-sm">
              <p className="text-gray-800 leading-relaxed">{suggestion}</p>
            </div>
          ))}
        </div>
      )}
      
      <div className="mt-4 text-xs text-gray-500">
        <p>AI suggestions are generated using Gemini AI. They are meant to assist teachers, not replace human review.</p>
      </div>
    </div>
  );
};

export default AIFeedbackPanel;