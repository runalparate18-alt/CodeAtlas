const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'CodeAtlas API',
    version: '1.0.0',
    description:
      'REST API for CodeAtlas: AI-Powered GitHub Repository Assistant using RAG (Express + MongoDB + ChromaDB + Gemini).',
  },
  servers: [{ url: '/api', description: 'API Base Path' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        responses: { 200: { description: 'Backend is healthy' } },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'User registered' }, 409: { description: 'Email exists' } },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in an existing user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Login successful' }, 401: { description: 'Invalid credentials' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'User profile' }, 401: { description: 'Unauthorized' } },
      },
      put: {
        tags: ['Auth'],
        summary: 'Update current authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Profile updated' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/repositories': {
      post: {
        tags: ['Repositories'],
        summary: 'Add a public GitHub repository',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['githubUrl'],
                properties: { githubUrl: { type: 'string' } },
              },
            },
          },
        },
        responses: { 201: { description: 'Repository added' }, 400: { description: 'Invalid URL' } },
      },
      get: {
        tags: ['Repositories'],
        summary: 'List authenticated user repositories',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Repository list' } },
      },
    },
    '/repositories/{id}': {
      get: {
        tags: ['Repositories'],
        summary: 'Get repository details',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Repository details' }, 404: { description: 'Not found' } },
      },
      delete: {
        tags: ['Repositories'],
        summary: 'Delete repository and associated vectors/chats',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' }, 404: { description: 'Not found' } },
      },
    },
    '/repositories/{id}/index': {
      post: {
        tags: ['Repositories'],
        summary: 'Fetch, chunk, embed, and index repository into ChromaDB',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Repository indexed' } },
      },
    },
    '/chat/ask': {
      post: {
        tags: ['Chat'],
        summary: 'Ask a natural-language question using RAG',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['repositoryId', 'question'],
                properties: {
                  repositoryId: { type: 'string' },
                  question: { type: 'string' },
                  chatId: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Answer with source references' } },
      },
    },
    '/chat/history': {
      get: {
        tags: ['Chat'],
        summary: 'List all chat sessions for the current user',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Chat list' } },
      },
    },
    '/chat/history/{repositoryId}': {
      get: {
        tags: ['Chat'],
        summary: 'Get chat history, messages, and source references for a repository',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'repositoryId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Repository chat history' } },
      },
    },
  },
};

module.exports = swaggerSpec;
