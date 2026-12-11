import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { useApp } from '../context/AppContext';

function parseGitHubUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: false, error: 'GitHub repository URL is required.' };
  const match = trimmed.match(
    /^https?:\/\/(www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(\.git|\/)?$/i
  );
  if (!match) {
    return {
      valid: false,
      error: 'Enter a valid public GitHub URL (e.g., https://github.com/owner/repo).',
    };
  }
  return {
    valid: true,
    owner: match[2],
    name: match[3],
    slug: `${match[2]}/${match[3]}`,
    cleanUrl: `https://github.com/${match[2]}/${match[3]}`,
  };
}

export function AddRepositoryPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addRepository } = useApp();

  const initialUrl = location.state?.prefillUrl || '';
  const [url, setUrl] = useState(initialUrl);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const parsed = useMemo(() => parseGitHubUrl(url), [url]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setApiError('');
    if (!parsed.valid) return;

    setSubmitting(true);
    try {
      const repo = await addRepository(parsed.cleanUrl);
      navigate('/repositories/indexing', {
        state: { repoId: repo._id, autoStart: true },
      });
    } catch (err) {
      setApiError(err.message || 'Failed to add repository.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <main className="flex-1 min-w-0">
        <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
          <header className="flex flex-col gap-gutter-sm">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-gutter-xs text-on-surface-variant hover:text-on-surface self-start font-label text-label-md"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Add Repository
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Connect a public GitHub repository to parse its source files, generate
              embeddings, and enable AI Q&amp;A.
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* URL Form & Validation State */}
            <section className="lg:col-span-7 bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
                {apiError && (
                  <div
                    role="alert"
                    className="rounded bg-error-container/80 border border-error/40 px-gutter-md py-gutter-sm font-body text-body-sm text-on-error-container"
                  >
                    {apiError}
                  </div>
                )}

                <InputField
                  label="GitHub Repository URL"
                  icon="link"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://github.com/expressjs/cors"
                  inputClassName="font-mono text-mono-md"
                  error={
                    !parsed.valid && (submitted || url.trim().length > 0)
                      ? parsed.error
                      : undefined
                  }
                  successText={
                    parsed.valid
                      ? 'Valid GitHub repository URL format.'
                      : undefined
                  }
                />

                {parsed.valid && (
                  <div className="bg-surface-container-low border border-outline-variant/60 rounded p-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span
                          className="material-symbols-outlined text-primary text-title-md shrink-0"
                          aria-hidden="true"
                        >
                          verified
                        </span>
                        <span className="font-mono text-mono-md text-on-surface font-medium truncate">
                          {parsed.slug}
                        </span>
                      </div>
                      <Badge status="Public" showDot={false} />
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      GitHub metadata, default branch, and eligible files will be fetched
                      from GitHub when you add this repository.
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change font-label text-label-lg"
                  >
                    Cancel
                  </Link>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={submitting}
                    className="px-gutter-lg"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      add
                    </span>
                    <span>{submitting ? 'Adding...' : 'Add Repository'}</span>
                  </Button>
                </div>
              </form>
            </section>

            {/* How Ingestion Works */}
            <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-sm text-on-surface">
                How ingestion works
              </h2>
              <ol className="flex flex-col gap-gutter-md">
                <li className="flex items-start gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-primary text-title-md shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    link
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-title text-title-md text-on-surface">
                      Paste a GitHub URL
                    </span>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Enter any public GitHub repository URL.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-secondary text-title-md shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    fact_check
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-title text-title-md text-on-surface">
                      Automatic filtering
                    </span>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      CodeAtlas excludes dependencies, lockfiles, build output, and
                      oversized files automatically.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-success text-title-md shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    memory
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-title text-title-md text-on-surface">
                      Index &amp; query
                    </span>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Source files are chunked, embedded with Gemini, and stored in
                      ChromaDB for grounded RAG Q&amp;A.
                    </p>
                  </div>
                </li>
              </ol>
            </aside>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
