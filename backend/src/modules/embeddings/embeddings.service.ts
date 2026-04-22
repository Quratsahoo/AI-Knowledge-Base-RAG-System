import { Injectable, Logger } from '@nestjs/common';
import { ProviderFactory } from './providers/provider.factory';

@Injectable()
export class EmbeddingsService {
  private logger = new Logger(EmbeddingsService.name);

  constructor(private readonly providerFactory: ProviderFactory) {}

  async embedText(text: string): Promise<number[]> {
    const provider = this.providerFactory.getProvider();
    this.logger.debug(`Embedding text with ${provider.getProviderName()}`);
    return provider.embedText(text);
  }

  async embedMany(texts: string[]): Promise<number[][]> {
    const provider = this.providerFactory.getProvider();
    this.logger.debug(`Embedding ${texts.length} texts with ${provider.getProviderName()}`);
    return provider.embedMany(texts);
  }
}
