import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Zones APIs
export const zonesAPI = {
  getAll: () => api.get('/zones'),
  getById: (zoneId) => api.get(`/zones/${zoneId}`),
  create: (data) => api.post('/zones', data),
  update: (zoneId, data) => api.put(`/zones/${zoneId}`, data),
  delete: (zoneId) => api.delete(`/zones/${zoneId}`),
  addFloor: (zoneId, data) => api.post(`/zones/${zoneId}/floors`, data),
  getAllAdmin: () => api.get('/zones/admin/all'),
};

// Slots APIs
export const slotsAPI = {
  getAll: () => api.get('/slots'),
  initialize: (data) => api.post('/slots/initialize', data),
};

// Bookings APIs
export const bookingsAPI = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/my-bookings'),
  cancel: (bookingId) => api.delete(`/bookings/${bookingId}`),
  getAllAdmin: () => api.get('/bookings/admin/all'),
};

export default api;
