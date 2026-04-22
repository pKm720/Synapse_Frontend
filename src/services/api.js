import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('synapse_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle expired tokens automatically
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('synapse_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const pipelineAPI = {
  list:     ()         => API.get('/pipelines'),
  get:      (id)       => API.get(`/pipelines/${id}`),
  create:   (data)     => API.post('/pipelines', data),
  update:   (id, data) => API.put(`/pipelines/${id}`, data),
  delete:   (id)       => API.delete(`/pipelines/${id}`),
  run:      (id, body) => API.post(`/pipelines/${id}/run`, body),
};

export const runAPI = {
  list:   (pipelineId) => API.get(`/runs?pipelineId=${pipelineId}`),
  get:    (runId)      => API.get(`/runs/${runId}`),
};

export const authAPI = {
  register: (body) => API.post('/auth/register', body),
  login:    (body) => API.post('/auth/login', body),
};

export default API;
