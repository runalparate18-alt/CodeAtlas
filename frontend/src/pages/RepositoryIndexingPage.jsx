import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { formatRepoStatus, useApp } from '../context/AppContext';

export function RepositoryIndexingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { repositories, activeRepoId, setActiveRepoId, startIndexing } = useApp();

  const targetId = location.state?.repoId || activeRepoId || repositories[0]?._id;
  const activeRepo =
    repositories.find((r) => r._id === targetId) || repositories[0] || null;

  const [indexingBusy, setIndexingBusy] = useState(false);
  const [indexError, setIndexError] = useState('');
  const autoTriggeredRef = useRef(false);

  const handleStartIndexing = async (repoId) => {
    if (!repoId || indexingBusy) return;
    setIndexingBusy(true);
    setIndexError('');
    try {
      await startIndexing(repoId);
    } catch (err) {
      setIndexError(err.message || 'Repository indexing failed.');
    } finally {
      setIndexingBusy(false);
    }
  };

  useEffect(() => {
    if (
      location.state?.autoStart &&
      activeRepo &&
      activeRepo.status === 'pending' &&
      !autoTriggeredRef.current
    ) {
      autoTriggeredRef.current = true;
      handleStartIndexing(activeRepo._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, activeRepo?._id]);

  if (!activeRepo) {
    return (
      <AppShell>
        <main className="flex-1 min-w-0">
          <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-xl">
            <Card className="text-center py-gutter-xl flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-outline text-headline-md"
                aria-hidden="true"
              >
                folder_off
              </span>
              <h1 className="font-headline text-headline-sm text-on-surface">
                No repository selected
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Add a GitHub repository first to view or start indexing.
              </p>
              <Link
                to="/repositories/add"
                className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
              >
                Add Repository
              </Link>
            </Card>
          </div>
        </main>
      </AppShell>
    );
  }

  const statusLabel = formatRepoStatus(
    indexingBusy ? 'indexing' : activeRepo.status
  );
  const progressPct =
    activeRepo.status === 'completed'
      ? 100
      : indexingBusy || activeRepo.status === 'indexing'
        ? 55
        : 0;

  return (
    <AppShell>
      <main className="flex-1 min-w-0">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
          {/* Contextual Header */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-gutter-xs text-on-surface-variant hover:text-on-surface self-start font-label text-label-md"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back to Dashboard</span>
              </Link>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 className="font-mono text-headline-md text-on-surface">
                  {activeRepo.slug}
                </h1>
                <Badge status={statusLabel} />
              </div>
              <a
                href={activeRepo.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-primary hover:underline self-start"
              >
                <span>{activeRepo.githubUrl}</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm self-start sm:self-auto">
              <Button
                variant="secondary"
                disabled={indexingBusy}
                onClick={() => handleStartIndexing(activeRepo._id)}
              >
                <span
                  className={`material-symbols-outlined text-title-md ${
                    indexingBusy ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                >
                  {indexingBusy ? 'progress_activity' : 'refresh'}
                </span>
                <span>
                  {indexingBusy
                    ? 'Indexing...'
                    : activeRepo.status === 'completed'
                      ? 'Re-index'
                      : 'Start Indexing'}
                </span>
              </Button>

              {activeRepo.status === 'completed' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setActiveRepoId(activeRepo._id);
                    navigate('/chat');
                  }}
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    smart_toy
                  </span>
                  <span>Open AI Chat</span>
                </Button>
              )}
            </div>
          </header>

          {/* Repository Switcher if multiple repos exist */}
          {repositories.length > 1 && (
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <span className="font-label text-label-sm text-outline mr-gutter-xs">
                Switch repository:
              </span>
              {repositories.map((repo) => (
                <button
                  key={repo._id}
                  type="button"
                  onClick={() => setActiveRepoId(repo._id)}
                  className={`px-gutter-sm py-gutter-xs rounded font-mono text-mono-sm border transition-colors cursor-pointer ${
                    repo._id === activeRepo._id
                      ? 'bg-surface-container-high border-primary/50 text-on-surface'
                      : 'bg-surface-container-low border-outline-variant/50 text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {repo.slug}
                </button>
              ))}
            </div>
          )}

          {/* Indexing Progress & Metrics Card */}
          <section className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {indexingBusy
                    ? 'Fetching files, generating Gemini embeddings, and storing in ChromaDB...'
                    : activeRepo.status === 'completed'
                      ? 'Repository indexed and ready for RAG queries'
                      : activeRepo.status === 'failed'
                        ? 'Indexing failed'
                        : 'Ready to index repository'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Branch: <span className="font-mono">{activeRepo.defaultBranch}</span> •
                  Language: <span className="font-mono">{activeRepo.primaryLanguage}</span>
                </p>
              </div>
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  {progressPct}%
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  ({activeRepo.indexedFiles || 0} / {activeRepo.totalFiles || 0} files •{' '}
                  {activeRepo.totalChunks || 0} chunks)
                </span>
              </div>
            </div>

            <div
              className="w-full h-2.5 rounded-full bg-surface-container-lowest overflow-hidden border border-outline-variant/40"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  activeRepo.status === 'failed'
                    ? 'bg-error'
                    : activeRepo.status === 'completed'
                      ? 'bg-success'
                      : 'bg-primary-container'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {(indexError || activeRepo.errorMessage) && (
              <div
                role="alert"
                className="rounded bg-error-container/80 border border-error/40 px-gutter-md py-gutter-sm font-body text-body-sm text-on-error-container"
              >
                {indexError || activeRepo.errorMessage}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm pt-gutter-sm border-t border-outline-variant/40">
              <div
                className={`bg-surface-container-low rounded p-gutter-sm flex items-center justify-between border ${
                  activeRepo.status === 'pending'
                    ? 'border-warning/60'
                    : 'border-outline-variant/40'
                }`}
              >
                <span className="font-label text-label-sm text-on-surface-variant">
                  1. Queued
                </span>
                <Badge status="Pending" showDot={false} />
              </div>
              <div
                className={`bg-surface-container-low rounded p-gutter-sm flex items-center justify-between border ${
                  indexingBusy || activeRepo.status === 'indexing'
                    ? 'border-secondary/60'
                    : 'border-outline-variant/40'
                }`}
              >
                <span className="font-label text-label-sm text-on-surface-variant">
                  2. Active
                </span>
                <Badge status="Indexing" showDot={false} />
              </div>
              <div
                className={`bg-surface-container-low rounded p-gutter-sm flex items-center justify-between border ${
                  activeRepo.status === 'completed'
                    ? 'border-success/60'
                    : 'border-outline-variant/40'
                }`}
              >
                <span className="font-label text-label-sm text-on-surface-variant">
                  3. Ready
                </span>
                <Badge status="Completed" showDot={false} />
              </div>
              <div
                className={`bg-surface-container-low rounded p-gutter-sm flex items-center justify-between border ${
                  activeRepo.status === 'failed'
                    ? 'border-error/60'
                    : 'border-outline-variant/40'
                }`}
              >
                <span className="font-label text-label-sm text-on-surface-variant">
                  4. Error
                </span>
                <Badge status="Failed" showDot={false} />
              </div>
            </div>
          </section>
        </div>
      </main>
    </AppShell>
  );
}
