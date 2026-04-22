import { Injectable, Logger } from '@nestjs/common';
import { EmbeddingsService } from '../embeddings/embeddings.service';
import { LocalVectorStore } from '../vector-store/local-vector-store.service';
import { ProviderFactory } from '../embeddings/providers/provider.factory';
import { ChatMessage } from '../../common/interfaces/ai-provider.interface';

@Injectable()
export class ChatService {
  private logger = new Logger(ChatService.name);

  constructor(
    private readonly embeddings: EmbeddingsService,
    private readonly vectorStore: LocalVectorStore,
    private readonly providerFactory: ProviderFactory,
  ) {}

  async answer(question: string, tenantId: string) {
    try {
      const start = Date.now();
      const qEmbedding = await this.embeddings.embedText(question);
      const embedTime = Date.now() - start;
      this.logger.log(`Embedding time: ${embedTime}ms`);

      const topK = parseInt(process.env.TOP_K || '5', 10);
      const results = await this.vectorStore.similaritySearch(qEmbedding, tenantId, topK);
      this.logger.log(`Found ${results?.length || 0} similar documents`);

      // Ensure results is an array
      const searchResults = results || [];

      // Build prompt content
      const contextParts = searchResults.map((r, idx) => `SOURCE_${idx + 1}: (${r.documentName || r.documentId})\n${r.text}\n`);

      const provider = this.providerFactory.getProvider();
      let answer: string;

      if (!provider.isConfigured()) {
        // Generate a mock response based on context
        if (searchResults.length === 0) {
          answer = "I don't have any documents in the knowledge base to answer your question. Please upload some documents first.";
        } else {
          answer = `Based on the provided documents, I can see references to: ${searchResults.map((r, i) => `SOURCE_${i + 1}`).join(', ')}. However, no AI provider is configured. Please set OPENAI_API_KEY in your .env file.`;
        }
      } else {
        const messages: ChatMessage[] = [
          {
            role: 'system',
            content: 'You are a helpful assistant. Use the provided context from documents to answer the question. Cite sources in the form SOURCE_n.',
          },
          {
            role: 'user',
            content: `Context:\n${contextParts.join('\n')}\nQuestion: ${question}`,
          },
        ];

        answer = await provider.chat(messages, { temperature: 0.7, maxTokens: 1000 });
      }

      const citations = searchResults.map((r) => ({
        documentName: r.documentName,
        snippet: r.text.slice(0, 200),
      }));

      this.logger.log(`Answer generated successfully using ${provider.getProviderName()}`);
      return { answer, citations };
    } catch (error) {
      this.logger.error(`Error in chat service: ${error}`, error);
      throw error;
    }
  }
}
