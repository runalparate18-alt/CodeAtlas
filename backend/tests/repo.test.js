const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_jest';

jest.mock('../src/models/User');
jest.mock('../src/models/Repository');
jest.mock('../src/services/githubService');
jest.mock('../src/services/ragService');

const User = require('../src/models/User');
const Repository = require('../src/models/Repository');
const githubService = require('../src/services/githubService');
const ragService = require('../src/services/ragService');
const AppError = require('../src/utils/AppError');
const app = require('../src/app');

describe('Repositories API', () => {
  const token = jwt.sign({ sub: 'user-1' }, process.env.JWT_SECRET);

  beforeEach(() => {
    jest.clearAllMocks();
    User.findById.mockResolvedValue({
      _id: 'user-1',
      name: 'Elena Rostova',
      email: 'elena@codeatlas.dev',
    });
  });

  test('6. Invalid GitHub URLs are rejected with 400', async () => {
    const res = await request(app)
      .post('/api/repositories')
      .set('Authorization', `Bearer ${token}`)
      .send({ githubUrl: 'https://evil.example.com/owner/repo' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('7. Repository records are scoped to their owner', async () => {
    Repository.findOne.mockResolvedValue(null);

    const res = await request(app)
      .get('/api/repositories/repo-belonging-to-other-user')
      .set('Authorization', `Bearer ${token}`);

    expect(Repository.findOne).toHaveBeenCalledWith({
      _id: 'repo-belonging-to-other-user',
      userId: 'user-1',
    });
    expect(res.status).toBe(404);
  });

  test('10 & 15. External GitHub API or indexing failures return useful error response', async () => {
    Repository.findOne.mockResolvedValue(null);
    githubService.fetchRepoMetadata.mockRejectedValue(
      new AppError('GitHub API rate limit exceeded.', 429)
    );

    const res = await request(app)
      .post('/api/repositories')
      .set('Authorization', `Bearer ${token}`)
      .send({ githubUrl: 'https://github.com/vercel/next.js' });

    expect(res.status).toBe(429);
    expect(res.body.message).toMatch(/rate limit/i);

    Repository.findOne.mockResolvedValue({ _id: 'repo-1', userId: 'user-1' });
    ragService.indexRepository.mockRejectedValue(
      new AppError('Embedding generation failed: quota exceeded', 502)
    );

    const idxRes = await request(app)
      .post('/api/repositories/repo-1/index')
      .set('Authorization', `Bearer ${token}`);

    expect(idxRes.status).toBe(502);
    expect(idxRes.body.message).toMatch(/Embedding generation failed/i);
  });
});
