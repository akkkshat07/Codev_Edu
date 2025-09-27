import React, { createContext, useState, useContext, useEffect } from 'react';

// Create Theme Context
export const ThemeContext = createContext();

// Theme Provider Component
export const ThemeProvider = ({ children }) => {
  // Check if theme is stored in localStorage
  const getInitialTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'light'; // Default to light mode if no theme is stored
  };

  const [theme, setTheme] = useState(getInitialTheme);

  // Update localStorage when theme changes
  useEffect(() => {
    localStorage.setItem('theme', theme);
    
    // Apply theme class to the document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      document.body.style.backgroundColor = '#1a1a1a';
      document.body.style.color = '#e6e6e6';
      
      // Set document background with a more balanced dark color
      document.documentElement.style.backgroundColor = '#1a1a1a';
      
      // Selectively adjust white background elements
      document.querySelectorAll('.bg-white').forEach(el => {
        if (!el.classList.contains('preserve-color')) {
          el.classList.remove('bg-white');
          el.classList.add('dark-mode-adjusted');
        }
      });
      
      // Fix button text visibility issues
      // Direct fix for blue buttons
      document.querySelectorAll('a.bg-blue-600, button.bg-blue-600, a[class*="bg-blue-600"], button[class*="bg-blue-600"]').forEach(el => {
        el.style.color = 'white';
      });
      
      // Direct fix for green buttons
      document.querySelectorAll('a.bg-green-600, button.bg-green-600, a[class*="bg-green-600"], button[class*="bg-green-600"]').forEach(el => {
        el.style.color = 'white';
      });
      
      // Direct fix for yellow buttons
      document.querySelectorAll('a[class*="bg-yellow-"], button[class*="bg-yellow-"]').forEach(el => {
        el.style.color = 'black';
      });
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
      document.documentElement.style.backgroundColor = '';
      
      // Restore white backgrounds when switching back to light mode
      document.querySelectorAll('.dark-mode-adjusted').forEach(el => {
        el.classList.add('bg-white');
        el.classList.remove('dark-mode-adjusted');
      });
    }
  }, [theme]);

  // Toggle theme function
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  // Check if user prefers dark mode
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Only set theme if it's not already set in localStorage
    if (!localStorage.getItem('theme')) {
      setTheme(mediaQuery.matches ? 'dark' : 'light');
    }
    
    // Listen for changes to the prefers-color-scheme media query
    const handleChange = (e) => {
      if (!localStorage.getItem('theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook for using theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};