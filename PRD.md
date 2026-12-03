# CodeAtlas --- Product Requirements Document (PRD)

**Project Name:** CodeAtlas\
**Project Type:** AI-Powered GitHub Repository Assistant\
**Student:** Runal Parate\
**BTid:** BT240046AI\
**Document Status:** Initial Project Requirements (to be refined during
implementation)

------------------------------------------------------------------------

## 1. Project Overview

CodeAtlas is a full-stack web application that helps developers
understand unfamiliar GitHub repositories more quickly. A user
registers, submits a GitHub repository URL, and the system fetches and
indexes the repository's source code. The user can then ask questions in
natural language---for example, "How does authentication work?" or
"Where is the database connected?"---and receive answers grounded in the
repository's code, along with references to relevant files.

The project addresses the time-consuming process of understanding an
unfamiliar codebase during onboarding, maintenance, or contribution.

## 2. Problem Statement

Developers often spend significant time exploring folders, reading
multiple files, tracing function calls, and locating configuration or
business logic when they start working with an unfamiliar codebase.
Traditional keyword search may not capture the meaning of a question,
and answers from a general-purpose AI model may not be grounded in the
actual repository.

CodeAtlas aims to reduce this effort by combining repository indexing,
semantic search, retrieval-augmented generation (RAG), and source-file
references.

## 3. Objectives

-   Allow users to register and log in securely.
-   Accept a valid public GitHub repository URL.
-   Fetch and process repository source files.
-   Split supported source files into searchable chunks.
-   Generate embeddings and store them in ChromaDB.
-   Accept natural-language questions about an indexed repository.
-   Retrieve relevant code chunks and use them as context for Gemini.
-   Return clear answers with references to relevant files.
-   Maintain repository and chat history for each user.
-   Provide a simple, responsive developer-focused interface.

## 4. Target Users

-   Students learning from open-source projects.
-   Developers onboarding to an unfamiliar codebase.
-   Contributors exploring repositories before making changes.
-   Software engineers who need to locate and understand implementation
    details.

## 5. Scope

### 5.1 In Scope

-   User registration, login, and authenticated sessions.
-   Adding and managing GitHub repository URLs.
-   Fetching repository files through GitHub integration.
-   Filtering supported files and excluding irrelevant or oversized
    files.
-   Code chunking and metadata extraction.
-   Embedding generation and vector storage in ChromaDB.
-   RAG-based question answering using Gemini API.
-   Displaying source file paths and relevant code references.
-   Saving and viewing chat history.
-   Basic error handling and indexing status.
-   Automated tests, documentation, and deployment.

### 5.2 Out of Scope for the Initial Version

-   Writing or automatically modifying repository code.
-   Creating pull requests or committing changes to GitHub.
-   Full execution or debugging of arbitrary repository code.
-   Private repository access unless secure GitHub authorization is
    implemented later.
-   Support for every programming language and every file format.
-   Team collaboration and enterprise role management.

## 6. Technology Stack

  Layer                Selected Technology
  -------------------- ---------------------
  Frontend             React
  Styling              Tailwind CSS
  Backend              Node.js and Express
  Main database        MongoDB
  Vector database      ChromaDB
  LLM                  Gemini API
  Authentication       JWT and bcrypt
  Repository source    GitHub
  Testing              Jest and Supertest
  Version control      Git and GitHub
  CI/CD                GitHub Actions
  Containerization     Docker
  UI/UX design         Google Stitch
  AI-assisted coding   Google Antigravity

**Implementation note:** Google Stitch and Google Antigravity are
development tools. They are not runtime services required by the
deployed CodeAtlas application. ChromaDB client/service compatibility
with the selected Node.js backend must be verified during
implementation.

## 7. Proposed System Architecture

The application will use a React frontend and an Express backend.
MongoDB will store user accounts, repository records, and chat history.
ChromaDB will store vector embeddings and metadata for repository code
chunks. Gemini will generate answers using the code context retrieved by
the RAG pipeline.

