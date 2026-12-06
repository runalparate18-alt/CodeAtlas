const path = require('path');

const SUPPORTED_EXTENSIONS = new Set([
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.mjs',
  '.cjs',
  '.py',
  '.java',
  '.go',
  '.rs',
  '.cpp',
  '.c',
  '.h',
  '.cs',
  '.rb',
  '.php',
  '.md',
  '.json',
  '.yaml',
  '.yml',
]);

const IGNORED_SEGMENTS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'out',
  '.next',
  'coverage',
  'vendor',
  '__pycache__',
  '.venv',
  'venv',
]);

const IGNORED_FILES = new Set([
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'poetry.lock',
  'cargo.lock',
]);

const MAX_FILE_BYTES = 100 * 1024; // 100 KB per file
const MAX_FILES_PER_REPO = 150;
const DEFAULT_CHUNK_LINES = 60;
const DEFAULT_OVERLAP_LINES = 10;

function detectLanguage(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    '.js': 'javascript',
    '.jsx': 'javascript',
    '.mjs': 'javascript',
    '.cjs': 'javascript',
    '.ts': 'typescript',
    '.tsx': 'typescript',
    '.py': 'python',
    '.java': 'java',
    '.go': 'go',
    '.rs': 'rust',
    '.cpp': 'cpp',
    '.c': 'c',
    '.h': 'c',
    '.cs': 'csharp',
    '.rb': 'ruby',
    '.php': 'php',
    '.md': 'markdown',
    '.json': 'json',
    '.yaml': 'yaml',
    '.yml': 'yaml',
  };
  return map[ext] || 'text';
}

function isSupportedTreeItem(item) {
  if (!item || item.type !== 'blob' || !item.path) return false;
  if (typeof item.size === 'number' && item.size > MAX_FILE_BYTES) return false;

  const segments = item.path.split('/');
  if (segments.some((seg) => IGNORED_SEGMENTS.has(seg))) return false;

  const baseName = segments[segments.length - 1].toLowerCase();
  if (IGNORED_FILES.has(baseName)) return false;

  const ext = path.extname(baseName);
  return SUPPORTED_EXTENSIONS.has(ext);
}

function filterSupportedFiles(treeItems, maxFiles = MAX_FILES_PER_REPO) {
  return treeItems.filter(isSupportedTreeItem).slice(0, maxFiles);
}

/**
 * Split a source file into line-aware overlapping chunks with metadata.
 */
function chunkFileContent({
  repositoryId,
  filePath,
  content,
  chunkLines = DEFAULT_CHUNK_LINES,
  overlapLines = DEFAULT_OVERLAP_LINES,
}) {
  if (!content || !content.trim()) return [];

  const lines = content.split(/\r?\n/);
  const language = detectLanguage(filePath);
  const chunks = [];
  const step = Math.max(1, chunkLines - overlapLines);

  let chunkIndex = 0;
  for (let start = 0; start < lines.length; start += step) {
    const end = Math.min(lines.length, start + chunkLines);
    const sliceText = lines.slice(start, end).join('\n').trim();

    if (sliceText) {
      chunks.push({
        chunkId: `${repositoryId}:${filePath}:${chunkIndex}`,
        text: sliceText,
        metadata: {
          chunkId: `${repositoryId}:${filePath}:${chunkIndex}`,
          repositoryId: String(repositoryId),
          filePath,
          language,
          chunkIndex,
          startLine: start + 1,
          endLine: end,
        },
      });
      chunkIndex += 1;
    }

    if (end >= lines.length) break;
  }

  return chunks;
}

module.exports = {
  SUPPORTED_EXTENSIONS,
  MAX_FILE_BYTES,
  MAX_FILES_PER_REPO,
  detectLanguage,
  isSupportedTreeItem,
  filterSupportedFiles,
  chunkFileContent,
};
