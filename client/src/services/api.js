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
          const response = await api.post('/auth/refresh', {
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
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
};

// Classroom API
export const classroomAPI = {
  // Teacher endpoints
  create: (data) => api.post('/classrooms', data),
  getTeacherClassrooms: () => api.get('/classrooms'),
  getActivity: (id) => api.get(`/classrooms/${id}/activity`),
  update: (id, data) => api.put(`/classrooms/${id}`, data),
  removeStudent: (classroomId, studentId) => api.delete(`/classrooms/${classroomId}/students/${studentId}`),
  
  // Student endpoints
  getStudentClassrooms: () => api.get('/classrooms/student'),
  join: (code) => api.post('/classrooms/join', { code }),
  leave: (id) => api.post(`/classrooms/${id}/leave`),
  
  // Shared endpoints
  get: (id) => api.get(`/classrooms/${id}`),
};

// Assignment API
export const assignmentAPI = {
  create: (data) => api.post('/assignments', data),
  getClassroomAssignments: (classroomId) => api.get(`/assignments/classroom/${classroomId}`),
  get: (id) => api.get(`/assignments/${id}`),
  update: (id, data) => api.put(`/assignments/${id}`, data),
  delete: (id) => api.delete(`/assignments/${id}`),
  togglePublish: (id) => api.patch(`/assignments/${id}/publish`),
  getSubmissions: (id) => api.get(`/assignments/${id}/submissions`),
  
  // Submission endpoints
  submit: (id, data) => api.post(`/assignments/${id}/submit`, data),
  getMySubmission: (id) => api.get(`/assignments/${id}/my-submission`),
  
  // Session endpoints
  createSession: (id) => api.post(`/assignments/${id}/session`),
};

// AI API
export const aiAPI = {
  // AI assistance endpoints
  findBug: (data) => api.post('/ai/find-bug', data),
  explainCode: (data) => api.post('/ai/explain', data),
  suggestImprovement: (data) => api.post('/ai/improve', data),
  askQuestion: (data) => api.post('/ai/ask', data),
  getHint: (data) => api.post('/ai/hint', data),
  
  // Status check
  getStatus: () => api.get('/ai/status'),
};

// Session API (for student workspace)
export const sessionAPI = {
  get: (id) => api.get(`/sessions/${id}`),
  update: (id, data) => api.put(`/sessions/${id}`, data),
  submit: (id, data) => api.post(`/sessions/${id}/submit`, data),
  runTests: (id, code) => api.post(`/sessions/${id}/test`, { code }),
  executeCode: (id, data) => api.post(`/sessions/${id}/execute`, data),
};

export default api;
