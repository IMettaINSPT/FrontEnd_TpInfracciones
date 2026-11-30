import axios from 'axios';
import { getToken, clearSession } from './auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    //cuando hay error de red o no tegno respuesta
    const sinConexion = !error.response || error.code === 'ERR_NETWORK';
    const noAutorizado = error.response?.status === 401;

    if (sinConexion || noAutorizado) {
      clearSession();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
