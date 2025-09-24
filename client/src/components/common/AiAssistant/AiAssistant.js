import React, { useState } from 'react';
import { aiAPI } from '../../../services/api';
import toast from 'react-hot-toast';

const AiAssistant = ({ code, language, sessionId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [activeTab, setActiveTab] = useState('find-bug');
  const [question, setQuestion] = useState('');

  const handleAiRequest = async (type) => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    setLoading(true);
    setResponse(null);
    
    try {
      let result;
      const baseParams = { code, language, sessionId };
      
      switch (type) {
        case 'find-bug':
          result = await aiAPI.findBug(baseParams);
          break;
        case 'explain':
          result = await aiAPI.explainCode(baseParams);
          break;
        case 'improve':
          result = await aiAPI.suggestImprovement(baseParams);
          break;
        case 'ask':
          if (!question.trim()) {
            toast.error('Please enter a question');
            setLoading(false);
            return;
          }
          result = await aiAPI.askQuestion({ ...baseParams, question });
          break;
        case 'hint':
          result = await aiAPI.getHint(baseParams);
          break;
        default:
          throw new Error('Unknown AI request type');
      }
      
      setResponse(result.data.data);
      toast.success('AI assistant responded');
    } catch (error) {
      console.error(`AI ${type} error:`, error);
      const message = error.response?.data?.message || 'Failed to get AI assistance';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* AI Assistant Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-blue-600 hover:bg-blue-700 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg"
        title="AI Assistant"
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
          </svg>
        )}
      </button>

      {/* AI Assistant Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 bg-white rounded-lg shadow-xl w-80 sm:w-96 overflow-hidden border border-gray-200">
          <div className="bg-gray-50 border-b p-3 flex justify-between items-center">
            <h3 className="font-semibold text-lg">AI Teaching Assistant</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b overflow-x-auto">
            <button
              onClick={() => setActiveTab('find-bug')}
              className={`px-4 py-2 text-sm ${activeTab === 'find-bug' ? 'border-b-2 border-blue-500 font-medium' : ''}`}
            >
              Find Bug
            </button>
            <button
              onClick={() => setActiveTab('explain')}
              className={`px-4 py-2 text-sm ${activeTab === 'explain' ? 'border-b-2 border-blue-500 font-medium' : ''}`}
            >
              Explain
            </button>
            <button
              onClick={() => setActiveTab('improve')}
              className={`px-4 py-2 text-sm ${activeTab === 'improve' ? 'border-b-2 border-blue-500 font-medium' : ''}`}
            >
              Improve
            </button>
            <button
              onClick={() => setActiveTab('ask')}
              className={`px-4 py-2 text-sm ${activeTab === 'ask' ? 'border-b-2 border-blue-500 font-medium' : ''}`}
            >
              Ask
            </button>
            <button
              onClick={() => setActiveTab('hint')}
              className={`px-4 py-2 text-sm ${activeTab === 'hint' ? 'border-b-2 border-blue-500 font-medium' : ''}`}
            >
              Hint
            </button>
          </div>

          {/* Content */}
          <div className="p-4">
            {activeTab === 'ask' && (
              <div className="mb-3">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a question about your code..."
                  className="w-full border rounded-md px-3 py-2 text-sm"
                />
              </div>
            )}

            <button
              onClick={() => handleAiRequest(activeTab)}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-md py-2 text-sm font-medium"
            >
              {loading ? 'Thinking...' : getButtonText(activeTab)}
            </button>

            {/* Response */}
            {response && (
              <div className="mt-4 bg-gray-50 rounded-md p-3 text-sm border">
                <div className="prose prose-sm max-w-none">
                  {response.hint && (
                    <div className="whitespace-pre-wrap">{response.hint}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to get button text based on active tab
const getButtonText = (tab) => {
  switch (tab) {
    case 'find-bug':
      return 'Find Bug in My Code';
    case 'explain':
      return 'Explain This Code';
    case 'improve':
      return 'Suggest Improvements';
    case 'ask':
      return 'Ask Question';
    case 'hint':
      return 'Get a Hint';
    default:
      return 'Get AI Help';
  }
};

export default AiAssistant;