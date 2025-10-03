import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Header from './Header';
import { useTheme } from '../../contexts/ThemeContext';

const Layout = ({ children }) => {
  const { currentUser } = useAuth();
  const { theme } = useTheme();

  return (
    <div className="min-h-screen bg-black text-white relative">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-pink-900/10 to-indigo-900/20"></div>
      <Header />

      {/* Add top padding to account for fixed header */}
      <main className="relative pt-16 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 py-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
