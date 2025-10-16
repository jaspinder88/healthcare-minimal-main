import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api', // This will be proxied to the Go API
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor to handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API methods
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

export const prescriptionsAPI = {
  create: (data) => api.post('/prescriptions', data),
  getAll: () => api.get('/prescriptions'),
};

export const analyticsAPI = {
  getTopDrugs: (params) => api.get('/analytics/top-drugs', { params }),
};

export const patientsAPI = {
  getAll: () => api.get('/patients'),
  create: (data) => api.post('/patients', data),
};

export const physiciansAPI = {
  getAll: () => api.get('/physicians'),
  create: (data) => api.post('/physicians', data),
};

export const drugsAPI = {
  getAll: () => api.get('/drugs'),
  create: (data) => api.post('/drugs', data),
};

export default api;