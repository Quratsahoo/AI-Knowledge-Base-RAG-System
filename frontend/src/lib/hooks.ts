import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from './api-client';

export function useUploadDocuments() {
  return useMutation({
    mutationFn: (files: File[]) => api.uploadDocuments(files),
    onError: (err: any) => {
      const message = err?.response?.data?.message || err?.message || 'Upload failed';
      console.error('Upload failed:', message, err);
    },
  });
}

export function useQueryAI() {
  return useMutation({
    mutationFn: (question: string) => api.queryAI(question),
  });
}

export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: async () => {
      const response = await api.getDocuments();
      return response.data;
    },
  });
}
