/**
 * FinanceDesk — Axios API Client
 * Single instance with auth interceptors, error handling, token management.
 */

import axios from 'axios';
import type { AxiosError } from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Get token from whichever storage has it
function getToken(): string | null {
  return localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
}

// Clear all auth data
function clearAllAuth() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
  localStorage.removeItem('remember_session');
  sessionStorage.removeItem('access_token');
  sessionStorage.removeItem('user');
}

// ─── Request Interceptor: Attach JWT token ───
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ─── Response Interceptor: Handle errors globally ───
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; statusCode?: number }>) => {
    const status = error.response?.status;

    // 401 — only redirect if NOT on login page (avoid redirect loop during login attempt)
    if (status === 401 && window.location.pathname !== '/login') {
      clearAllAuth();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  },
);

export default apiClient;
