import React, { useState } from 'react';
import { MessageSquare, FileText, HelpCircle, X } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import { aiAPI } from '../../../services/api';
import toast from 'react-hot-toast';

// Content for AI Chatbot Panel
const ChatbotPanel = ({ code, language, sessionId }) => {
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Hello! I'm your AI coding assistant. How can I help you today?", 
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString() 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    
    const userMessage = {
      id: messages.length + 1,
      text: input,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    const question = input;
    setInput('');
    setLoading(true);
    
    try {
      // Call real AI API
      console.log('Making AI API call with:', { question, code: code || '', language: language || 'javascript', sessionId });
      const result = await aiAPI.askQuestion({
        question,
        code: code || '',
        language: language || 'javascript',
        sessionId
      });
      
      console.log('AI API response:', result);
      
      const aiResponse = {
        id: messages.length + 2,
        text: result.data.data.answer,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString()
      };
      
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('AI chat error:', error);
      const errorMessage = error.response?.data?.message || 'Sorry, I encountered an error. Please try again.';
      
      const aiResponse = {
        id: messages.length + 2,
        text: errorMessage,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString()
      };
      
      setMessages(prev => [...prev, aiResponse]);
      toast.error('Failed to get AI response');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-3">
        {messages.map(message => (
          <div 
            key={message.id} 
            className={`mb-2 p-2 rounded-lg max-w-[80%] ${
              message.sender === 'user' 
                ? 'ml-auto bg-blue-600 text-white' 
                : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
            }`}
          >
            {message.text}
            <div className={`text-xs mt-1 ${
              message.sender === 'user' 
                ? 'text-blue-200' 
                : 'text-gray-500 dark:text-gray-400'
            }`}>
              {message.timestamp}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-300 dark:border-gray-700">
        <div className="flex">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={loading ? "AI is thinking..." : "Ask a question..."}
            disabled={loading}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-r-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
};

// Content for Teacher Remarks Panel
const TeacherRemarksPanel = () => {
  const remarks = [
    { id: 1, text: 'Good use of loop optimization in your solution.', timestamp: '10:30 AM' },
    { id: 2, text: 'Consider using a more efficient data structure here.', timestamp: '11:15 AM' },
    { id: 3, text: 'Your code is well-documented. Great job!', timestamp: '12:45 PM' }
  ];
  
  return (
    <div className="p-4 h-full overflow-y-auto">
      <h3 className="text-lg font-medium mb-4">Teacher Feedback</h3>
      {remarks.length > 0 ? (
        remarks.map(remark => (
          <div key={remark.id} className="mb-4 p-3 border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900/20 rounded">
            <p className="text-gray-800 dark:text-gray-200">{remark.text}</p>
            <span className="text-xs text-gray-500 dark:text-gray-400">{remark.timestamp}</span>
          </div>
        ))
      ) : (
        <p className="text-gray-500 italic">No teacher remarks available yet.</p>
      )}
    </div>
  );
};

// Content for Help Resources Panel
const HelpResourcesPanel = () => {
  const resources = [
    { id: 1, title: 'JavaScript Array Methods', url: '#' },
    { id: 2, title: 'Understanding Closures', url: '#' },
    { id: 3, title: 'Async/Await Tutorial', url: '#' },
    { id: 4, title: 'Debugging Tips & Tricks', url: '#' }
  ];
  
  return (
    <div className="p-4 h-full overflow-y-auto">
      <h3 className="text-lg font-medium mb-4">Learning Resources</h3>
      <ul className="space-y-2">
        {resources.map(resource => (
          <li key={resource.id}>
            <a 
              href={resource.url}
              className="block p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            >
              {resource.title}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h4 className="font-medium mb-2">Need more help?</h4>
        <p className="text-sm">
          Use the AI chatbot or contact your teacher for personalized assistance with this assignment.
        </p>
      </div>
    </div>
  );
};

// Main Flexible Panel Component
const FlexibleRightPanel = ({ onClose, code, language, sessionId }) => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('chatbot');
  
  // Panel content based on active tab
  const renderPanelContent = () => {
    switch(activeTab) {
      case 'chatbot':
        return <ChatbotPanel code={code} language={language} sessionId={sessionId} />;
      case 'remarks':
        return <TeacherRemarksPanel />;
      case 'help':
        return <HelpResourcesPanel />;
      default:
        return <ChatbotPanel code={code} language={language} sessionId={sessionId} />;
    }
  };
  
  return (
    <div className="flex flex-col h-full sidebar-panel">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-blue-700 text-white">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-blue-300 mr-2"></div>
          <span>Support Panel</span>
        </div>
        <button 
          onClick={onClose}
          className="text-white hover:text-red-200 transition-colors"
          aria-label="Close panel"
        >
          <X size={16} />
        </button>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
        <button
          onClick={() => setActiveTab('chatbot')}
          className={`flex items-center px-4 py-2 ${
            activeTab === 'chatbot' 
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 font-medium' 
              : 'text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300'
          }`}
        >
          <MessageSquare size={16} className="mr-2" />
          AI Chat
        </button>
        <button
          onClick={() => setActiveTab('remarks')}
          className={`flex items-center px-4 py-2 ${
            activeTab === 'remarks' 
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 font-medium' 
              : 'text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300'
          }`}
        >
          <FileText size={16} className="mr-2" />
          Teacher Remarks
        </button>
        <button
          onClick={() => setActiveTab('help')}
          className={`flex items-center px-4 py-2 ${
            activeTab === 'help' 
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 font-medium' 
              : 'text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300'
          }`}
        >
          <HelpCircle size={16} className="mr-2" />
          Help
        </button>
      </div>
      
      {/* Panel Content */}
      <div className="flex-1 overflow-hidden">
        {renderPanelContent()}
      </div>
    </div>
  );
};

export default FlexibleRightPanel;