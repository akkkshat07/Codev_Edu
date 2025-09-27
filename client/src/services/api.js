import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await api.post('/api/auth/refresh', {
            refreshToken,
          });
          
          const { token } = response.data.data;
          localStorage.setItem('token', token);
          
          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (credentials) => api.post('/api/auth/login', credentials),
  logout: () => api.post('/api/auth/logout'),
  getProfile: () => api.get('/api/auth/me'),
  updateProfile: (data) => api.put('/api/auth/profile', data),
  changePassword: (data) => api.put('/api/auth/change-password', data),
  refreshToken: (refreshToken) => api.post('/api/auth/refresh', { refreshToken }),
};

// Classroom API
export const classroomAPI = {
  // Teacher endpoints
  create: (data) => api.post('/api/classrooms', data),
  getTeacherClassrooms: () => api.get('/api/classrooms'),
  getActivity: (id) => api.get(`/api/classrooms/${id}/activity`),
  getSubmissions: (id) => api.get(`/api/classrooms/${id}/submissions`),
  update: (id, data) => api.put(`/api/classrooms/${id}`, data),
  removeStudent: (classroomId, studentId) => api.delete(`/api/classrooms/${classroomId}/students/${studentId}`),
  
  // Student endpoints
  getStudentClassrooms: () => api.get('/api/classrooms/student'),
  join: (code) => api.post('/api/classrooms/join', { code }),
  leave: (id) => api.post(`/api/classrooms/${id}/leave`),
  
  // Shared endpoints
  get: (id) => api.get(`/api/classrooms/${id}`),
};

// Assignment API
export const assignmentAPI = {
  create: (data) => api.post('/api/assignments', data),
  getClassroomAssignments: (classroomId) => api.get(`/api/assignments/classroom/${classroomId}`),
  get: (id) => api.get(`/api/assignments/${id}`),
  update: (id, data) => api.put(`/api/assignments/${id}`, data),
  delete: (id) => api.delete(`/api/assignments/${id}`),
  togglePublish: (id) => api.patch(`/api/assignments/${id}/publish`),
  getSubmissions: (id) => api.get(`/api/assignments/${id}/submissions`),
  
  // Submission endpoints
  submit: (id, data) => api.post(`/api/assignments/${id}/submit`, data),
  getMySubmission: (id) => api.get(`/api/assignments/${id}/my-submission`),
  
  // Session endpoints
  createSession: (id) => api.post(`/api/assignments/${id}/session`),
};

// AI API
export const aiAPI = {
  // AI assistance endpoints
  findBug: (data) => api.post('/api/ai/find-bug', data),
  explainCode: (data) => api.post('/api/ai/explain', data),
  suggestImprovement: (data) => api.post('/api/ai/improve', data),
  askQuestion: (data) => api.post('/api/ai/ask', data),
  getHint: (data) => api.post('/api/ai/hint', data),
  
  // Status check
  getStatus: () => api.get('/api/ai/status'),
  validateApiKey: () => api.get('/api/ai/validate-key'),
};

// Session API (for student workspace)
export const sessionAPI = {
  get: (id) => api.get(`/api/sessions/${id}`),
  update: (id, data) => api.put(`/api/sessions/${id}`, data),
  submit: (id, data) => api.post(`/api/sessions/${id}/submit`, data),
  runTests: (id, code) => api.post(`/api/sessions/${id}/test`, { code }),
  executeCode: (id, data) => api.post(`/api/sessions/${id}/execute`, data),
};

// Messaging API
export const messageAPI = {
  getMessages: (teacherId, studentId) => api.get(`/api/messages/${teacherId}/${studentId}`),
  sendMessage: (data) => api.post('/api/messages', data),
  getUnreadCount: () => api.get('/api/messages/unread'),
  markAsRead: (id) => api.put(`/api/messages/${id}/read`),
};

// User API
export const userAPI = {
  getStudentsByTeacher: (teacherId) => api.get(`/api/users/teacher/${teacherId}/students`),
  getClassroomStudents: (classroomId) => api.get(`/api/users/classroom/${classroomId}/students`),
};

// Submission review API
export const reviewAPI = {
  getReview: (sessionId) => api.get(`/api/reviews/${sessionId}`),
  createOrUpdateReview: (sessionId, reviewData) => api.post(`/api/reviews/${sessionId}`, reviewData),
  generateAISuggestions: (sessionId) => api.post(`/api/reviews/${sessionId}/ai-suggestions`),
};

// Analytics API
export const analyticsAPI = {
  // Classroom analytics
  getClassroomAnalytics: (classroomId) => api.get(`/api/analytics/classroom/${classroomId}`),
  
  // Student analytics
  getStudentAnalytics: (classroomId, studentId) => api.get(`/api/analytics/classroom/${classroomId}/student/${studentId}`),
  
  // Submission analytics
  getSubmissionAnalytics: (classroomId) => api.get(`/api/analytics/classroom/${classroomId}/submissions`),
  
  // Performance analytics
  getPerformanceAnalytics: (classroomId) => api.get(`/api/analytics/classroom/${classroomId}/performance`),
  
  // Student's own progress - for student use
  getMyProgress: (classroomId) => api.get(`/api/analytics/my-progress/${classroomId}`),
  
  // AI recommendations
  getTeachingRecommendations: (classroomId) => api.get(`/api/analytics/classroom/${classroomId}/recommendations`),
  getStudentRecommendations: (classroomId, studentId) => api.get(`/api/analytics/classroom/${classroomId}/student/${studentId}/recommendations`),
};

// Helper functions that combine multiple API calls
export const getStudentsByTeacher = (teacherId) => userAPI.getStudentsByTeacher(teacherId);
export const getClassrooms = (teacherId) => classroomAPI.getTeacherClassrooms();
export const getMessages = (teacherId, studentId) => messageAPI.getMessages(teacherId, studentId);
export const sendMessage = (data) => messageAPI.sendMessage(data);
export const validateAiApiKey = () => aiAPI.validateApiKey();

export default api;
