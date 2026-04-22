export interface SearchResult {
  id: string;
  documentId: string;
  tenantId: string;
  text: string;
  score: number;
  documentName?: string;
}

export interface VectorStoreService {
  addChunks(chunks: Array<{ id: string; documentId: string; tenantId: string; text: string; embedding: number[] }> ): Promise<void>;
  similaritySearch(embedding: number[], tenantId: string, topK: number): Promise<SearchResult[]>;
}
