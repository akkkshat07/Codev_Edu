import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './styles/darkMode.css';
import './styles/challengeDarkMode.css';
import './styles/monacoEditorDark.css';
import './styles/forceMonacoPopups.css'; // This is loaded last to override all other styles
import { configureToast } from './utils/toast'; // Import toast configurator

// Contexts
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { ThemeProvider, ThemeContext } from './contexts/ThemeContext';

// Components
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/common/Layout';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ClassroomPage from './pages/ClassroomPage';
import AssignmentPage from './pages/AssignmentPage';
import CreateAssignmentPage from './pages/CreateAssignmentPage';
import EditAssignmentPage from './pages/EditAssignmentPage';
import StudentWorkspacePage from './pages/StudentWorkspacePage';
import StudentProgress from './pages/StudentProgress';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import ClassroomMonitor from './pages/teacher/ClassroomMonitor';
import AllAssignmentsPage from './pages/AllAssignmentsPage';
import TeacherObservationPage from './pages/TeacherObservationPage';
import SessionLauncherPage from './pages/SessionLauncherPage';
import TestCodeExecution from './pages/TestCodeExecution';

function App() {
  // Configure toast notifications when the app first loads
  useEffect(() => {
    try {
      // Only try to remove existing toasts
      configureToast();
    } catch (error) {
      console.error('Error configuring toast:', error);
    }
  }, []);

  return (
    <div className="App">
      <Router>
        <AuthProvider>
          <SocketProvider>
            <ThemeProvider>
              <Toaster 
                position="top-right"
                toastOptions={{
                  // Default styles for dark mode
                  duration: 3000,
                  style: document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark'
                    ? { 
                        background: '#1f2937', 
                        color: '#ffffff', 
                        border: '1px solid #374151',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                      } 
                    : {}
                }}
              />
              <AppWrapper>
                <Routes>
                {/* Public routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/test-execution" element={<TestCodeExecution />} />
              
              {/* Protected routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <DashboardPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/classroom/:id" element={
                <ProtectedRoute>
                  <Layout>
                    <ClassroomPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/assignment/:id" element={
                <ProtectedRoute>
                  <Layout>
                    <AssignmentPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/classroom/:classroomId/assignments/new" element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <CreateAssignmentPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/assignment/:id/edit" element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <EditAssignmentPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/workspace/:sessionId" element={
                <ProtectedRoute>
                  <StudentWorkspacePage />
                </ProtectedRoute>
              } />
              
              <Route path="/teacher-dashboard" element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <TeacherDashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/observe/:sessionId" element={
                <ProtectedRoute requiredRole="teacher">
                  <TeacherObservationPage />
                </ProtectedRoute>
              } />
              
              <Route path="/classroom/:classroomId/monitor" element={
                <ProtectedRoute requiredRole="teacher">
                  <ClassroomMonitor />
                </ProtectedRoute>
              } />
              
              <Route path="/session/:id/observe" element={
                <ProtectedRoute requiredRole="teacher">
                  <TeacherObservationPage />
                </ProtectedRoute>
              } />
              
              <Route path="/session/:id" element={
                <ProtectedRoute requiredRole="student">
                  <SessionLauncherPage />
                </ProtectedRoute>
              } />
              
              <Route path="/classroom/:classroomId/my-progress" element={
                <ProtectedRoute requiredRole="student">
                  <Layout>
                    <StudentProgress />
                  </Layout>
                </ProtectedRoute>
              } />

              {/* Additional convenience routes */}
              <Route path="/classrooms" element={
                <ProtectedRoute>
                  <Layout>
                    <DashboardPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/assignments" element={
                <ProtectedRoute>
                  <Layout>
                    <AllAssignmentsPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              {/* Catch all route - redirect based on auth status */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            
            {/* Toast notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  boxShadow: 'var(--shadow-md)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                },
                success: {
                  iconTheme: {
                    primary: 'var(--bg-success)',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: 'var(--bg-danger)',
                    secondary: '#fff',
                  },
                },
              }}
            />
              </AppWrapper>
            </ThemeProvider>
          </SocketProvider>
        </AuthProvider>
      </Router>
    </div>
  );
}

// Wrapper component to ensure dark mode works on any page
const AppWrapper = ({ children }) => {
  const { theme } = React.useContext(ThemeContext);
  
  // Reconfigure toasts when theme changes
  useEffect(() => {
    try {
      // Only try to remove existing toasts on theme changes
      configureToast();
    } catch (error) {
      console.error('Error configuring toast on theme change:', error);
    }
    
    // Add MutationObserver to catch toast notifications
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        if (mutation.addedNodes.length) {
          // Look for added toast elements
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE && 
                (node.classList?.contains('go-toast') || 
                 node.querySelector?.('.go-toast'))) {
              
              // Apply dark mode styling to toasts
              const toasts = document.querySelectorAll('.go-toast, [id^="toast"], [class*="toast-"]');
                
              toasts.forEach(toastEl => {
                if (theme === 'dark') {
                  toastEl.style.backgroundColor = '#1f2937';
                  toastEl.style.color = '#ffffff';
                  toastEl.style.border = '1px solid #374151';
                  toastEl.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.3)';
                  
                  // Ensure all text inside toast is visible
                  Array.from(toastEl.querySelectorAll('*')).forEach(el => {
                    if (el.tagName !== 'svg') {
                      el.style.color = '#ffffff';
                    }
                  });
                }
              });
            }
          });
        }
      });
    });
    
    // Start observing the document for toast notifications
    observer.observe(document.body, { childList: true, subtree: true });
    
    // Clean up observer on unmount
    return () => observer.disconnect();
  }, [theme]);
  
  // AGGRESSIVE button text visibility fix for dark mode
  useEffect(() => {
    if (theme === 'dark') {
      const fixButtonTextVisibility = () => {
        // Fix ALL blue buttons (multiple selectors)
        document.querySelectorAll(`
          a.bg-blue-600, button.bg-blue-600, 
          a.bg-blue-700, button.bg-blue-700,
          a[class*="bg-blue"], button[class*="bg-blue"],
          a[href*="monitor"], a[href*="assignments/new"]
        `).forEach(el => {
          el.style.setProperty('color', 'white', 'important');
          // Also fix child elements
          el.querySelectorAll('*').forEach(child => {
            if (child.tagName !== 'svg') {
              child.style.setProperty('color', 'white', 'important');
            }
          });
        });
        
        // Fix ALL green buttons
        document.querySelectorAll(`
          a.bg-green-600, button.bg-green-600,
          a.bg-green-700, button.bg-green-700,
          a[class*="bg-green"], button[class*="bg-green"]
        `).forEach(el => {
          el.style.setProperty('color', 'white', 'important');
          // Also fix child elements
          el.querySelectorAll('*').forEach(child => {
            if (child.tagName !== 'svg') {
              child.style.setProperty('color', 'white', 'important');
            }
          });
        });
        
        // Fix ALL yellow buttons
        document.querySelectorAll(`
          a[class*="bg-yellow"], button[class*="bg-yellow"]
        `).forEach(el => {
          el.style.setProperty('color', 'black', 'important');
          // Also fix child elements
          el.querySelectorAll('*').forEach(child => {
            if (child.tagName !== 'svg') {
              child.style.setProperty('color', 'black', 'important');
            }
          });
        });
      };
      
      // Run immediately
      fixButtonTextVisibility();
      
      // Run after delays to catch dynamically rendered buttons
      setTimeout(fixButtonTextVisibility, 100);
      setTimeout(fixButtonTextVisibility, 500);
      setTimeout(fixButtonTextVisibility, 1000);
      
      // Set up a MutationObserver to fix buttons as they're added
      const buttonObserver = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
          if (mutation.addedNodes.length) {
            mutation.addedNodes.forEach(node => {
              if (node.nodeType === Node.ELEMENT_NODE) {
                // Check if the added node or its children contain buttons
                const buttons = node.querySelectorAll ? 
                  node.querySelectorAll('a[class*="bg-"], button[class*="bg-"]') : [];

                // Safely derive a string className (covers SVGAnimatedString cases)
                const classNameStr = typeof node.className === 'string' 
                  ? node.className 
                  : (node.className && typeof node.className.baseVal === 'string' ? node.className.baseVal : '');

                if (
                  buttons.length > 0 || 
                  (node.classList && (
                    node.classList.contains('bg-blue-600') || 
                    node.classList.contains('bg-green-600')
                  )) ||
                  classNameStr.includes('bg-')
                ) {
                  setTimeout(fixButtonTextVisibility, 50);
                }
              }
            });
          }
        });
      });
      
      buttonObserver.observe(document.body, { 
        childList: true, 
        subtree: true,
        attributes: true,
        attributeFilter: ['class']
      });
      
      return () => buttonObserver.disconnect();
    }
  }, [theme]);

  return (
    <div className={`${theme === 'dark' ? 'dark' : 'light'} ${theme === 'dark' ? 'bg-gray-900 text-white' : ''}`}>
      {children}
    </div>
  );
}

export default App;
