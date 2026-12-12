process.env.NODE_ENV = 'test';
process.env.ZILLIZ_URI = 'https://mock-cluster.vectordb.zillizcloud.com';
process.env.ZILLIZ_TOKEN = 'mock-zilliz-token';
process.env.ZILLIZ_COLLECTION = 'codeatlas_chunks';

jest.mock('../src/config/zilliz');

const { getZillizClient } = require('../src/config/zilliz');
const vectorService = require('../src/services/vectorService');

describe('Zilliz Vector Service', () => {
  const mockUpsert = jest.fn();
  const mockSearch = jest.fn();
  const mockDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    getZillizClient.mockReturnValue({
      upsert: mockUpsert,
      search: mockSearch,
      delete: mockDelete,
    });
  });

  test('upserts chunks with exact Zilliz schema fields and 3072-dim vectors', async () => {
    mockUpsert.mockResolvedValue({ status: { error_code: 'Success' } });

    const vec = new Array(3072).fill(0.01);
    await vectorService.upsertChunks(
      [
        {
          chunkId: 'repo-1:src/auth.js:0',
          text: 'function login() {}',
          metadata: {
            chunkId: 'repo-1:src/auth.js:0',
            repositoryId: 'repo-1',
            filePath: 'src/auth.js',
            language: 'javascript',
            chunkIndex: 0,
            startLine: 1,
            endLine: 10,
          },
        },
      ],
      [vec]
    );

    expect(mockUpsert).toHaveBeenCalledWith({
      collection_name: 'codeatlas_chunks',
      data: [
        {
          chunkId: 'repo-1:src/auth.js:0',
          vector: vec,
          text: 'function login() {}',
          repositoryId: 'repo-1',
          filePath: 'src/auth.js',
          language: 'javascript',
          chunkIndex: 0,
          startLine: 1,
          endLine: 10,
        },
      ],
    });
  });

  test('searches with repositoryId filter and maps results to RAG format', async () => {
    mockSearch.mockResolvedValue({
      results: [
        {
          chunkId: 'repo-1:src/auth.js:0',
          repositoryId: 'repo-1',
          filePath: 'src/auth.js',
          language: 'javascript',
          chunkIndex: 0,
          startLine: 1,
          endLine: 10,
          text: 'function login() {}',
          score: 0.912345,
        },
      ],
    });

    const queryVec = new Array(3072).fill(0.02);
    const hits = await vectorService.queryRepositoryChunks({
      repositoryId: 'repo-1',
      queryEmbedding: queryVec,
      topK: 5,
    });

    expect(mockSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        collection_name: 'codeatlas_chunks',
        data: [queryVec],
        limit: 5,
        filter: 'repositoryId == "repo-1"',
      })
    );
    expect(hits).toEqual([
      {
        text: 'function login() {}',
        metadata: {
          chunkId: 'repo-1:src/auth.js:0',
          repositoryId: 'repo-1',
          filePath: 'src/auth.js',
          language: 'javascript',
          chunkIndex: 0,
          startLine: 1,
          endLine: 10,
        },
        score: 0.9123,
      },
    ]);
  });

  test('deletes chunks scoped by repositoryId', async () => {
    mockDelete.mockResolvedValue({ status: { error_code: 'Success' } });
    await vectorService.deleteRepositoryChunks('repo-1');
    expect(mockDelete).toHaveBeenCalledWith({
      collection_name: 'codeatlas_chunks',
      filter: 'repositoryId == "repo-1"',
    });
  });
});
