# CodeAtlas – AI-Powered GitHub Repository Assistant

CodeAtlas is an AI-powered GitHub repository assistant that helps developers understand complex codebases using Retrieval-Augmented Generation (RAG).

Instead of manually searching through hundreds of files, developers can connect a GitHub repository and ask questions in natural language. CodeAtlas retrieves relevant code snippets and generates contextual answers with source file references and line numbers.

## Key Features

- **GitHub Repository Integration:** Add public GitHub repositories using their URLs.
- **Automatic Code Indexing:** Fetch, process, chunk, and index repository source files.
- **AI-Powered Code Understanding:** Ask natural-language questions about repository code.
- **Retrieval-Augmented Generation:** Retrieve relevant code chunks before generating answers.
- **Source Code References:** Display relevant files, code snippets, and line numbers.
- **User Authentication:** Secure registration and login using JWT.
- **Repository Dashboard:** Manage repositories and monitor indexing status.
- **Chat History:** Access previously saved AI conversations.
- **Markdown Rendering:** Display structured AI responses with headings, lists, and code blocks.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Vector Database | ChromaDB |
| AI Model | Google Gemini |
| Embeddings | gemini-embedding-001 |
| Authentication | JWT, bcryptjs |
| Testing | Jest, Supertest, Node.js test runner |
| API Documentation | Swagger / OpenAPI |
| Version Control | Git, GitHub |

## System Workflow

1. User registers or logs into CodeAtlas.
2. User submits a GitHub repository URL.
3. Backend fetches eligible source files.
4. Code files are processed and divided into smaller chunks.
5. Gemini generates vector embeddings.
6. Embeddings and metadata are stored in ChromaDB.
7. User asks a question about the repository.
8. Relevant code chunks are retrieved using vector search.
9. Gemini generates an answer using the retrieved context.
10. Answer, conversation, and source references are saved in MongoDB.

## Project Structure

```text
CodeAtlas/
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   ├── tests/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── validators/
│   ├── tests/
│   └── package.json
│
├── design/
├── PRD.md
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or MongoDB instance
- Google Gemini API key
- Python environment with ChromaDB CLI installed

### 1. Clone the Repository

```bash
git clone https://github.com/runalparate18-alt/CodeAtlas.git
cd CodeAtlas
```

### 2. Configure Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
CHROMA_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
```

Use the actual variable names from the backend `.env.example` when configuring your environment.

### 3. Start ChromaDB

```bash
chroma run --path "./chroma_data" --port 8000
```

### 4. Start Backend

```bash
cd backend
npm run dev
```

Backend URL: `http://localhost:5000`

API Documentation: `http://localhost:5000/api/docs`

### 5. Configure and Start Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `.env` using `.env.example`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get profile |
| PUT | `/api/auth/me` | Update profile |

### Repositories

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/repositories` | Add repository |
| GET | `/api/repositories` | List repositories |
| GET | `/api/repositories/:id` | Repository details |
| POST | `/api/repositories/:id/index` | Index repository |
| DELETE | `/api/repositories/:id` | Delete repository |

### Chat

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat/ask` | Ask AI question |
| GET | `/api/chat/history` | Get chat history |
| GET | `/api/chat/history/:repositoryId` | Repository chat history |

Protected endpoints require JWT authentication.

## Testing

Backend:

```bash
cd backend
npm test
```

Frontend:

```bash
cd frontend
npm test
npm run lint
npm run build
```

Previously verified project milestones:
- Backend: 15 automated tests passed.
- Frontend Markdown tests: 4 tests passed.
- Frontend production build: successful.
- Real RAG test: 15 repository files indexed and 47 chunks stored.
- Three repository-related questions successfully answered.

## Security

- JWT-based authentication.
- Password hashing with bcryptjs.
- Environment variables for sensitive credentials.
- `.env` files excluded from Git.
- Protected frontend routes.
- Safe Markdown rendering without injecting raw HTML.

## Future Enhancements

- Support for private GitHub repositories.
- More advanced code navigation.
- Improved source citation accuracy.
- Streaming AI responses.
- Support for additional programming languages.
- Production deployment and monitoring.



GitHub: https://github.com/runalparate18-alt
