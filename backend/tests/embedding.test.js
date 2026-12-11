process.env.NODE_ENV = 'test';
process.env.GEMINI_API_KEY = 'test-key';

jest.mock('../src/config/gemini');
jest.mock('../src/services/vectorService');
jest.mock('../src/services/githubService');

const { getGeminiClient } = require('../src/config/gemini');
const {
  embedTexts,
  isRetryableError,
  parseRetryDelayMs,
} = require('../src/services/embeddingService');
const vectorService = require('../src/services/vectorService');
const githubService = require('../src/services/githubService');
const ragService = require('../src/services/ragService');

describe('Embedding Service Rate-Limit & Batching', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('detects HTTP 429 and 503 as retryable and extracts retryDelay', () => {
    const err429 = new Error(
      '{"error":{"code":429,"status":"RESOURCE_EXHAUSTED","details":[{"retryDelay":"12s"}]}}'
    );
    expect(isRetryableError(err429)).toBe(true);
    expect(parseRetryDelayMs(err429)).toBe(12000);

    const err400 = Object.assign(new Error('Bad request'), { status: 400 });
    expect(isRetryableError(err400)).toBe(false);
  });

  test('processes chunks in batches with inter-batch delays', async () => {
    const embedContent = jest.fn().mockResolvedValue({
      embedding: { values: new Array(3072).fill(0.1) },
    });
    getGeminiClient.mockReturnValue({ models: { embedContent } });
    const sleep = jest.fn().mockResolvedValue();

    const vectors = await embedTexts(['c1', 'c2', 'c3', 'c4', 'c5'], {
      batchSize: 2,
      batchDelayMs: 500,
      sleep,
    });

    expect(vectors).toHaveLength(5);
    expect(vectors[0]).toHaveLength(3072);
    expect(embedContent).toHaveBeenCalledTimes(5);
    // 5 items with batchSize 2 -> 3 batches -> 2 inter-batch delays
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(500);
  });

  test('retries on HTTP 429 using retryDelay and succeeds', async () => {
    const err429 = Object.assign(
      new Error('HTTP 429 RESOURCE_EXHAUSTED "retryDelay":"3s"'),
      { status: 429 }
    );
    const embedContent = jest
      .fn()
      .mockRejectedValueOnce(err429)
      .mockResolvedValueOnce({
        embedding: { values: [0.5, 0.6] },
      });

    getGeminiClient.mockReturnValue({ models: { embedContent } });
    const sleep = jest.fn().mockResolvedValue();

    const vectors = await embedTexts(['chunk-a'], {
      batchSize: 1,
      batchDelayMs: 0,
      baseRetryDelayMs: 1000,
      maxRetries: 3,
      sleep,
    });

    expect(vectors).toEqual([[0.5, 0.6]]);
    expect(embedContent).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(3000);
  });

  test('does not retry permanent errors and stops after maxRetries on 429', async () => {
    const err401 = Object.assign(new Error('Unauthorized'), { status: 401 });
    const embedContent401 = jest.fn().mockRejectedValue(err401);
    getGeminiClient.mockReturnValue({ models: { embedContent: embedContent401 } });
    const sleep = jest.fn().mockResolvedValue();

    await expect(
      embedTexts(['chunk-a'], { maxRetries: 3, sleep })
    ).rejects.toThrow(/Embedding generation failed/i);
    expect(embedContent401).toHaveBeenCalledTimes(1);

    const err429 = Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 });
    const embedContent429 = jest.fn().mockRejectedValue(err429);
    getGeminiClient.mockReturnValue({ models: { embedContent: embedContent429 } });

    await expect(
      embedTexts(['chunk-a'], { maxRetries: 2, baseRetryDelayMs: 100, sleep })
    ).rejects.toThrow(/rate limit exceeded/i);
    expect(embedContent429).toHaveBeenCalledTimes(3); // initial + 2 retries
  });

  test('upsert uses deterministic chunkIds to prevent duplicate ChromaDB records on resume', async () => {
    const repo = {
      _id: 'repo-1',
      owner: 'expressjs',
      repositoryName: 'cors',
      defaultBranch: 'master',
      status: 'failed',
      save: jest.fn().mockResolvedValue(true),
    };

    githubService.fetchRepoTree.mockResolvedValue([
      { type: 'blob', path: 'index.js', size: 100 },
    ]);
    githubService.fetchFileContent.mockResolvedValue('module.exports = function cors() {};');
    getGeminiClient.mockReturnValue({
      models: {
        embedContent: jest.fn().mockResolvedValue({
          embedding: { values: [0.1, 0.2] },
        }),
      },
    });
    vectorService.upsertChunks.mockResolvedValue();

    await ragService.indexRepository(repo);

    expect(vectorService.deleteRepositoryChunks).not.toHaveBeenCalled();
    expect(vectorService.upsertChunks).toHaveBeenCalledWith(
      [expect.objectContaining({ chunkId: 'repo-1:index.js:0' })],
      [[0.1, 0.2]]
    );
    expect(repo.status).toBe('completed');
  });
});
