import axios, { AxiosInstance, AxiosError } from 'axios';
import { useAuthStore } from '../store/authStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Session ID for anonymous tracking
    const sessionId = sessionStorage.getItem('session_id') || crypto.randomUUID();
    sessionStorage.setItem('session_id', sessionId);
    config.headers['X-Session-Id'] = sessionId;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

// Weather API calls
export const weatherApi = {
  search: (q: string) => api.get('/weather/search', { params: { q } }),
  reverseGeocode: (lat: number, lon: number) =>
    api.get('/weather/reverse-geocode', { params: { lat, lon } }),
  getCurrent: (lat: number, lon: number, units = 'metric') =>
    api.get('/weather/current', { params: { lat, lon, units } }),
  getForecast: (lat: number, lon: number, units = 'metric') =>
    api.get('/weather/forecast', { params: { lat, lon, units } }),
  getAirQuality: (lat: number, lon: number) =>
    api.get('/weather/air-quality', { params: { lat, lon } }),
  getComplete: (lat: number, lon: number, units = 'metric', city?: string, country?: string, state?: string) =>
    api.get('/weather/complete', { params: { lat, lon, units, city, country, state } }),
};

// Auth API calls
export const authApi = {
  register: (email: string, password: string, name: string) =>
    api.post('/auth/register', { email, password, name }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  googleAuth: (idToken: string) =>
    api.post('/auth/google', { idToken }),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: { name?: string; avatar_url?: string }) =>
    api.patch('/auth/profile', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
};

// Locations API calls
export const locationsApi = {
  getAll: () => api.get('/locations'),
  save: (data: { city_name: string; country: string; state?: string; lat: number; lon: number; display_name: string }) =>
    api.post('/locations', data),
  delete: (id: string) => api.delete(`/locations/${id}`),
  setDefault: (id: string) => api.patch(`/locations/${id}/default`),
  reorder: (locationIds: string[]) => api.post('/locations/reorder', { locationIds }),
  getHistory: (limit?: number) => api.get('/locations/history', { params: { limit } }),
  clearHistory: () => api.delete('/locations/history'),
};

// Preferences API calls
export const preferencesApi = {
  get: () => api.get('/preferences'),
  update: (data: Record<string, unknown>) => api.patch('/preferences', data),
};
