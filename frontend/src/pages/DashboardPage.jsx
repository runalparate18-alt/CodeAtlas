import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { formatRepoStatus, useApp } from '../context/AppContext';

function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Recently';
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function DashboardPage() {
  const {
    user,
    repositories,
    reposLoading,
    reposError,
    refreshRepositories,
    setActiveRepoId,
    deleteRepository,
    chatHistory,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');
  const navigate = useNavigate();

  const firstName = user?.name?.split(' ')[0] || 'Developer';
  const completedCount = repositories.filter((r) => r.status === 'completed').length;
  const totalIndexedFiles = repositories
    .filter((r) => r.status === 'completed')
    .reduce((acc, r) => acc + (r.indexedFiles || 0), 0);

  const filteredRepos =
    statusFilter === 'All'
      ? repositories
      : repositories.filter(
          (r) => formatRepoStatus(r.status) === statusFilter
        );

  const handleAskRepo = (repoId) => {
    setActiveRepoId(repoId);
    navigate('/chat');
  };

  const handleViewIndexing = (repoId) => {
    setActiveRepoId(repoId);
    navigate('/repositories/indexing');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError('');
    try {
      await deleteRepository(deleteTarget._id);
      setDeleteTarget(null);
    } catch (err) {
      setActionError(err.message || 'Failed to delete repository.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
          {/* Header Row */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Welcome back, {firstName}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Overview of your indexed GitHub repositories and recent RAG queries.
              </p>
            </div>
            <Link
              to="/repositories/add"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container transition-colors duration-state-change ease-state-change self-start sm:self-auto"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">Add Repository</span>
            </Link>
          </header>

          {(reposError || actionError) && (
            <div
              role="alert"
              className="rounded bg-error-container/80 border border-error/40 px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm font-body text-body-sm text-on-error-container"
            >
              <span>{actionError || reposError}</span>
              <button
                type="button"
                onClick={refreshRepositories}
                className="font-label text-label-sm underline cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Statistics Row */}
          <section
            aria-label="Workspace statistics"
            className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch"
          >
            <Card variant="elevated" className="flex flex-col gap-gutter-sm h-full">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-on-surface-variant">
                  Total Repositories
                </h2>
                <span
                  className="material-symbols-outlined text-primary text-headline-sm"
                  aria-hidden="true"
                >
                  folder_copy
                </span>
              </header>
              <div className="flex items-center gap-gutter-sm">
                <p className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                  {repositories.length}
                </p>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {repositories.length - completedCount} pending / active
                </span>
              </div>
            </Card>

            <Card variant="elevated" className="flex flex-col gap-gutter-sm h-full">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-on-surface-variant">
                  Indexed Repositories
                </h2>
                <span
                  className="material-symbols-outlined text-success text-headline-sm"
                  aria-hidden="true"
                >
                  check_circle
                </span>
              </header>
              <div className="flex items-center gap-gutter-sm">
                <p className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                  {completedCount}
                </p>
                <span className="font-label text-label-sm text-success tabular-nums">
                  {totalIndexedFiles.toLocaleString()} files
                </span>
              </div>
            </Card>

            <Card variant="elevated" className="flex flex-col gap-gutter-sm h-full">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-on-surface-variant">
                  Chat Sessions
                </h2>
                <span
                  className="material-symbols-outlined text-secondary text-headline-sm"
                  aria-hidden="true"
                >
                  forum
                </span>
              </header>
              <div className="flex items-center gap-gutter-sm">
                <p className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                  {chatHistory.length}
                </p>
                <span className="font-label text-label-sm text-secondary">
                  saved in MongoDB
                </span>
              </div>
            </Card>
          </section>

          {/* Repositories */}
          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Repositories
                </h2>
                <div className="flex items-center gap-gutter-xs bg-surface-container-low p-gutter-xs rounded border border-outline-variant/40">
                  {['All', 'Completed', 'Indexing', 'Pending', 'Failed'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm transition-colors cursor-pointer ${
                        statusFilter === tab
                          ? 'bg-surface-container-high text-on-surface'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              <Link
                to="/repositories/indexing"
                className="font-label text-label-md text-primary hover:underline"
              >
                View indexing status
              </Link>
            </div>

            {reposLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-44 rounded-md bg-surface-container border border-outline-variant/40 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredRepos.length === 0 ? (
              <Card className="text-center py-gutter-xl flex flex-col items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-outline text-headline-md"
                  aria-hidden="true"
                >
                  folder_off
                </span>
                <p className="font-title text-title-md text-on-surface">
                  {repositories.length === 0
                    ? 'No repositories added yet'
                    : 'No repositories match this filter'}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {repositories.length === 0
                    ? 'Add a public GitHub repository to index its code and ask AI questions.'
                    : 'Switch the status tab above or add a new repository.'}
                </p>
                {repositories.length === 0 && (
                  <Link
                    to="/repositories/add"
                    className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
                  >
                    <span className="material-symbols-outlined text-body-md">add</span>
                    <span>Add Repository</span>
                  </Link>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                {filteredRepos.map((repo) => {
                  const statusLabel = formatRepoStatus(repo.status);
                  return (
                    <Card
                      key={repo._id}
                      className="flex flex-col justify-between gap-gutter-md h-full"
                    >
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-gutter-xs min-w-0">
                          <h3 className="font-mono text-mono-md text-on-surface font-medium truncate">
                            {repo.slug}
                          </h3>
                          <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                            {repo.status === 'completed'
                              ? `${repo.indexedFiles.toLocaleString()} files • ${repo.totalChunks.toLocaleString()} chunks • ${repo.primaryLanguage}`
                              : `${repo.defaultBranch} • ${repo.primaryLanguage}`}
                          </p>
                        </div>
                        <Badge status={statusLabel} />
                      </header>

                      <p className="font-body text-body-md text-on-surface-variant">
                        {repo.description || `GitHub repository ${repo.slug}`}
                      </p>

                      <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant/40">
                        <span className="font-label text-label-sm text-outline tabular-nums">
                          Updated {formatRelativeTime(repo.updatedAt)}
                        </span>

                        <div className="flex items-center gap-gutter-md">
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(repo)}
                            aria-label={`Delete ${repo.slug}`}
                            className="text-outline hover:text-error transition-colors cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-body-md"
                              aria-hidden="true"
                            >
                              delete
                            </span>
                          </button>

                          {repo.status === 'completed' ? (
                            <button
                              type="button"
                              onClick={() => handleAskRepo(repo._id)}
                              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:underline cursor-pointer"
                            >
                              <span>Ask AI</span>
                              <span
                                className="material-symbols-outlined text-body-md"
                                aria-hidden="true"
                              >
                                arrow_forward
                              </span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleViewIndexing(repo._id)}
                              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-secondary hover:underline cursor-pointer"
                            >
                              <span>
                                {repo.status === 'pending'
                                  ? 'Start Indexing'
                                  : 'View Status'}
                              </span>
                              <span
                                className="material-symbols-outlined text-body-md"
                                aria-hidden="true"
                              >
                                arrow_forward
                              </span>
                            </button>
                          )}
                        </div>
                      </footer>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Activity Section */}
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface">
              Recent Chat Activity
            </h2>
            {chatHistory.length === 0 ? (
              <Card>
                <p className="font-body text-body-sm text-on-surface-variant">
                  No AI conversations yet. Index a repository and ask your first question.
                </p>
              </Card>
            ) : (
              <div className="bg-surface-container border border-outline-variant/60 rounded-md divide-y divide-outline-variant/40">
                {chatHistory.slice(0, 5).map((chat) => (
                  <button
                    key={chat._id}
                    type="button"
                    onClick={() =>
                      handleAskRepo(chat.repositoryId?._id || chat.repositoryId)
                    }
                    className="w-full text-left px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <span
                        className="material-symbols-outlined text-primary text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        chat_bubble
                      </span>
                      <div className="flex flex-col min-w-0">
                        <p className="font-body text-body-md text-on-surface truncate">
                          {chat.title}
                        </p>
                        <span className="font-mono text-mono-sm text-on-surface-variant">
                          {chat.repositoryId?.slug || 'Repository'}
                        </span>
                      </div>
                    </div>
                    <span className="font-label text-label-sm text-outline shrink-0 tabular-nums">
                      {formatRelativeTime(chat.lastMessageAt || chat.updatedAt)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete repository?"
        footer={
          <>
            <Button
              variant="tertiary"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </>
        }
      >
        <p>
          Remove <span className="font-mono text-on-surface">{deleteTarget?.slug}</span>,
          its ChromaDB vector chunks, and its chat history? This cannot be undone.
        </p>
      </Modal>
    </AppShell>
  );
}
