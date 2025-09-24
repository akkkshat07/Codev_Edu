import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="font-semibold mr-6">CODEV-Edu</Link>
            {user && (
              <nav className="hidden sm:flex items-center space-x-4">
                <Link to="/" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                  Dashboard
                </Link>
                {user.role === 'teacher' && (
                  <Link to="/teacher-dashboard" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                    Teacher Dashboard
                  </Link>
                )}
              </nav>
            )}
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <span className="text-sm text-gray-600">{user.name} ({user.role})</span>
            )}
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded bg-gray-900 text-white text-sm hover:bg-gray-800"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;
