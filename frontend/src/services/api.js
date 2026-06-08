import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fab_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fab_token');
      localStorage.removeItem('fab_user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  profile: () => api.get('/auth/profile'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  getUsers: () => api.get('/auth/users'),
  createUser: (data) => api.post('/auth/users', data),
  updateUser: (id, data) => api.put(`/auth/users/${id}`, data),
  getDepartments: () => api.get('/auth/departments'),
  getAuditLogs: () => api.get('/auth/audit-logs'),
};

export const appAPI = {
  getConfig: () => api.get('/config'),
  updateConfig: (data) => api.put('/config', data),
  getApplications: (params) => api.get('/applications', { params }),
  getApplication: (id) => api.get(`/applications/${id}`),
  submitApplication: (formData) => api.post('/applications', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  reviewApplication: (id, data) => api.post(`/applications/${id}/review`, data),
  processPayment: (id) => api.post(`/applications/${id}/process-payment`),
  getInstallments: (id) => api.get(`/applications/${id}/installments`),
  myInstallments: () => api.get('/installments/my'),
  getNotifications: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export const analyticsAPI = {
  getAnalytics: () => api.get('/analytics'),
  getInsights: () => api.get('/insights'),
  getDepartmentReport: () => api.get('/department-report'),
  aiChat: (query) => api.post('/ai/chat', { query }),
  validateDocument: (data) => api.post('/ai/validate-document', data),
  aiHistory: () => api.get('/ai/history'),
};

export default api;
