/**
 * Validate and extract owner and repositoryName from a public GitHub URL.
 * Rejects non-GitHub hosts, extra path segments, or malformed URLs.
 */
function parseGitHubUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return null;
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'www.github.com') {
    return null;
  }

  const segments = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/');
  if (segments.length !== 2) {
    return null;
  }

  const owner = segments[0];
  const repositoryName = segments[1].replace(/\.git$/i, '');
  const validSlug = /^[A-Za-z0-9_.-]+$/;

  if (!validSlug.test(owner) || !validSlug.test(repositoryName)) {
    return null;
  }

  return {
    owner,
    repositoryName,
    slug: `${owner}/${repositoryName}`,
    githubUrl: `https://github.com/${owner}/${repositoryName}`,
  };
}

module.exports = { parseGitHubUrl };
