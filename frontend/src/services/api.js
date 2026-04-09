import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

export const connectorService = {
  getAll: () => api.get('/connectors').then(res => res.data),
};

export const outreachService = {
  getPreview: (connectorId) => api.get(`/preview/${connectorId}`).then(res => res.data),
  send: (connectorId) => api.post(`/send/${connectorId}`).then(res => res.data),
};

export const logService = {
  getLogs: () => api.get('/logs').then(res => res.data),
};
