const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_jest';

jest.mock('../src/models/User');
jest.mock('../src/models/Repository');
jest.mock('../src/models/Chat');
jest.mock('../src/models/Message');
jest.mock('../src/models/SourceReference');
jest.mock('../src/services/embeddingService');
jest.mock('../src/services/vectorService');
jest.mock('../src/config/gemini');

const User = require('../src/models/User');
const Repository = require('../src/models/Repository');
const Chat = require('../src/models/Chat');
const Message = require('../src/models/Message');
const SourceReference = require('../src/models/SourceReference');
const embeddingService = require('../src/services/embeddingService');
const vectorService = require('../src/services/vectorService');
const { getGeminiClient } = require('../src/config/gemini');
const app = require('../src/app');

describe('RAG Chat & History API', () => {
  const token = jwt.sign({ sub: 'user-1' }, process.env.JWT_SECRET);

  beforeEach(() => {
    jest.clearAllMocks();
    User.findById.mockResolvedValue({
      _id: 'user-1',
      name: 'Elena Rostova',
      email: 'elena@codeatlas.dev',
    });
  });

  test('11 & 12. Retrieval is restricted to selected repository and returns source references', async () => {
    Repository.findOne.mockResolvedValue({
      _id: 'repo-1',
      userId: 'user-1',
      slug: 'vercel/next.js',
      status: 'completed',
    });
    Chat.create.mockResolvedValue({
      _id: 'chat-1',
      save: jest.fn().mockResolvedValue(true),
    });
    embeddingService.embedQuery.mockResolvedValue([0.1, 0.2, 0.3]);
    vectorService.queryRepositoryChunks.mockResolvedValue([
      {
        text: 'export function verifyAuth() { return true; }',
        metadata: {
          chunkId: 'repo-1:src/auth.ts:0',
          repositoryId: 'repo-1',
          filePath: 'src/auth.ts',
          language: 'typescript',
          chunkIndex: 0,
          startLine: 10,
          endLine: 15,
        },
        score: 0.91,
      },
    ]);
    getGeminiClient.mockReturnValue({
      models: {
        generateContent: jest.fn().mockResolvedValue({
          text: 'Authentication is handled in src/auth.ts via verifyAuth().',
        }),
      },
    });
    Message.create
      .mockResolvedValueOnce({ _id: 'msg-u', role: 'user', content: 'How does auth work?' })
      .mockResolvedValueOnce({
        _id: 'msg-a',
        role: 'assistant',
        content: 'Authentication is handled in src/auth.ts via verifyAuth().',
      });
    SourceReference.insertMany.mockResolvedValue([
      { _id: 'src-1', filePath: 'src/auth.ts', startLine: 10, endLine: 15 },
    ]);

    const res = await request(app)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({ repositoryId: 'repo-1', question: 'How does auth work?' });

    expect(res.status).toBe(200);
    expect(vectorService.queryRepositoryChunks).toHaveBeenCalledWith(
      expect.objectContaining({ repositoryId: 'repo-1' })
    );
    expect(res.body.data.sources).toHaveLength(1);
    expect(res.body.data.sources[0].filePath).toBe('src/auth.ts');
  });

  test('13. Chat history is saved and retrieved for the correct user', async () => {
    Repository.findOne.mockResolvedValue({ _id: 'repo-1', userId: 'user-1', slug: 'vercel/next.js' });
    Chat.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([{ _id: 'chat-1', title: 'How does auth work?' }]),
    });
    Message.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([
        {
          _id: 'msg-a',
          role: 'assistant',
          content: 'Handled in src/auth.ts',
          toObject() {
            return { _id: this._id, role: this.role, content: this.content };
          },
        },
      ]),
    });
    SourceReference.find.mockResolvedValue([
      { _id: 'src-1', messageId: 'msg-a', filePath: 'src/auth.ts' },
    ]);

    const res = await request(app)
      .get('/api/chat/history/repo-1')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Repository.findOne).toHaveBeenCalledWith({ _id: 'repo-1', userId: 'user-1' });
    expect(res.body.data.messages[0].sources[0].filePath).toBe('src/auth.ts');
  });

  test('14. Empty questions are rejected safely with 400', async () => {
    const res = await request(app)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({ repositoryId: 'repo-1', question: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