``` text
                    USER
                     |
                     v
              React Frontend
                     |
                REST API
                     |
                     v
             Node.js + Express
              /      |       \
             /       |        \
       MongoDB    GitHub    RAG Service
       (users,     API          |
       repos,       |           v
       chats)       v      Code Processing
                Repository  (filter, chunk)
                   Files        |
                                v
                         Embedding Generation
                                |
                                v
                            ChromaDB
                         (vectors + metadata)

Question from user
       |
       v
Express API -> Embed query -> ChromaDB retrieval
                              |
                              v
                     Relevant code chunks
                              |
                              v
                         Gemini API
                              |
                              v
                   Answer + file references
                              |
                              v
                       React Frontend
```

This is a proposed logical architecture. Exact service boundaries and
deployment topology will be finalized after validating the
implementation.

## 8. Main Application Modules

1.  **Authentication Module**
    -   Register and log in users.
    -   Hash passwords with bcrypt.
    -   Protect private API routes using JWT authentication.
2.  **GitHub Repository Module**
    -   Accept and validate repository URLs.
    -   Retrieve repository metadata and source files.
    -   Associate repositories with the authenticated user.
3.  **Code Processing Module**
    -   Identify supported source files.
    -   Exclude irrelevant folders and files, such as dependency and
        build directories.
    -   Apply file-size and content limits.
    -   Split source code into manageable chunks.
    -   Attach metadata such as file path, language, and repository ID.
4.  **Embedding and Vector Storage Module**
    -   Generate embeddings for code chunks.
    -   Store embeddings and metadata in ChromaDB.
    -   Support retrieval scoped to the selected repository.
5.  **RAG Question-Answering Module**
    -   Accept a user's question.
    -   Convert the question into an embedding.
    -   Retrieve relevant code chunks.
    -   Construct a context-grounded prompt for Gemini.
    -   Return an answer supported by retrieved code.
6.  **Chat History Module**
    -   Save user questions and assistant answers.
    -   Associate conversations with users and repositories.
    -   Retrieve previous conversations.
7.  **Source Reference Module**
    -   Show the file paths used to generate an answer.
    -   Where practical, provide line or chunk references.
    -   Make it clear when the retrieved context is insufficient.

## 9. Key User Workflows

### 9.1 Repository Indexing

1.  User logs in.
2.  User submits a GitHub repository URL.
3.  Backend validates the URL and retrieves repository information.
4.  Backend fetches eligible source files.
5.  Files are filtered and divided into chunks.
6.  Embeddings are generated for the chunks.
7.  Vectors and metadata are stored in ChromaDB.
8.  Repository indexing status is updated and shown to the user.

### 9.2 Asking a Question

1.  User selects an indexed repository.
2.  User enters a natural-language question.
3.  Backend generates an embedding for the question.
4.  ChromaDB retrieves the most relevant code chunks from that
    repository.
5.  Backend sends the question and retrieved context to Gemini.
6.  Gemini generates a context-grounded response.
7.  Backend returns the answer and source references.
8.  The conversation is saved in MongoDB.

## 10. Functional Requirements

-   **FR-01:** The system shall allow a user to create an account.
-   **FR-02:** The system shall authenticate registered users.
-   **FR-03:** The system shall allow an authenticated user to submit a
    GitHub repository URL.
-   **FR-04:** The system shall validate the repository URL before
    processing.
-   **FR-05:** The system shall fetch and filter supported repository
    files.
-   **FR-06:** The system shall split source code into chunks and attach
    file metadata.
-   **FR-07:** The system shall generate embeddings for code chunks.
-   **FR-08:** The system shall store vectors and metadata in ChromaDB.
-   **FR-09:** The system shall allow questions about an indexed
    repository.
-   **FR-10:** The system shall retrieve relevant chunks for a question.
-   **FR-11:** The system shall use Gemini to generate an answer from
    retrieved context.
-   **FR-12:** The system shall return references to the files used in
    the answer.
-   **FR-13:** The system shall save and retrieve chat history.
-   **FR-14:** The system shall allow users to view and manage their
    repositories.
-   **FR-15:** The system shall show indexing and error states to the
    user.

## 11. Non-Functional Requirements

-   **Security:** Passwords must be hashed; protected routes must
    require authentication; secrets must be stored in environment
    variables.
-   **Privacy:** Users must only access their own repository records and
    chat history.
-   **Reliability:** API errors and external-service failures must be
    handled gracefully.
-   **Performance:** Repository processing should avoid loading
    unnecessary files and should report indexing progress.
