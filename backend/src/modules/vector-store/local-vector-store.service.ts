import { Injectable, Logger } from '@nestjs/common';
import db from '../../db/sqlite.provider';
import { VectorStoreService, SearchResult } from '../../common/interfaces/vector-store.interface';

function cosine(a: number[], b: number[]) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-10);
}

@Injectable()
export class LocalVectorStore implements VectorStoreService {
  private logger = new Logger(LocalVectorStore.name);

  async addChunks(chunks: Array<{ id: string; documentId: string; tenantId: string; text: string; embedding: number[] }>) {
    this.logger.log(`Adding ${chunks.length} chunks to database`);
    return new Promise<void>((resolve, reject) => {
      try {
        db.serialize(() => {
          const stmt = db.prepare('INSERT OR REPLACE INTO chunks (id, documentId, tenantId, text, embedding) VALUES (?, ?, ?, ?, ?)');
          for (const c of chunks) {
            stmt.run([c.id, c.documentId, c.tenantId, c.text, JSON.stringify(c.embedding)], (err) => {
              if (err) {
                this.logger.error(`Insert error: ${err}`);
                reject(err);
              }
            });
          }
          stmt.finalize((err) => {
            if (err) {
              this.logger.error(`Finalize error: ${err}`);
              reject(err);
            } else {
              this.logger.log(`Successfully added ${chunks.length} chunks`);
              resolve();
            }
          });
        });
      } catch (error) {
        this.logger.error(`Error in addChunks: ${error}`);
        reject(error);
      }
    });
  }

  async similaritySearch(embedding: number[], tenantId: string, topK = 5): Promise<SearchResult[]> {
    this.logger.log(`Starting similarity search for tenant: ${tenantId}`);
    
    return new Promise((resolve, reject) => {
      try {
        db.all(
          'SELECT c.id, c.documentId, c.tenantId, c.text, c.embedding, d.filename FROM chunks c LEFT JOIN documents d ON d.id = c.documentId WHERE c.tenantId = ?',
          [tenantId],
          (err, rows: any[]) => {
            if (err) {
              this.logger.error(`Database query error: ${err.message}`);
              return reject(err);
            }

            try {
              const results: SearchResult[] = [];
              this.logger.log(`Query returned ${rows?.length || 0} rows`);
              
              for (const r of rows || []) {
                try {
                  const emb = JSON.parse(r.embedding) as number[];
                  const score = cosine(embedding, emb);
                  results.push({
                    id: r.id,
                    documentId: r.documentId,
                    tenantId: r.tenantId,
                    text: r.text,
                    score,
                    documentName: r.filename
                  });
                } catch (parseErr) {
                  this.logger.warn(`Failed to parse embedding for chunk ${r.id}: ${parseErr}`);
                }
              }
              
              results.sort((a, b) => b.score - a.score);
              const topResults = results.slice(0, topK);
              this.logger.log(`Returning top ${topResults.length} results`);
              resolve(topResults);
            } catch (error) {
              this.logger.error(`Error processing search results: ${error}`);
              reject(error);
            }
          }
        );
      } catch (error) {
        this.logger.error(`Error in similaritySearch: ${error}`);
        reject(error);
      }
    });
  }
}

