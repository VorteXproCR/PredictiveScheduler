import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'An error occurred';
    console.error('[API] Response error:', message);
    return Promise.reject(error);
  }
);

// Posts API
export const postsAPI = {
  getAll: (params = {}) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),
  getScheduled: () => api.get('/posts/scheduled'),
  create: (data) => api.post('/posts', data),
  update: (id, data) => api.put(`/posts/${id}`, data),
  schedule: (id, scheduledDate) => api.patch(`/posts/${id}/schedule`, { scheduledDate }),
  publish: (id) => api.post(`/posts/${id}/publish`),
  delete: (id) => api.delete(`/posts/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getEngagement: (params = {}) => api.get('/analytics/engagement', { params }),
  getPatterns: (params = {}) => api.get('/analytics/patterns', { params }),
  exportPosts: (format = 'csv') => api.get('/analytics/export', { params: { format } }),
  publishToMock: (id) => api.post(`/analytics/publish/${id}`),
};

// AI API
export const aiAPI = {
  analyzePatterns: (params = {}) => api.post('/ai/analyze-patterns', params),
  recommendTime: (params = {}) => api.post('/ai/recommend-time', params),
  generateHeadline: (params = {}) => api.post('/ai/generate-headline', params),
  generateHeadlinesBatch: (posts) => api.post('/ai/generate-headlines-batch', { posts }),
  optimizeContent: (params = {}) => api.post('/ai/optimize-content', params),
  predictEngagement: (params = {}) => api.post('/ai/predict-engagement', params),
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;

