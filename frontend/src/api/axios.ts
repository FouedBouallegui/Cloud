import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL;
const baseURL = configuredApiUrl
  ? configuredApiUrl.startsWith('http')
    ? configuredApiUrl
    : `https://${configuredApiUrl}/api/v1`
  : 'http://localhost:5000/api/v1';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('authUser');
    }
    return Promise.reject(error);
  }
);