-   **Usability:** The interface should be responsive and understandable
    to developers.
-   **Maintainability:** Backend code should be separated into routes,
    controllers, models, middleware, and services.
-   **Traceability:** Answers should include source references and
    should not present unsupported guesses as repository facts.

## 12. Database Design

### 12.1 MongoDB Collections

**Users** - `_id` - `name` - `email` (unique) - `passwordHash` -
`createdAt` - `updatedAt`

**Repositories** - `_id` - `userId` (reference to Users) - `githubUrl` -
`owner` - `repositoryName` - `defaultBranch` - `status` (for example:
pending, indexing, completed, failed) - `lastIndexedAt` - `createdAt` -
`updatedAt`

**ChatHistory** - `_id` - `userId` - `repositoryId` - `question` -
`answer` - `sources` (file paths and available chunk/line metadata) -
`createdAt`

### 12.2 ChromaDB Metadata

Each stored code chunk should include metadata such as: - `chunkId` -
`repositoryId` - `filePath` - `language` - `chunkIndex` - Optional line
range, if calculated reliably

The chunk text and embedding will be stored with the corresponding
vector record. The exact collection schema will be confirmed during
implementation.

## 13. Proposed REST API Endpoints

  -----------------------------------------------------------------------------------
  Method                  Endpoint                            Purpose
  ----------------------- ----------------------------------- -----------------------
  POST                    `/api/auth/register`                Register a user

  POST                    `/api/auth/login`                   Log in a user

  GET                     `/api/auth/me`                      Get the authenticated
                                                              user's profile

  POST                    `/api/repositories`                 Add a repository

  GET                     `/api/repositories`                 List the user's
                                                              repositories

  GET                     `/api/repositories/:id`             Get repository details

  POST                    `/api/repositories/:id/index`       Start or request
                                                              repository indexing

  DELETE                  `/api/repositories/:id`             Remove a repository

  POST                    `/api/chat/ask`                     Ask a question about a
                                                              repository

  GET                     `/api/chat/history/:repositoryId`   Get chat history for a
                                                              repository
  -----------------------------------------------------------------------------------

These are proposed endpoints. Request/response schemas, validation
rules, authorization checks, and status codes will be documented as the
APIs are implemented.

## 14. Proposed UI/UX Screens

1.  Landing page --- product introduction and call to action.
2.  Registration page --- create an account.
3.  Login page --- authenticate an existing user.
4.  Dashboard --- overview of repositories and recent activity.
5.  Add Repository --- enter a GitHub URL.
6.  Indexing Status --- show processing progress and errors.
7.  Repository Chat --- ask questions about the selected codebase.
8.  Answer and Sources --- show the answer with file references.
9.  Chat History --- revisit previous questions and answers.
10. Settings/Profile --- basic account settings.

The visual design will be created in Google Stitch and then implemented
in React. The design should be responsive and consistent across screens.

## 15. AI and Required Technology Usage

**Core AI approach: Retrieval-Augmented Generation (RAG).** RAG is
central to CodeAtlas because answers must be grounded in the user's
repository rather than generated only from general model knowledge.

-   **Gemini API:** Generate natural-language answers using retrieved
    repository context.
-   **Embeddings:** Represent code chunks and user questions for
    semantic retrieval.
-   **ChromaDB:** Store and retrieve vector embeddings with repository
    and file metadata.
-   **Google Antigravity:** Assist with implementation, code generation,
    explanation, and debugging.
-   **Google Stitch:** Assist with UI/UX design.

The project requirement allows one or more of OpenClaw, n8n, RAG, and
MCP, with at least one required. CodeAtlas will use RAG as its core
qualifying approach. OpenClaw, n8n, and MCP are optional extensions and
will only be added if they provide a clear, demonstrable benefit.

### AI Usage Evidence

For meaningful AI-assisted tasks, maintain an AI usage log with: - Date
and task. - Tool or model used. - Prompt or instruction provided. -
Output received. - What was accepted, changed, or rejected. - How the
output was tested or validated. - Where the resulting work was used.

AI-generated code must be reviewed, understood, and tested before being
accepted.

## 16. Testing Strategy

The project should include at least 10 meaningful test cases. Initial
test areas:

