import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { AIProvider, ChatMessage, ChatOptions } from '../../../common/interfaces/ai-provider.interface';

@Injectable()
export class OpenAIProvider implements AIProvider {
  private client: OpenAI | null;
  private embeddingModel: string;
  private chatModel: string;
  private logger = new Logger(OpenAIProvider.name);
  private configured: boolean;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    this.configured = !!apiKey && apiKey !== 'your_openai_api_key_here';

    if (!this.configured) {
      this.logger.warn('⚠️ OpenAI not configured. Set OPENAI_API_KEY in .env');
      this.client = null;
    } else {
      this.client = new OpenAI({ apiKey });
    }

    this.embeddingModel = process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small';
    this.chatModel = process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';
  }

  async embedText(text: string): Promise<number[]> {
    if (!this.configured) {
      return this.generateMockEmbedding(text);
    }

    try {
      const start = Date.now();
      const response = await this.client!.embeddings.create({
        model: this.embeddingModel,
        input: text,
      });
      const elapsed = Date.now() - start;
      this.logger.debug(`OpenAI embedText (${text.slice(0, 30).replace(/\n/g, ' ')}...) -> ${elapsed}ms`);
      return response.data[0].embedding as number[];
    } catch (error) {
      this.logger.error('OpenAI embedding error:', error);
      throw error;
    }
  }

  async embedMany(texts: string[]): Promise<number[][]> {
    if (!this.configured) {
      return texts.map(t => this.generateMockEmbedding(t));
    }

    try {
      const start = Date.now();
      const results: number[][] = [];
      for (const text of texts) {
        const embedding = await this.embedText(text);
        results.push(embedding);
      }
      this.logger.debug(`OpenAI embedMany ${texts.length} items took ${Date.now() - start}ms`);
      return results;
    } catch (error) {
      this.logger.error('OpenAI batch embedding error:', error);
      throw error;
    }
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    if (!this.configured) {
      return this.generateMockResponse(messages);
    }

    try {
      const start = Date.now();
      const response = await this.client!.chat.completions.create({
        model: this.chatModel,
        messages: messages as any,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1000,
        top_p: options?.topP ?? 1,
      });

      const elapsed = Date.now() - start;
      const content = response.choices[0].message.content || '';
      this.logger.debug(`OpenAI chat response (${content.length} chars) -> ${elapsed}ms`);
      return content;
    } catch (error) {
      this.logger.error('OpenAI chat error:', error);
      throw error;
    }
  }

  getProviderName(): string {
    return 'OpenAI';
  }

  isConfigured(): boolean {
    return this.configured;
  }

  private generateMockEmbedding(text: string): number[] {
    // Generate consistent mock embedding based on text hash
    const hash = this.hashString(text);
    const embedding: number[] = [];
    for (let i = 0; i < 1536; i++) {
      embedding.push((Math.sin(hash + i) + 1) / 2); // Normalized between 0 and 1
    }
    return embedding;
  }

  private generateMockResponse(messages: ChatMessage[]): string {
    const lastUserMessage = messages.reverse().find(m => m.role === 'user');
    if (!lastUserMessage) return 'Mock response';
    return `Mock response to: "${lastUserMessage.content.slice(0, 50)}..."`;
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }
}
