import axios from 'axios';

const API_BASE_URL = 'http://localhost:8086/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export const coursesAPI = {
  getAll: () => api.get('/courses'),
  getById: (id) => api.get(`/courses/${id}`),
  create: (courseData) => api.post('/courses', courseData),
  update: (id, courseData) => api.put(`/courses/${id}`, courseData),
  delete: (id) => api.delete(`/courses/${id}`),
};

export const usersAPI = {
  getAll: () => api.get('/admin/users'),
  getById: (id) => api.get(`/users/${id}`),
  getByUsername: (username) => api.get(`/users/username/${username}`),
  update: (id, userData) => api.put(`/users/${id}`, userData),
};

// FIXED ENROLLMENTS API
export const enrollmentsAPI = {
  getByStudent: (studentId) => api.get(`/enrollments/student/${studentId}`),
  getByStudentAndCourse: (studentId, courseId) => api.get(`/enrollments/student/${studentId}/course/${courseId}`),
  create: (enrollmentData) => api.post('/enrollments', enrollmentData),
  updateProgress: (id, progress) => api.put(`/enrollments/${id}`, { progress }),
  getAll: () => api.get('/enrollments'),
  delete: (id) => api.delete(`/enrollments/${id}`)
};

export const modulesAPI = {
  getByCourse: (courseId) => api.get(`/modules/course/${courseId}`),
  getById: (id) => api.get(`/modules/${id}`),
  create: (moduleData) => api.post('/modules', moduleData),
  update: (id, moduleData) => api.put(`/modules/${id}`, moduleData),
  delete: (id) => api.delete(`/modules/${id}`),
};

export const quizzesAPI = {
  getById: (id) => api.get(`/quizzes/${id}`),
  getByModule: (moduleId) => api.get(`/quizzes/module/${moduleId}`),
  create: (quizData) => api.post('/quizzes', quizData),
  update: (id, quizData) => api.put(`/quizzes/${id}`, quizData),
  delete: (id) => api.delete(`/quizzes/${id}`),
};

export const quizAttemptsAPI = {
  create: (quizAttemptData) => api.post('/quiz-attempts', quizAttemptData),
  getByStudent: (studentId) => api.get(`/quiz-attempts/student/${studentId}`),
  getByQuiz: (quizId) => api.get(`/quiz-attempts/quiz/${quizId}`),
};

export const filesAPI = {
  upload: (formData) => api.post('/files/upload', formData, {
    headers: { 
      'Content-Type': 'multipart/form-data'
    }
  }),
  createAnnouncement: (announcementData) => api.post('/files/announcement', announcementData),
  getFiles: () => api.get('/files/all'),
  getAnnouncements: () => api.get('/files/announcements'),
  getUserFiles: (userId) => api.get(`/files/user/${userId}`),
  downloadFile: (fileId) => api.get(`/files/download/${fileId}`, { 
    responseType: 'blob' 
  })
};

// For announcements
export const announcementsAPI = {
  getUserAnnouncements: (userId) => api.get(`/files/announcements/user/${userId}`),
  create: (announcementData) => api.post('/files/announcement', announcementData),
  getAll: () => api.get('/files/announcements')
};

export default api;