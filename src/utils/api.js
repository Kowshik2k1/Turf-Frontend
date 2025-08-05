import axios from 'axios';
import { getAuthToken, removeAuthToken } from './auth';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5050/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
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
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      removeAuthToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API service functions
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const turfAPI = {
  getAll: (params) => api.get('/turfs', { params }),
  getById: (id) => api.get(`/turfs/${id}`),
  getFeatured: () => api.get('/turfs/featured/list'),
  getAvailability: (id, date) => api.get(`/turfs/${id}/availability`, { params: { date } }),
};

export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  cancel: (id, reason) => api.patch(`/bookings/${id}/cancel`, { cancellationReason: reason }),
  reschedule: (id, data) => api.patch(`/bookings/${id}/reschedule`, data),
};

export const paymentAPI = {
  createPaymentIntent: (data) => api.post('/payments/create-payment-intent', data),
  confirmPayment: (data) => api.post('/payments/confirm-payment', data),
  getPaymentStatus: (bookingId) => api.get(`/payments/status/${bookingId}`),
};

export const reviewAPI = {
  create: (data) => api.post('/reviews', data),
  getByTurf: (turfId, params) => api.get(`/reviews/turf/${turfId}`, { params }),
  getMyReviews: (params) => api.get('/reviews/my-reviews', { params }),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
};

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getTurfs: (params) => api.get('/turfs', { params }),
  createTurf: (data) => api.post('/admin/turfs', data),
  updateTurf: (id, data) => api.put(`/admin/turfs/${id}`, data),
  deleteTurf: (id) => api.delete(`/admin/turfs/${id}`),
  getUsers: (params) => api.get('/admin/users', { params }),
  createManager: (data) => api.post('/admin/managers', data),
  assignManager: (turfId, managerId) => api.post(`/admin/turfs/${turfId}/assign-manager`, { managerId }),
  getBookings: (params) => api.get('/admin/bookings', { params }),
};

export const managerAPI = {
  getDashboardStats: () => api.get('/manager/dashboard/stats'),
  getTurfs: () => api.get('/manager/turfs'),
  getBookings: (params) => api.get('/manager/bookings', { params }),
  confirmBooking: (id) => api.patch(`/manager/bookings/${id}/confirm`),
  cancelBooking: (id, reason) => api.patch(`/manager/bookings/${id}/cancel`, { cancellationReason: reason }),
  getTodaySchedule: () => api.get('/manager/schedule/today'),
};