import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { InputField } from '../components/ui/InputField';
import { useApp } from '../context/AppContext';

function formatDateGroup(dateInput) {
  const date = new Date(dateInput || Date.now());
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const label = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (date.toDateString() === today.toDateString()) return `Today • ${label}`;
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday • ${label}`;
  return label;
}

export function ChatHistoryPage() {
  const { chatHistory, historyLoading, setActiveRepoId } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const groupedHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? chatHistory.filter((item) => {
          const slug = (item.repositoryId?.slug || '').toLowerCase();
          const title = (item.title || '').toLowerCase();
          return slug.includes(q) || title.includes(q);
        })
      : chatHistory;

    return filtered.reduce((groups, item) => {
      const group = formatDateGroup(item.lastMessageAt || item.createdAt);
      if (!groups[group]) groups[group] = [];
      groups[group].push(item);
      return groups;
    }, {});
  }, [chatHistory, searchQuery]);

  const groupEntries = Object.entries(groupedHistory);

  const handleOpenThread = (repoId) => {
    setActiveRepoId(repoId);
    navigate('/chat');
  };

  return (
    <AppShell>
      <main className="flex-1 min-w-0">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Chat History
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Search and reopen previous AI conversations grouped by date.
              </p>
            </div>
          </header>

          {/* Search History Bar */}
          <div className="max-w-xl">
            <InputField
              icon="search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations by repository or question..."
            />
          </div>

          {historyLoading ? (
            <div className="h-32 rounded-md bg-surface-container border border-outline-variant/40 animate-pulse" />
          ) : groupEntries.length === 0 ? (
            <div className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-outline text-headline-md"
                aria-hidden="true"
              >
                {chatHistory.length === 0 ? 'history' : 'search_off'}
              </span>
              <p className="font-title text-title-md text-on-surface">
                {chatHistory.length === 0
                  ? 'No chat history yet'
                  : 'No matching conversations'}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                {chatHistory.length === 0
                  ? 'Ask a question in the AI Assistant to start your conversation history.'
                  : 'Try another repository name or clear your search query.'}
              </p>
              {chatHistory.length === 0 && (
                <Link
                  to="/chat"
                  className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
                >
                  Open AI Assistant
                </Link>
              )}
            </div>
          ) : (
            groupEntries.map(([dateLabel, items]) => (
              <section key={dateLabel} className="flex flex-col gap-gutter-sm">
                <h2 className="font-label text-label-md text-on-surface-variant">
                  {dateLabel}
                </h2>
                <div className="flex flex-col gap-gutter-sm">
                  {items.map((item) => {
                    const repoId = item.repositoryId?._id || item.repositoryId;
                    const repoSlug = item.repositoryId?.slug || 'Repository';
                    const timeStr = new Date(
                      item.lastMessageAt || item.createdAt
                    ).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    });

                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => handleOpenThread(repoId)}
                        className="w-full text-left bg-surface-container border border-outline-variant/60 rounded-md p-gutter-md hover:border-primary/50 hover:bg-surface-container-high transition-colors duration-state-change flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm cursor-pointer"
                      >
                        <div className="flex flex-col gap-gutter-xs min-w-0">
                          <div className="flex items-center gap-gutter-sm">
                            <span className="font-mono text-mono-sm text-primary">
                              {repoSlug}
                            </span>
                            <span className="font-label text-label-sm text-outline tabular-nums">
                              {timeStr}
                            </span>
                          </div>
                          <p className="font-title text-title-md text-on-surface truncate">
                            {item.title}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-primary shrink-0">
                          <span>Open thread</span>
                          <span
                            className="material-symbols-outlined text-body-md"
                            aria-hidden="true"
                          >
                            arrow_forward
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </main>
    </AppShell>
  );
}
