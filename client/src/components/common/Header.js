import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import ThemeToggle from '../common/ThemeToggle';
import { 
  LogOut, 
  User, 
  Book, 
  Settings, 
  Home, 
  Users, 
  Trophy, 
  Menu, 
  X,
  BookOpen,
  Monitor,
  GraduationCap
} from 'lucide-react';

const Header = () => {
  const { currentUser, logout } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;
  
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
            <button 
              onClick={() => handleNavigation('/')}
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

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2">
            <button
              onClick={() => handleNavigation('/')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                isActive('/') || (!currentUser && location.pathname === '/')
                  ? theme === 'dark'
                    ? 'bg-gradient-to-r from-pink-500/20 to-cyan-500/20 text-pink-400 border border-pink-400/30 backdrop-blur-sm'
                    : 'bg-blue-100 text-blue-700 border border-blue-300'
                  : theme === 'dark'
                  ? 'text-purple-300 hover:text-white hover:bg-purple-500/20 border border-transparent hover:border-purple-400/30'
                  : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 border border-transparent hover:border-gray-300'
              }`}
            >
              <Home className="w-4 h-4 inline-block mr-2" />
              {currentUser ? 'Dashboard' : 'Home'}
            </button>

            {currentUser && (
              <>
                {currentUser.role === 'teacher' && (
                  <>
                    <button
                      onClick={() => handleNavigation('/teacher-dashboard')}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/teacher-dashboard')
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                          : theme === 'dark'
                          ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                          : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <Monitor className="w-4 h-4 inline-block mr-1" />
                      Teaching
                    </button>
                  </>
                )}

                {currentUser.role === 'student' && (
                  <button
                    onClick={() => handleNavigation('/student-progress')}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      location.pathname.includes('/student-progress')
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                        : theme === 'dark'
                        ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 inline-block mr-1" />
                    My Progress
                  </button>
                )}

                <button
                  onClick={() => handleNavigation('/classrooms')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname.includes('/classroom')
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                      : theme === 'dark'
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Users className="w-4 h-4 inline-block mr-1" />
                  Classrooms
                </button>

                <button
                  onClick={() => handleNavigation('/assignments')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname.includes('/assignment')
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                      : theme === 'dark'
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Book className="w-4 h-4 inline-block mr-1" />
                  Assignments
                </button>
              </>
            )}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center space-x-3">
            <ThemeToggle />
            
            {currentUser ? (
              <div className="relative group">
                <button className={`flex items-center space-x-3 px-4 py-2 rounded-xl border transition-all duration-300 backdrop-blur-sm ${
                  theme === 'dark'
                    ? 'bg-purple-900/30 border-purple-500/20 hover:bg-purple-500/20 hover:border-pink-400/30'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                }`}>
                  <span className={`hidden md:inline-block text-sm font-bold ${
                    theme === 'dark' ? 'text-purple-200' : 'text-gray-700'
                  }`}>
                    {currentUser.name || currentUser.email}
                  </span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg ${
                    theme === 'dark'
                      ? 'bg-gradient-to-r from-pink-500 to-cyan-500 shadow-pink-500/25'
                      : 'bg-gradient-to-r from-blue-500 to-purple-600 shadow-blue-500/25'
                  }`}>
                    <User size={16} className="text-white" />
                  </div>
                </button>
                
                <div className={`absolute right-0 mt-3 w-64 backdrop-blur-xl border rounded-2xl shadow-2xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 ${
                  theme === 'dark'
                    ? 'bg-black/90 border-purple-500/30 shadow-purple-500/20'
                    : 'bg-white/95 border-gray-200 shadow-gray-500/20'
                }`}>
                  <div className={`px-4 py-3 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {currentUser.name || 'User'}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {currentUser.email}
                    </p>
                    <p className={`text-xs font-medium ${
                      currentUser.role === 'teacher' ? 'text-blue-600' : 'text-green-600'
                    }`}>
                      {currentUser.role?.charAt(0).toUpperCase() + currentUser.role?.slice(1)}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => handleNavigation('/profile')}
                    className={`w-full text-left px-4 py-2 text-sm ${
                      theme === 'dark' 
                        ? 'text-gray-200 hover:bg-gray-700' 
                        : 'text-gray-700 hover:bg-gray-50'
                    } flex items-center`}
                  >
                    <User size={16} className="mr-3" />
                    Profile Settings
                  </button>
                  
                  <button 
                    onClick={() => handleNavigation('/settings')}
                    className={`w-full text-left px-4 py-2 text-sm ${
                      theme === 'dark' 
                        ? 'text-gray-200 hover:bg-gray-700' 
                        : 'text-gray-700 hover:bg-gray-50'
                    } flex items-center`}
                  >
                    <Settings size={16} className="mr-3" />
                    Preferences
                  </button>
                  
                  <div className={`border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} my-1`}></div>
                  
                  <button 
                    onClick={handleLogout}
                    className={`w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center`}
                  >
                    <LogOut size={16} className="mr-3" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => handleNavigation('/login')}
                  className={`px-5 py-2 text-sm font-bold rounded-xl border border-transparent transition-all duration-300 ${
                    theme === 'dark'
                      ? 'text-purple-300 hover:text-white hover:bg-purple-500/20 hover:border-purple-400/30'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 hover:border-gray-300'
                  }`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => handleNavigation('/register')}
                  className={`text-white px-5 py-2 text-sm font-bold rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    theme === 'dark'
                      ? 'bg-gradient-to-r from-pink-500 to-cyan-500 hover:shadow-xl hover:shadow-pink-500/30 border border-pink-400/30'
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl hover:shadow-blue-500/30 border border-blue-400/30'
                  }`}
                >
                  Get Started
                </button>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`md:hidden p-2 rounded-xl transition-all duration-300 ${
                theme === 'dark' 
                  ? 'text-purple-400 hover:text-white hover:bg-purple-500/20' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className={`md:hidden border-t backdrop-blur-xl ${
            theme === 'dark' ? 'border-purple-400/30 bg-gray-900/90' : 'border-gray-200 bg-white/95'
          }`}>
            <div className="px-2 pt-2 pb-3 space-y-1">
              <button
                onClick={() => handleNavigation('/')}
                className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${
                  isActive('/') || (!currentUser && location.pathname === '/')
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                    : theme === 'dark'
                    ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Home className="w-4 h-4 inline-block mr-2" />
                {currentUser ? 'Dashboard' : 'Home'}
              </button>

              {currentUser && (
                <>
                  {currentUser.role === 'teacher' && (
                    <button
                      onClick={() => handleNavigation('/teacher-dashboard')}
                      className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${
                        isActive('/teacher-dashboard')
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                          : theme === 'dark'
                          ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                          : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <Monitor className="w-4 h-4 inline-block mr-2" />
                      Teaching Dashboard
                    </button>
                  )}

                  <button
                    onClick={() => handleNavigation('/classrooms')}
                    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${
                      location.pathname.includes('/classroom')
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                        : theme === 'dark'
                        ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Users className="w-4 h-4 inline-block mr-2" />
                    Classrooms
                  </button>

                  <button
                    onClick={() => handleNavigation('/assignments')}
                    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${
                      location.pathname.includes('/assignment')
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                        : theme === 'dark'
                        ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Book className="w-4 h-4 inline-block mr-2" />
                    Assignments
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;