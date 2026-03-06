import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export function setAuthHeader(credentials: string) {
  api.defaults.headers.common['Authorization'] = `Basic ${credentials}`;
}

export function clearAuthHeader() {
  delete api.defaults.headers.common['Authorization'];
}

export default api;
