import axios from 'axios';

// In development, use proxy to avoid CORS issues
// In production, nginx proxies /api to backend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth tokens
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - clear token
      // Не делаем редирект здесь, так как это обрабатывается в useAuth
      // Редирект через window.location.href вызывает полную перезагрузку страницы
      // и может создавать бесконечные циклы
      const token = localStorage.getItem('authToken');
      if (token) {
        localStorage.removeItem('authToken');
        // Событие storage срабатывает только в других окнах/вкладках
        // Для того же окна используем кастомное событие
        window.dispatchEvent(new CustomEvent('authTokenRemoved'));
      }
    }
    return Promise.reject(error);
  }
);

