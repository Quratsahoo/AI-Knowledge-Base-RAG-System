import { Module } from '@nestjs/common';
import { LocalVectorStore } from './local-vector-store.service';

@Module({
  providers: [LocalVectorStore],
  exports: [LocalVectorStore],
})
export class VectorStoreModule {}
