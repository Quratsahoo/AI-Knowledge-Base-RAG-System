import axios, { AxiosInstance } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add tenant ID to all requests
apiClient.interceptors.request.use((config) => {
  const tenantId = process.env.NEXT_PUBLIC_TENANT_ID || 'demo-tenant';
  config.headers['x-tenant-id'] = tenantId;
  return config;
});

export interface Provider {
  name: string;
  type: 'openai';
  configured: boolean;
}

// API service functions
export const api = {
  async uploadDocuments(files: File[]) {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return apiClient.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async queryAI(question: string) {
    return apiClient.post('/chat/query', { question });
  },

  async getDocuments() {
    return apiClient.get('/documents/list');
  },

  async getAvailableProviders() {
    return apiClient.get<Provider[]>('/chat/providers');
  },
};

