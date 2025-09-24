import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Contexts
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';

// Components
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/common/Layout';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ClassroomPage from './pages/ClassroomPage';
import AssignmentPage from './pages/AssignmentPage';
import CreateAssignmentPage from './pages/CreateAssignmentPage';
import EditAssignmentPage from './pages/EditAssignmentPage';
import StudentWorkspacePage from './pages/StudentWorkspacePage';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherObservationPage from './pages/TeacherObservationPage';
import SessionLauncherPage from './pages/SessionLauncherPage';

function App() {
  return (
    <div className="App">
      <Router>
        <AuthProvider>
          <SocketProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected routes */}
              <Route path="/" element={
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
              
              <Route path="/session/:id" element={
                <ProtectedRoute requiredRole="student">
                  <SessionLauncherPage />
                </ProtectedRoute>
              } />
              
              {/* Catch all route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            
            {/* Toast notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#fff',
                  color: '#363636',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                },
                success: {
                  iconTheme: {
                    primary: '#22c55e',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </SocketProvider>
        </AuthProvider>
      </Router>
    </div>
  );
}

export default App;
