import axios from 'axios';
import toast from 'react-hot-toast';

export const TOKEN_STORAGE_KEY = 'kb_auth_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isSilent = Boolean(error.config?.silent);
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    if (status === 401 && !isSilent) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }

    if (!isSilent) {
      toast.error(message);
    }
    return Promise.reject(error);
  }
);

export default api;
