import 'dotenv/config';
import db from '../db/sqlite.provider';
import { v4 as uuidv4 } from 'uuid';

async function run() {
  const docId = uuidv4();
  const tenantId = 'demo-tenant';
  await new Promise<void>((resolve, reject) => {
    db.run('INSERT INTO documents (id, filename, tenantId, uploadedAt) VALUES (?, ?, ?, ?)', [docId, 'sample.txt', tenantId, Date.now()], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
  await new Promise<void>((resolve, reject) => {
    db.run('INSERT INTO chunks (id, documentId, tenantId, text, embedding) VALUES (?, ?, ?, ?, ?)', [uuidv4(), docId, tenantId, 'This is a seeded sample document. It contains example text used for testing the RAG flow.', JSON.stringify([0.0])], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
  console.log('Seeded sample document for tenant:', tenantId);
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });
