import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import ThemeToggle from '../common/ThemeToggle';
import { LogOut, User, Book, Settings, Home } from 'lucide-react';

const Header = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };
  
  return (
    <header className="header-container flex items-center justify-between px-4 py-3 shadow-md bg-blue-600 dark:bg-gray-800">
      <div className="flex items-center space-x-2">
        <h1 className="text-xl font-bold text-white">Codev_EDU</h1>
      </div>
      
      <div className="flex items-center space-x-4">
        {currentUser && (
          <nav className="hidden md:flex items-center space-x-4 mr-4">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center text-white hover:text-blue-200 dark:hover:text-gray-300 transition-colors"
            >
              <Home size={18} className="mr-1" />
              <span>Dashboard</span>
            </button>
            
            <button 
              onClick={() => navigate('/assignments')}
              className="flex items-center text-white hover:text-blue-200 dark:hover:text-gray-300 transition-colors"
            >
              <Book size={18} className="mr-1" />
              <span>Assignments</span>
            </button>
          </nav>
        )}
        
        <div className="flex items-center space-x-3">
          <ThemeToggle />
          
          {currentUser ? (
            <div className="relative group">
              <button className="flex items-center text-white">
                <span className="mr-2 hidden md:inline-block">{currentUser.name || currentUser.email}</span>
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                  <User size={16} />
                </div>
              </button>
              
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <button 
                  onClick={() => navigate('/profile')}
                  className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                >
                  <User size={16} className="mr-2" />
                  Profile
                </button>
                <button 
                  onClick={() => navigate('/settings')}
                  className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                >
                  <Settings size={16} className="mr-2" />
                  Settings
                </button>
                <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                >
                  <LogOut size={16} className="mr-2" />
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => navigate('/login')}
              className="bg-white text-blue-600 px-4 py-1 rounded font-medium hover:bg-blue-50 transition-colors"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;