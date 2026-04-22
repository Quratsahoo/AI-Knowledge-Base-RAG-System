import { Module } from '@nestjs/common';
import { EmbeddingsService } from './embeddings.service';
import { OpenAIProvider } from './providers/openai.provider';
import { ProviderFactory } from './providers/provider.factory';

@Module({
  providers: [
    EmbeddingsService,
    OpenAIProvider,
    ProviderFactory,
  ],
  exports: [EmbeddingsService, ProviderFactory],
})
export class EmbeddingsModule {}
