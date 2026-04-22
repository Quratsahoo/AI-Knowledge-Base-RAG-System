import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as pdfParse from 'pdf-parse';
import * as mammoth from 'mammoth';
import db from '../../db/sqlite.provider';
import { EmbeddingsService } from '../embeddings/embeddings.service';
import { LocalVectorStore } from '../vector-store/local-vector-store.service';

@Injectable()
export class DocumentsService {
  private logger = new Logger(DocumentsService.name);
  private chunkSizeWords = parseInt(process.env.CHUNK_SIZE_WORDS || '500', 10);
  private chunkOverlapWords = parseInt(process.env.CHUNK_OVERLAP_WORDS || '50', 10);

  constructor(private readonly embeddings: EmbeddingsService, private readonly vectorStore: LocalVectorStore) {}

  async handleUpload(files: Express.Multer.File[], tenantId: string) {
    const results = [] as any[];
    for (const f of files) {
      const docId = uuidv4();
      const uploadedAt = Date.now();
      // Insert document
      await new Promise<void>((resolve, reject) => {
        db.run('INSERT INTO documents (id, filename, tenantId, uploadedAt) VALUES (?, ?, ?, ?)', [docId, f.originalname, tenantId, uploadedAt], (err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      const text = await this.extractText(f);
      const chunks = this.chunkText(text).map((c, idx) => ({ id: uuidv4(), documentId: docId, tenantId, text: c }));

      // create embeddings
      const texts = chunks.map((c) => c.text);
      const embeddings = await this.embeddings.embedMany(texts);
      for (let i = 0; i < chunks.length; i++) {
        (chunks[i] as any).embedding = embeddings[i];
      }

      await this.vectorStore.addChunks(chunks as any);

      results.push({ documentId: docId, filename: f.originalname, chunks: chunks.length });
    }
    this.logger.log(`Uploaded ${results.length} files`);
    return { uploaded: results };
  }

  async listDocuments(tenantId: string) {
    return new Promise<any[]>((resolve, reject) => {
      db.all(
        'SELECT id, filename, uploadedAt FROM documents WHERE tenantId = ? ORDER BY uploadedAt DESC',
        [tenantId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  private async extractText(file: Express.Multer.File) {
    const name = file.originalname.toLowerCase();
    if (name.endsWith('.pdf')) {
      const data = await pdfParse(file.buffer as Buffer);
      return data.text;
    }
    if (name.endsWith('.docx') || name.endsWith('.doc')) {
      const out = await mammoth.extractRawText({ buffer: file.buffer });
      return out.value as string;
    }
    // fallback to plain text
    return (file.buffer || Buffer.from('')).toString('utf-8');
  }

  private chunkText(text: string) {
    const words = text.split(/\s+/).filter(Boolean);
    const chunks: string[] = [];
    const step = this.chunkSizeWords - this.chunkOverlapWords;
    for (let i = 0; i < words.length; i += step) {
      const slice = words.slice(i, i + this.chunkSizeWords).join(' ');
      chunks.push(slice);
    }
    return chunks;
  }
}
