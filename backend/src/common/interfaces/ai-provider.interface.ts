/**
 * Interface for AI Provider implementations
 */

export interface AIProvider {
  /**
   * Create embeddings for given text
   */
  embedText(text: string): Promise<number[]>;

  /**
   * Create embeddings for multiple texts
   */
  embedMany(texts: string[]): Promise<number[][]>;

  /**
   * Generate chat completion response
   */
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;

  /**
   * Get the provider name
   */
  getProviderName(): string;

  /**
   * Check if provider is properly configured
   */
  isConfigured(): boolean;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}

export enum ProviderType {
  OPENAI = 'openai',
}

export interface ProviderConfig {
  type: ProviderType;
  apiKey: string;
  embeddingModel: string;
  chatModel: string;
}
