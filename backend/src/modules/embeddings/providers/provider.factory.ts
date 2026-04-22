import { Injectable, Logger } from '@nestjs/common';
import { AIProvider, ProviderType } from '../../../common/interfaces/ai-provider.interface';
import { OpenAIProvider } from './openai.provider';

@Injectable()
export class ProviderFactory {
  private logger = new Logger(ProviderFactory.name);
  private openaiProvider: OpenAIProvider;
  private primaryProvider: AIProvider;

  constructor(openaiProvider: OpenAIProvider) {
    this.openaiProvider = openaiProvider;
    this.primaryProvider = this.selectProvider();
  }

  /**
   * Get the primary provider (configured via environment variables)
   */
  getProvider(): AIProvider {
    return this.primaryProvider;
  }

  /**
   * Get a specific provider by type
   */
  getProviderByType(type: ProviderType): AIProvider {
    switch (type) {
      case ProviderType.OPENAI:
        return this.openaiProvider;
      default:
        this.logger.warn(`Unknown provider type: ${type}, using OpenAI`);
        return this.openaiProvider;
    }
  }

  /**
   * Get all available providers
   */
  getAvailableProviders(): { name: string; type: ProviderType; configured: boolean }[] {
    return [
      {
        name: this.openaiProvider.getProviderName(),
        type: ProviderType.OPENAI,
        configured: this.openaiProvider.isConfigured(),
      },
    ];
  }

  /**
   * Select the primary provider based on environment variable or availability
   */
  private selectProvider(): AIProvider {
    if (this.openaiProvider.isConfigured()) {
      this.logger.log('✅ Using OpenAI as primary provider');
      return this.openaiProvider;
    }

    this.logger.warn('⚠️ OpenAI not configured, using mock mode');
    return this.openaiProvider;
  }
}
