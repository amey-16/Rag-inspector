import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:7860';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 120000, // 2 min for UMAP + LLM calls
});

export const checkHealth = () => api.get('/health');

export const uploadPDF = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const queryRAG = (payload) => api.post('/query', payload);

export const compareStrategies = (payload) => api.post('/compare', payload);

export const getEmbeddings = (payload) => api.post('/embeddings', payload);

export const runChunkExperiment = (payload) =>
  api.post('/experiment/chunk_size', payload);

export const getSuggestions = (params) =>
  api.get('/suggestions', { params });

export default api;
