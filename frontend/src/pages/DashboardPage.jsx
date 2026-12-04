import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';

export function DashboardPage() {
  const { user, repositories, setActiveRepoId, chatHistory, activity } = useApp();
  const [statusFilter, setStatusFilter] = useState('All');
  const navigate = useNavigate();

  const firstName = user.name.split(' ')[0] || 'Developer';
  const completedCount = repositories.filter((r) => r.status === 'Completed').length;
  const totalIndexedFiles = repositories
    .filter((r) => r.status === 'Completed')
    .reduce((acc, r) => acc + r.indexedFiles, 0);

  const filteredRepos =
    statusFilter === 'All'
      ? repositories
      : repositories.filter((r) => r.status === statusFilter);

  const handleAskRepo = (repoId) => {
    setActiveRepoId(repoId);
    navigate('/chat');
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
                  {repositories.length - completedCount} in queue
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
                  Questions Asked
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
                  {281 + chatHistory.length}
                </p>
                <span className="font-label text-label-sm text-secondary">
                  +29 this week
                </span>
              </div>
            </Card>
          </section>

          {/* Recent Repositories */}
          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Recent Repositories
                </h2>
                <div className="flex items-center gap-gutter-xs bg-surface-container-low p-gutter-xs rounded border border-outline-variant/40">
                  {['All', 'Completed', 'Indexing'].map((tab) => (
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
                View indexing queue
              </Link>
            </div>

            {filteredRepos.length === 0 ? (
              <Card className="text-center py-gutter-xl">
                <p className="font-body text-body-md text-on-surface-variant">
                  No repositories match the selected filter.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                {filteredRepos.map((repo) => (
                  <Card
                    key={repo.id}
                    className="flex flex-col justify-between gap-gutter-md h-full"
                  >
                    <header className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <h3 className="font-mono text-mono-md text-on-surface font-medium truncate">
                          {repo.slug}
                        </h3>
                        <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {repo.status === 'Indexing'
                            ? `${repo.indexedFiles.toLocaleString()} / ${repo.totalFiles.toLocaleString()} files • ${repo.language}`
                            : `${repo.indexedFiles.toLocaleString()} files indexed • ${repo.language}`}
                        </p>
                      </div>
                      <Badge status={repo.status} />
                    </header>

                    <p className="font-body text-body-md text-on-surface-variant">
                      {repo.description}
                    </p>

                    <footer className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant/40">
                      <span className="font-label text-label-sm text-outline tabular-nums">
                        {repo.updatedAt}
                      </span>
                      {repo.status === 'Indexing' ? (
                        <Link
                          to="/repositories/indexing"
                          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-secondary hover:underline"
                        >
                          <span>View Progress</span>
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
                          onClick={() => handleAskRepo(repo.id)}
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
                      )}
                    </footer>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Recent Activity Section */}
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface">
              Recent Activity
            </h2>
            <div className="bg-surface-container border border-outline-variant/60 rounded-md divide-y divide-outline-variant/40">
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span
                      className={`material-symbols-outlined ${item.iconColor} text-title-md shrink-0`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <p className="font-body text-body-md text-on-surface truncate">
                        {item.title}
                      </p>
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-outline shrink-0 tabular-nums">
                    {item.time}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </AppShell>
  );
}
