import { Module } from '@nestjs/common';
import { DocumentsModule } from './modules/documents/documents.module';
import { EmbeddingsModule } from './modules/embeddings/embeddings.module';
import { VectorStoreModule } from './modules/vector-store/vector-store.module';
import { ChatModule } from './modules/chat/chat.module';
import { TenantsModule } from './modules/tenants/tenants.module';

@Module({
  imports: [
    DocumentsModule,
    EmbeddingsModule,
    VectorStoreModule,
    ChatModule,
    TenantsModule,
  ],
})
export class AppModule {}
