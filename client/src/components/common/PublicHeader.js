import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import ThemeToggle from './ThemeToggle';
import { BookOpen, ArrowLeft } from 'lucide-react';

const PublicHeader = ({ showBackButton = false, backPath = '/' }) => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-xl shadow-2xl ${
      theme === 'dark'
        ? 'bg-gray-900/85 border-b border-purple-400/30 shadow-purple-400/15'
        : 'bg-white/90 border-b border-gray-200 shadow-gray-500/10'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            {showBackButton && (
              <button
                onClick={() => navigate(backPath)}
                className={`mr-4 p-2 rounded-xl transition-all duration-300 ${
                  theme === 'dark'
                    ? 'text-purple-400 hover:text-pink-400 hover:bg-purple-500/20'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <button 
              onClick={() => navigate('/')}
              className="flex items-center space-x-3 hover:opacity-80 transition-all duration-300 group"
            >
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-pink-500 to-cyan-500 shadow-lg shadow-pink-500/25' 
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg shadow-blue-500/25'
              }`}>
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h1 className={`text-2xl font-black ${
                theme === 'dark'
                  ? 'text-purple-100 group-hover:text-white'
                  : 'text-gray-800/90 group-hover:text-gray-900'
              } transition-colors duration-300`}>
                Codev_EDU
              </h1>
            </button>
          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => navigate('/login')}
                className={`px-5 py-2 text-sm font-bold rounded-xl border border-transparent transition-all duration-300 ${
                  theme === 'dark'
                    ? 'text-purple-300 hover:text-white hover:bg-purple-500/20 hover:border-purple-400/30'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 hover:border-gray-300'
                }`}
              >
                Sign In
              </button>
              <button 
                onClick={() => navigate('/register')}
                className={`text-white px-5 py-2 text-sm font-bold rounded-xl transition-all duration-300 transform hover:scale-105 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-pink-500 to-cyan-500 hover:shadow-xl hover:shadow-pink-500/30 border border-pink-400/30'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl hover:shadow-blue-500/30 border border-blue-400/30'
                }`}
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default PublicHeader;