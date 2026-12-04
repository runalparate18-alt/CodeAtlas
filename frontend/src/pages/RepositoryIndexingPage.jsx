import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

export function RepositoryIndexingPage() {
  const { repositories } = useApp();
  const activeRepo =
    repositories.find((r) => r.status === 'Indexing') || repositories[2] || repositories[0];

  const [progress, setProgress] = useState(68);
  const [retryState, setRetryState] = useState('failed'); // 'failed' | 'retrying' | 'completed'

  const totalFiles = activeRepo?.totalFiles || 1248;
  const processedFiles = Math.round((progress / 100) * totalFiles);
  const currentStatus = progress >= 100 ? 'Completed' : 'Indexing';

  const handleSimulateAdvance = () => {
    setProgress((prev) => (prev >= 100 ? 68 : Math.min(100, prev + 16)));
  };

  const handleRetryFailed = () => {
    setRetryState('retrying');
    setTimeout(() => {
      setRetryState('completed');
    }, 800);
  };

  return (
    <AppShell>
      <main className="flex-1 min-w-0">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
          {/* Contextual Header */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <Link
                to="/repositories/add"
                className="inline-flex items-center gap-gutter-xs text-on-surface-variant hover:text-on-surface self-start font-label text-label-md"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back to Add Repository</span>
              </Link>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 className="font-mono text-headline-md text-on-surface">
                  {activeRepo.slug}
                </h1>
                <Badge status={currentStatus} />
              </div>
              <a
                href={activeRepo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-primary hover:underline self-start"
              >
                <span>{activeRepo.url}</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm self-start sm:self-auto">
              <button
                type="button"
                onClick={handleSimulateAdvance}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer font-label text-label-md"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  play_arrow
                </span>
                <span>{progress >= 100 ? 'Reset Demo' : 'Simulate Step'}</span>
              </button>

              <Link
                to="/chat"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-container-highest transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  smart_toy
                </span>
                <span className="font-label text-label-lg">Open AI Chat</span>
              </Link>
            </div>
          </header>

          {/* Active Indexing Progress Card */}
          <section className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {progress >= 100 ? 'Indexing complete' : 'Embedding source files'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Parsing {activeRepo.language} ASTs and generating 1536-dim vector chunks.
                </p>
              </div>
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  {progress}%
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  ({processedFiles.toLocaleString()} / {totalFiles.toLocaleString()} files)
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div
              className="w-full h-2.5 rounded-full bg-surface-container-lowest overflow-hidden border border-outline-variant/40"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-primary-container rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* 4 Status Badges Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm pt-gutter-sm border-t border-outline-variant/40">
              <div className="bg-surface-container-low rounded p-gutter-sm flex items-center justify-between border border-outline-variant/40">
                <span className="font-label text-label-sm text-on-surface-variant">
                  1. Queued
                </span>
                <Badge status="Pending" showDot={false} />
              </div>
              <div className="bg-surface-container-low rounded p-gutter-sm flex items-center justify-between border border-secondary/60">
                <span className="font-label text-label-sm text-on-surface">2. Active</span>
                <Badge status="Indexing" showDot={false} />
              </div>
              <div className="bg-surface-container-low rounded p-gutter-sm flex items-center justify-between border border-outline-variant/40">
                <span className="font-label text-label-sm text-on-surface-variant">
                  3. Ready
                </span>
                <Badge status="Completed" showDot={false} />
              </div>
              <div className="bg-surface-container-low rounded p-gutter-sm flex items-center justify-between border border-outline-variant/40">
                <span className="font-label text-label-sm text-on-surface-variant">
                  4. Error
                </span>
                <Badge status="Failed" showDot={false} />
              </div>
            </div>
          </section>

          {/* Success & Error State Reference Cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
            <article className="bg-surface-container border border-success/40 rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm text-success">
                    <span
                      className="material-symbols-outlined text-headline-sm"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">
                      Success State — Completed
                    </h3>
                  </div>
                  <Badge status="Completed" showDot={false} />
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  <code className="font-mono text-mono-sm text-on-surface">
                    prisma/prisma
                  </code>{' '}
                  finished indexing all <span className="tabular-nums">2,140 / 2,140</span>{' '}
                  files in 42 seconds. Vector index is ready for RAG queries.
                </p>
              </div>
              <Link
                to="/chat"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-success hover:underline self-start"
              >
                <span>Start asking questions</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </article>

            <article
              className={`bg-surface-container border rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md h-full ${
                retryState === 'completed' ? 'border-success/40' : 'border-error/40'
              }`}
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div
                    className={`flex items-center gap-gutter-sm ${
                      retryState === 'completed' ? 'text-success' : 'text-error'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-headline-sm"
                      aria-hidden="true"
                    >
                      {retryState === 'completed' ? 'check_circle' : 'error'}
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">
                      {retryState === 'completed'
                        ? 'Recovered — Completed'
                        : 'Error State — Failed'}
                    </h3>
                  </div>
                  <Badge
                    status={
                      retryState === 'completed'
                        ? 'Completed'
                        : retryState === 'retrying'
                          ? 'Indexing'
                          : 'Failed'
                    }
                    showDot={false}
                  />
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {retryState === 'completed' ? (
                    <>
                      <code className="font-mono text-mono-sm text-on-surface">
                        acme/internal-gateway
                      </code>{' '}
                      successfully re-indexed all{' '}
                      <span className="tabular-nums">480 / 480</span> files.
                    </>
                  ) : (
                    <>
                      <code className="font-mono text-mono-sm text-on-surface">
                        acme/internal-gateway
                      </code>{' '}
                      stopped at <span className="tabular-nums">112 / 480</span> files:
                      GitHub token lacks{' '}
                      <code className="font-mono text-mono-sm">repo:read</code> permission.
                    </>
                  )}
                </p>
              </div>
              {retryState === 'completed' ? (
                <Link
                  to="/chat"
                  className="inline-flex items-center gap-gutter-xs font-label text-label-md text-success hover:underline self-start"
                >
                  <span>Open AI Chat</span>
                  <span
                    className="material-symbols-outlined text-body-md"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={retryState === 'retrying'}
                  onClick={handleRetryFailed}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-md text-error hover:underline self-start cursor-pointer disabled:opacity-60"
                >
                  <span
                    className={`material-symbols-outlined text-body-md ${
                      retryState === 'retrying' ? 'animate-spin' : ''
                    }`}
                    aria-hidden="true"
                  >
                    refresh
                  </span>
                  <span>
                    {retryState === 'retrying' ? 'Retrying...' : 'Retry indexing'}
                  </span>
                </button>
              )}
            </article>
          </section>
        </div>
      </main>
    </AppShell>
  );
}
