# CodeAtlas Backend

Node.js + Express + MongoDB + ChromaDB + Gemini RAG backend for **CodeAtlas**.

## Architecture

- `src/config/` — Environment validation, MongoDB connection, ChromaDB client, Gemini client, and OpenAPI/Swagger spec
- `src/models/` — Mongoose schemas (`User`, `Repository`, `Chat`, `Message`, `SourceReference`)
- `src/validators/` — Zod request validation schemas
- `src/middleware/` — JWT authentication, request validation, and centralized error handling
- `src/services/` — GitHub REST API integration, code filtering/chunking, Gemini embeddings, ChromaDB vector storage, and RAG Q&A pipeline
- `src/controllers/` — Request/response orchestration
- `src/routes/` — Express route definitions
- `tests/` — Jest + Supertest automated test suite

## Setup

1. Copy `.env.example` to `.env` and fill in your `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`.
2. Start ChromaDB locally (e.g., `docker run -p 8000:8000 chromadb/chroma` or `chroma run --path ./chroma_data`).
3. Install dependencies and run:
   ```bash
   npm install
   npm run dev
   ```
4. View API documentation at `http://localhost:5000/api/docs`.
5. Run tests:
   ```bash
   npm test
   ```
