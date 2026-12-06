const {
  filterSupportedFiles,
  chunkFileContent,
} = require('../src/services/codeProcessor');
const { parseGitHubUrl } = require('../src/utils/urlParser');

describe('Code Processing & URL Parsing', () => {
  test('8. Unsupported files and ignored directories are excluded from indexing', () => {
    const tree = [
      { type: 'blob', path: 'src/index.js', size: 1024 },
      { type: 'blob', path: 'node_modules/express/index.js', size: 1024 },
      { type: 'blob', path: 'dist/bundle.js', size: 1024 },
      { type: 'blob', path: 'assets/logo.png', size: 2048 },
      { type: 'blob', path: 'package-lock.json', size: 5000 },
      { type: 'blob', path: 'src/huge.ts', size: 500 * 1024 },
      { type: 'blob', path: 'README.md', size: 500 },
    ];

    const filtered = filterSupportedFiles(tree);
    expect(filtered.map((f) => f.path)).toEqual(['src/index.js', 'README.md']);
  });

  test('9. Code chunking preserves file-path, language, and line metadata', () => {
    const lines = Array.from({ length: 80 }, (_, i) => `const line${i + 1} = ${i + 1};`);
    const chunks = chunkFileContent({
      repositoryId: 'repo-123',
      filePath: 'src/utils/helper.ts',
      content: lines.join('\n'),
      chunkLines: 50,
      overlapLines: 10,
    });

    expect(chunks.length).toBe(2);
    expect(chunks[0].metadata).toMatchObject({
      repositoryId: 'repo-123',
      filePath: 'src/utils/helper.ts',
      language: 'typescript',
      chunkIndex: 0,
      startLine: 1,
      endLine: 50,
    });
    expect(chunks[1].metadata.startLine).toBe(41);
  });

  test('GitHub URL parser validates valid URLs and rejects invalid ones', () => {
    expect(parseGitHubUrl('https://github.com/vercel/next.js')).toMatchObject({
      owner: 'vercel',
      repositoryName: 'next.js',
      slug: 'vercel/next.js',
    });
    expect(parseGitHubUrl('https://gitlab.com/user/repo')).toBeNull();
    expect(parseGitHubUrl('not-a-url')).toBeNull();
  });
});
