import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 10000,
});

// ── Request Interceptor: Inject JWT Token ────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lf_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Log request in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
  }
  
  return config;
});

// ── Response Interceptor: Handle Errors & Auto-Logout ──────────────────────────
api.interceptors.response.use(
  (res) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API] ✅ ${res.status} - ${res.config.url}`, res.data);
    }
    return res;
  },
  (err) => {
    const status = err.response?.status;
    const message = err.response?.data?.message || err.message;

    // Handle 401 Unauthorized - Clear session & redirect
    if (status === 401) {
      console.warn('[API] ⚠️ 401 Unauthorized - Clearing session');
      localStorage.removeItem('lf_token');
      localStorage.removeItem('lf_user');
      
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    // Log errors in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`[API] ❌ ${status || 'ERROR'} - ${err.config?.url}`, {
        message,
        code: err.response?.data?.code,
        details: err.response?.data
      });
    }

    return Promise.reject(err);
  }
);

// ── Auth API Endpoints ────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
};

// ── Items API Endpoints ───────────────────────────────────────────────────────
export const itemsAPI = {
  getLost: (params) => api.get('/items/lost', { params }),
  getFound: (params) => api.get('/items/found', { params }),
  getMatches: () => api.get('/items/matches'),
  getStats: () => api.get('/items/stats'),
  getById: (id) => api.get(`/items/${id}`),

  reportLost: (formData) =>
    api.post('/items/lost', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  reportFound: (formData) =>
    api.post('/items/found', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  resolve: (id) => api.patch(`/items/${id}/resolve`),

  update: (id, data) => api.put(`/items/${id}`, data),
  remove: (id) => api.delete(`/items/${id}`),
};

export const messagesAPI = {
  send: (data) => api.post('/messages', data),
  inbox: () => api.get('/messages'),
  conversation: (itemId, otherUserId) =>
    api.get(`/messages/${itemId}/${otherUserId}`),
};
export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  items: () => api.get('/admin/items'),
  deleteItem: (id) => api.delete(`/admin/items/${id}`),
  users: () => api.get('/admin/users'),
  setBlocked: (id, blocked) => api.patch(`/admin/users/${id}/block`, { blocked }),
};

export const notificationsAPI = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};
export const claimsAPI = {
  create: (itemId, details) => api.post('/claims', { itemId, details }),
  mine: () => api.get('/claims/mine'),
  received: () => api.get('/claims/received'),
  review: (id, decision, note) => api.patch(`/claims/${id}`, { decision, note }),
};

export default api;