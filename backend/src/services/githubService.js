const axios = require('axios');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function createGitHubClient() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'CodeAtlas-RAG-Assistant',
  };
  if (env.githubToken) {
    headers.Authorization = `Bearer ${env.githubToken}`;
  }
  return axios.create({
    baseURL: 'https://api.github.com',
    timeout: 15000,
    headers,
  });
}

function mapGitHubError(error, contextMessage) {
  const status = error.response?.status;
  if (status === 404) {
    return new AppError(`${contextMessage}: repository or branch not found.`, 404);
  }
  if (status === 403 || status === 429) {
    return new AppError(
      'GitHub API rate limit exceeded. Configure GITHUB_TOKEN or retry later.',
      429
    );
  }
  return new AppError(`${contextMessage}: ${error.message}`, 502);
}

/**
 * Fetch repository metadata from GitHub REST API.
 */
async function fetchRepoMetadata(owner, repoName) {
  const client = createGitHubClient();
  try {
    const { data } = await client.get(`/repos/${owner}/${repoName}`);
    return {
      owner: data.owner?.login || owner,
      repositoryName: data.name || repoName,
      slug: data.full_name || `${owner}/${repoName}`,
      description: data.description || '',
      defaultBranch: data.default_branch || 'main',
      primaryLanguage: data.language || 'Unknown',
      isPrivate: Boolean(data.private),
    };
  } catch (error) {
    throw mapGitHubError(error, 'Failed to fetch GitHub repository metadata');
  }
}

/**
 * Fetch recursive git tree for a repository branch.
 */
async function fetchRepoTree(owner, repoName, branch) {
  const client = createGitHubClient();
  try {
    const { data } = await client.get(
      `/repos/${owner}/${repoName}/git/trees/${encodeURIComponent(branch)}?recursive=1`
    );
    return Array.isArray(data.tree) ? data.tree : [];
  } catch (error) {
    throw mapGitHubError(error, 'Failed to fetch repository file tree');
  }
}

/**
 * Fetch raw UTF-8 text content of a single file blob/content path.
 */
async function fetchFileContent(owner, repoName, filePath, branch) {
  const client = createGitHubClient();
  try {
    const encodedPath = filePath
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
    const { data } = await client.get(
      `/repos/${owner}/${repoName}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`
    );
    if (!data || !data.content) return '';
    return Buffer.from(data.content, 'base64').toString('utf8');
  } catch (error) {
    throw mapGitHubError(error, `Failed to fetch file ${filePath}`);
  }
}

module.exports = {
  fetchRepoMetadata,
  fetchRepoTree,
  fetchFileContent,
};
