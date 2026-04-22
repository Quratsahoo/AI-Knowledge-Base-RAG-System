# AI Knowledge Base — RAG System

A full-stack **Retrieval-Augmented Generation (RAG)** application that lets you upload documents and query them through a natural language chat interface. Built with **NestJS**, **Next.js**, **OpenAI**, and **SQLite**.

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)
![NestJS](https://img.shields.io/badge/NestJS-9.x-E0234E?style=flat-square&logo=nestjs)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![OpenAI](https://img.shields.io/badge/OpenAI-Embeddings%20%26%20Chat-412991?style=flat-square&logo=openai)
![SQLite](https://img.shields.io/badge/SQLite-Vector%20Store-003B57?style=flat-square&logo=sqlite)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [How RAG Works](#how-rag-works)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)

---

## Overview

This project provides a complete pipeline for building an AI-powered knowledge base:

1. Upload PDF, DOCX, or TXT files
2. Documents are parsed, chunked, and embedded via OpenAI
3. Embeddings are stored locally in SQLite with a custom vector similarity search
4. Ask questions in natural language — the system retrieves relevant chunks and generates grounded answers with source citations
5. Multi-tenant support isolates each user's data via a request header

---

## Features

- **Document ingestion** — Upload PDF, DOCX, and TXT files with automatic text extraction
- **Semantic search** — Cosine similarity search over stored embeddings
- **Grounded answers** — Responses cite the source documents they were derived from
- **Multi-tenancy** — Each tenant's documents and embeddings are fully isolated
- **Chat interface** — Interactive frontend for querying the knowledge base
- **Document manager** — View and manage uploaded documents
- **Dashboard** — Overview of knowledge base statistics

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| NestJS 9 | REST API framework |
| TypeScript 5 | Language |
| OpenAI API | Embeddings (`text-embedding-3-small`) and chat (`gpt-4o-mini`) |
| SQLite3 | Persistent storage for documents and embeddings |
| pdf-parse | PDF text extraction |
| mammoth | DOCX text extraction |
| Multer | File upload handling |
| Winston | Structured logging |

### Frontend
| Technology | Purpose |
|---|---|
| Next.js 14 | React framework |
| TypeScript 5 | Language |
| Tailwind CSS | Styling |
| TanStack React Query | Server state and data fetching |
| Axios | HTTP client |
| Framer Motion | UI animations |
| Lucide React | Icon set |

---

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── common/
│   │   │   ├── guards/          # Tenant guard (validates x-tenant-id header)
│   │   │   └── interfaces/      # AIProvider interface, ChatMessage types
│   │   ├── db/                  # SQLite provider and schema setup
│   │   ├── modules/
│   │   │   ├── chat/            # RAG query endpoint — embed → search → answer
│   │   │   ├── documents/       # File upload, text extraction, chunking
│   │   │   ├── embeddings/      # OpenAI embedding service and provider factory
│   │   │   ├── tenants/         # Tenant module
│   │   │   └── vector-store/    # Local cosine similarity search over SQLite
│   │   ├── scripts/
│   │   │   └── seed.ts          # Seed script for sample data
│   │   └── main.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── chat/            # Chat UI page
    │   │   ├── documents/       # Document management page
    │   │   └── dashboard/       # Dashboard page
    │   ├── components/          # Reusable React components
    │   └── lib/                 # API client and custom hooks
    ├── .env.local.example
    ├── package.json
    └── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- An **OpenAI API key** — get one at [platform.openai.com](https://platform.openai.com/api-keys)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/ai-knowledge-base.git
cd ai-knowledge-base
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-proj-your-key-here
```

Start the backend server:

```bash
npm run start:dev
```

The API will be available at `http://localhost:3001`.

### 3. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000`.

---

## API Reference

All endpoints require the `x-tenant-id` header.

### Upload Documents

```http
POST /api/documents/upload
Headers:
  x-tenant-id: <tenant-id>
  Content-Type: multipart/form-data
Body:
  files: <one or more PDF, DOCX, or TXT files>
```

**Response:**
```json
{
  "uploaded": [
    {
      "documentId": "uuid",
      "filename": "report.pdf",
      "chunks": 14
    }
  ]
}
```

### List Documents

```http
GET /api/documents
Headers:
  x-tenant-id: <tenant-id>
```

### Chat Query (RAG)

```http
POST /api/chat/query
Headers:
  x-tenant-id: <tenant-id>
  Content-Type: application/json
Body:
  { "question": "What does the report say about Q3 revenue?" }
```

**Response:**
```json
{
  "answer": "According to the documents, Q3 revenue grew by 12%...",
  "citations": [
    {
      "documentName": "report.pdf",
      "snippet": "Q3 revenue increased by 12% year-over-year..."
    }
  ]
}
```

---

## How RAG Works

### Document Ingestion

```
Upload → Extract Text → Chunk Text → Embed Chunks → Store in SQLite
```

1. File is uploaded and text is extracted (pdf-parse for PDF, mammoth for DOCX)
2. Text is split into overlapping chunks (configurable size and overlap)
3. Each chunk is embedded using `text-embedding-3-small` via the OpenAI API
4. Chunks and their embeddings are persisted in SQLite with the tenant ID

### Query Processing

```
Question → Embed → Similarity Search → Build Prompt → Generate Answer → Return with Citations
```

1. The user's question is embedded using the same OpenAI model
2. Cosine similarity is computed against all stored embeddings for the tenant
3. The top-K most relevant chunks are retrieved
4. A prompt is built with the retrieved chunks as context
5. OpenAI Chat API generates a grounded answer
6. The response includes the source document snippets as citations

---

## Configuration

All backend configuration is done via the `.env` file in the `backend/` directory.

| Variable | Default | Description |
|---|---|---|
| `OPENAI_API_KEY` | — | **Required.** Your OpenAI API key |
| `OPENAI_EMBEDDING_MODEL` | `text-embedding-3-small` | Embedding model to use |
| `OPENAI_CHAT_MODEL` | `gpt-4o-mini` | Chat completion model |
| `DATABASE_PATH` | `./data/knowledge.db` | Path to the SQLite database file |
| `CHUNK_SIZE_WORDS` | `500` | Number of words per chunk |
| `CHUNK_OVERLAP_WORDS` | `50` | Word overlap between consecutive chunks |
| `TOP_K` | `5` | Number of top chunks retrieved per query |
| `PORT` | `3001` | Backend server port |

---

## Troubleshooting

**Backend fails to start**
- Ensure `OPENAI_API_KEY` is set correctly in `backend/.env`
- Verify Node.js version: `node --version` (must be v18+)
- Reinstall dependencies: `rm -rf node_modules && npm install`

**Frontend cannot connect to the backend**
- Confirm the backend is running on port `3001`
- Check `NEXT_PUBLIC_API_URL` in `frontend/.env.local` matches the backend URL

**Embeddings or chat return errors**
- Verify your OpenAI API key is valid and has available credits at [platform.openai.com/usage](https://platform.openai.com/usage)
- Check for rate limit errors in the backend logs

**SQLite errors**
- Reset the database: `rm backend/data/knowledge.db` and restart the server
- Ensure the `backend/data/` directory exists and is writable

---

## License

MIT
