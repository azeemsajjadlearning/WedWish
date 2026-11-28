import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL;
const isLocalhost = rawApiUrl && (rawApiUrl.includes('localhost') || rawApiUrl.includes('127.0.0.1'));

const API_BASE_URL =
  import.meta.env.PROD
    ? (rawApiUrl && !isLocalhost ? rawApiUrl : '/api/v1')
    : (rawApiUrl || 'http://localhost:5001/api/v1');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Send cookies automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization Bearer token from localStorage if present
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('wedwish_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercept responses to handle 401 token expiry cleanly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorMsg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred.';

    // If 401 unauthorized on protected route, clean up token
    if (error.response?.status === 401 && !window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/w/')) {
      localStorage.removeItem('wedwish_access_token');
    }

    return Promise.reject(new Error(errorMsg));
  }
);

export default apiClient;