1.  Successful user registration.
2.  Duplicate email registration is rejected.
3.  Login succeeds with valid credentials.
4.  Login fails with an incorrect password.
5.  Protected routes reject unauthenticated requests.
6.  Invalid GitHub URLs are rejected.
7.  Repository records are scoped to their owner.
8.  Unsupported files are excluded from indexing.
9.  Code chunking preserves file-path metadata.
10. Embedding/indexing failures are handled.
11. Retrieval is restricted to the selected repository.
12. Chat responses include source references when retrieved sources
    exist.
13. Chat history is saved and retrieved for the correct user.
14. Empty or unrelated questions are handled safely.
15. External API failures return a useful error response.

Tests should be implemented with Jest and Supertest where suitable. The
exact test suite and results must reflect tests actually run; do not
report planned tests as completed.

## 17. Git and GitHub Workflow

-   Maintain the source code in the project's own GitHub repository.
-   Make meaningful commits as work progresses, ideally on every working
    day as required by the college.
-   Use clear commit messages describing the actual change.
-   Avoid empty or trivial commits intended only to create activity.
-   Keep API keys, database credentials, JWT secrets, and other private
    values out of Git.
-   Include a `.gitignore` and a safe `.env.example`.

Suggested commit examples: -
`chore: initialize frontend and backend structure` -
`feat: add user registration and login` -
`feat: add GitHub repository validation` -
`feat: implement source file filtering and chunking` -
`feat: store code embeddings in ChromaDB` -
`feat: add repository question answering` -
`test: add authentication and repository API tests` -
`docs: document setup and API usage`

Use commit messages only when the corresponding work has actually been
completed.

## 18. Deployment Plan

Proposed deployment components: - React frontend: a suitable
static/frontend hosting provider. - Express backend: a suitable Node.js
hosting provider. - MongoDB: MongoDB Atlas or another managed MongoDB
service. - ChromaDB: a hosted ChromaDB service or a properly deployed
service. - Secrets: configure environment variables in the hosting
platform. - Docker: use for reproducible local or hosted environments
where appropriate. - GitHub Actions: run checks and tests on pushes or
pull requests.

The final providers and deployment configuration will be selected after
checking compatibility, cost, and project requirements.

## 19. Documentation Deliverables

The final project documentation should include: - Problem statement and
objectives. - Functional and non-functional requirements. - System
architecture. - Database design. - API documentation. - Technology and
AI-tool usage. - Installation and setup instructions. - Environment
variable documentation without exposing secret values. - Testing
approach and actual test results. - Deployment instructions and deployed
application details. - AI usage log with validation evidence.

## 20. Risks and Mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Very large repositories take too    Apply file, size, and repository
  long to index                       limits; report progress

  Irrelevant files reduce retrieval   Filter dependencies, build output,
  quality                             binaries, and generated files

  AI produces unsupported answers     Ground prompts in retrieved code
                                      and show source references

  External API limits or failures     Handle errors, use sensible limits,
                                      and provide retry guidance

  Secrets are exposed                 Use environment variables and never
                                      commit `.env`

  Cross-user data access              Enforce ownership checks on every
                                      repository and chat operation

  Vector database integration issues  Validate the selected ChromaDB
                                      client/service early with a small
                                      proof of concept
  -----------------------------------------------------------------------

## 21. Future Enhancements

-   Private GitHub repository support through secure OAuth
    authorization.
-   Branch selection and re-indexing.
-   Better symbol-aware code chunking.
-   Cross-file dependency and call-flow exploration.
-   Repository architecture summaries.
-   Multiple repositories in a single workspace.
-   Team collaboration and role-based access.
-   Additional language and framework-specific analysis.

## 22. Expected Outcome

The expected outcome is a working full-stack application where a user
can authenticate, add a GitHub repository, index its source code, ask
questions about its implementation, and receive answers supported by
references to relevant files. The project will also include meaningful
modules, API endpoints, tests, Git history, technical documentation, AI
usage evidence, and a working demo or deployment.

------------------------------------------------------------------------

**Important status note:** This PRD describes the intended product and
proposed design. It is not evidence that any feature, API, test, or
deployment has already been implemented. Update this document when
implementation decisions are validated or the project scope changes.
