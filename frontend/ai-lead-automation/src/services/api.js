import axios from 'axios';
import { normalizeEmailList } from '../utils/normalizeApi';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.response?.statusText ||
      error.message ||
      'Request failed';
    return Promise.reject(new Error(message));
  }
);

export const getDashboard = () => apiClient.get('/dashboard');
export const getLeads = () => apiClient.get('/leads');
export const getEmails = async () => normalizeEmailList(await apiClient.get('/emails'));
export const getAnalytics = () => apiClient.get('/analytics');
export const startWorkflow = (payload = {}) => apiClient.post('/start-workflow', payload);

const api = {
  getDashboard,
  getLeads,
  getEmails,
  getAnalytics,
  startWorkflow,
};

export default api;
