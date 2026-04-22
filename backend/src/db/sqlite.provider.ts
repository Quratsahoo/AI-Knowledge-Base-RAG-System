import * as sqlite3Module from 'sqlite3';
import * as fs from 'fs';
import * as path from 'path';

const sqlite3 = sqlite3Module.verbose();
const dbPath = process.env.SQLITE_PATH || path.resolve(process.cwd(), './data/knowledge.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new sqlite3.Database(dbPath);

// initialize tables (synchronously for startup)
db.serialize(() => {
  db.run(`
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  filename TEXT,
  tenantId TEXT,
  uploadedAt INTEGER
)`);
  db.run(`
CREATE TABLE IF NOT EXISTS chunks (
  id TEXT PRIMARY KEY,
  documentId TEXT,
  tenantId TEXT,
  text TEXT,
  embedding TEXT,
  FOREIGN KEY(documentId) REFERENCES documents(id)
)`);
});

export default db;
