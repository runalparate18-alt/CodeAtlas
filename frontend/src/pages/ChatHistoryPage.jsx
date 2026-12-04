import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { InputField } from '../components/ui/InputField';
import { useApp } from '../context/AppContext';

export function ChatHistoryPage() {
  const { chatHistory, setActiveRepoId } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const groupedHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? chatHistory.filter(
          (item) =>
            item.repoSlug.toLowerCase().includes(q) ||
            item.question.toLowerCase().includes(q)
        )
      : chatHistory;

    return filtered.reduce((groups, item) => {
      if (!groups[item.dateGroup]) groups[item.dateGroup] = [];
      groups[item.dateGroup].push(item);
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

          {groupEntries.length === 0 ? (
            <div className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-outline text-headline-md"
                aria-hidden="true"
              >
                search_off
              </span>
              <p className="font-title text-title-md text-on-surface">
                No matching conversations
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Try another repository name or clear your search query.
              </p>
            </div>
          ) : (
            groupEntries.map(([dateLabel, items]) => (
              <section key={dateLabel} className="flex flex-col gap-gutter-sm">
                <h2 className="font-label text-label-md text-on-surface-variant">
                  {dateLabel}
                </h2>
                <div className="flex flex-col gap-gutter-sm">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenThread(item.repoId)}
                      className="w-full text-left bg-surface-container border border-outline-variant/60 rounded-md p-gutter-md hover:border-primary/50 hover:bg-surface-container-high transition-colors duration-state-change flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm cursor-pointer"
                    >
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <div className="flex items-center gap-gutter-sm">
                          <span className="font-mono text-mono-sm text-primary">
                            {item.repoSlug}
                          </span>
                          <span className="font-label text-label-sm text-outline tabular-nums">
                            {item.time}
                          </span>
                        </div>
                        <p className="font-title text-title-md text-on-surface truncate">
                          {item.question}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant shrink-0 tabular-nums">
                        <span
                          className="material-symbols-outlined text-body-md"
                          aria-hidden="true"
                        >
                          description
                        </span>
                        <span>{item.sourcesCount} sources</span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </main>
    </AppShell>
  );
}
