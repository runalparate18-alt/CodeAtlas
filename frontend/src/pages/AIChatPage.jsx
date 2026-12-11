import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MarkdownRenderer } from '../components/chat/MarkdownRenderer';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';

const SUGGESTED_QUESTIONS = [
  'Explain the project architecture.',
  'How does authentication work?',
  'Where is the database connected?',
  'Explain the main entry point.',
];

export function AIChatPage() {
  const {
    user,
    repositories,
    activeRepoId,
    setActiveRepoId,
    chatMessages,
    loadRepoHistory,
    askQuestion,
    setSelectedSourceContext,
  } = useApp();

  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  const activeRepo =
    repositories.find((r) => r._id === activeRepoId) || repositories[0] || null;
  const messages = activeRepo ? chatMessages[activeRepo._id] || [] : [];

  useEffect(() => {
    if (!activeRepo?._id) return;
    let cancelled = false;
    setHistoryLoading(true);
    setChatError('');
    loadRepoHistory(activeRepo._id)
      .catch((err) => {
        if (!cancelled) setChatError(err.message || 'Failed to load chat history.');
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeRepo?._id, loadRepoHistory]);

  const sendQuestion = async (text) => {
    if (!activeRepo || isLoading) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    setChatError('');
    setQuestion('');
    setIsLoading(true);
    try {
      await askQuestion(activeRepo._id, trimmed);
    } catch (err) {
      setChatError(err.message || 'Failed to generate answer.');
      setQuestion(trimmed);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(question);
  };

  const handleInspectMessageSources = (msg, msgIdx) => {
    const prevUser = msgIdx > 0 ? messages[msgIdx - 1] : null;
    setSelectedSourceContext({
      repoSlug: activeRepo?.slug || '',
      question: prevUser?.content || '',
      answer: msg.content,
      sources: msg.sources || [],
    });
  };

  if (!activeRepo) {
    return (
      <AppShell>
        <main className="flex-1 min-w-0 flex items-center justify-center p-gutter-xl">
          <Card className="max-w-md text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-primary text-headline-md"
              aria-hidden="true"
            >
              smart_toy
            </span>
            <h1 className="font-headline text-headline-sm text-on-surface">
              No repositories available
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Add and index a GitHub repository first to start asking questions.
            </p>
            <Link
              to="/repositories/add"
              className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
            >
              Add Repository
            </Link>
          </Card>
        </main>
      </AppShell>
    );
  }

  const isIndexed = activeRepo.status === 'completed';

  return (
    <AppShell>
      <div className="flex-1 min-w-0 flex flex-col md:flex-row min-h-[calc(100vh-3.5rem)] lg:min-h-screen">
        {/* Repository List Sidebar */}
        <aside
          aria-label="Indexed repositories"
          className="w-full md:w-64 shrink-0 bg-surface-container-lowest border-b md:border-b-0 md:border-r border-outline-variant/50 p-gutter-md flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-label text-label-md text-on-surface-variant">
              Repositories
            </h2>
            <Link
              to="/repositories/add"
              aria-label="Add repository"
              className="p-gutter-xs rounded text-primary hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
            </Link>
          </div>

          <ul className="flex md:flex-col gap-gutter-xs overflow-x-auto md:overflow-visible">
            {repositories.map((repo) => {
              const selected = repo._id === activeRepo._id;
              return (
                <li key={repo._id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveRepoId(repo._id)}
                    className={`w-full text-left px-gutter-sm py-gutter-sm rounded flex items-center justify-between gap-gutter-sm transition-colors cursor-pointer ${
                      selected
                        ? 'bg-surface-container border border-primary/40'
                        : 'hover:bg-surface-container border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-gutter-xs min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          repo.status === 'completed'
                            ? 'bg-success'
                            : repo.status === 'failed'
                              ? 'bg-error'
                              : 'bg-secondary'
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`font-mono text-mono-sm truncate ${
                          selected ? 'text-on-surface' : 'text-on-surface-variant'
                        }`}
                      >
                        {repo.slug}
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-outline tabular-nums">
                      {repo.indexedFiles || 0}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Main Chat Area */}
        <main className="flex-1 min-w-0 flex flex-col justify-between">
          {/* Repository Top Bar */}
          <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50 bg-surface-container-low/60 flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-primary text-title-md"
                aria-hidden="true"
              >
                folder_code
              </span>
              <h1 className="font-mono text-title-md text-on-surface">
                {activeRepo.slug}
              </h1>
              <span className="font-label text-label-sm text-on-surface-variant bg-surface-container px-gutter-sm py-gutter-xs rounded-full border border-outline-variant/40 tabular-nums">
                {activeRepo.defaultBranch} • {activeRepo.indexedFiles || 0} files •{' '}
                {activeRepo.totalChunks || 0} chunks
              </span>
            </div>
            <Link
              to="/sources"
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:underline"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                code_blocks
              </span>
              <span>Inspect source references</span>
            </Link>
          </header>

          {/* Chat Messages */}
          <div className="flex-1 px-gutter-md md:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg max-w-4xl w-full mx-auto overflow-y-auto">
            {!isIndexed && (
              <div className="rounded-md bg-warning-container/60 border border-warning/40 px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
                <p className="font-body text-body-sm text-on-warning-container">
                  This repository is currently <strong>{activeRepo.status}</strong>.
                  Finish indexing before asking questions.
                </p>
                <Link
                  to="/repositories/indexing"
                  state={{ repoId: activeRepo._id }}
                  className="font-label text-label-sm text-warning underline"
                >
                  Go to Indexing
                </Link>
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="rounded bg-error-container/80 border border-error/40 px-gutter-md py-gutter-sm font-body text-body-sm text-on-error-container"
              >
                {chatError}
              </div>
            )}

            {/* Suggested Questions */}
            <section aria-label="Suggested questions" className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-outline">
                Suggested questions
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={!isIndexed || isLoading}
                    onClick={() => sendQuestion(q)}
                    className="text-left px-gutter-md py-gutter-sm rounded bg-surface-container border border-outline-variant/60 hover:border-primary/60 hover:bg-surface-container-high transition-colors duration-state-change font-body text-body-sm text-on-surface cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </section>

            {historyLoading ? (
              <div className="h-24 rounded-md bg-surface-container border border-outline-variant/40 animate-pulse" />
            ) : messages.length === 0 && !isLoading ? (
              <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-primary text-headline-md"
                  aria-hidden="true"
                >
                  chat_bubble_outline
                </span>
                <p className="font-title text-title-md text-on-surface">
                  No messages yet for {activeRepo.slug}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant max-w-md">
                  Select a suggested question above or type your own architectural query
                  below to inspect grounded source references.
                </p>
              </div>
            ) : (
              messages.map((msg, idx) =>
                msg.role === 'user' ? (
                  <div
                    key={msg._id || idx}
                    className="flex items-start gap-gutter-md justify-end"
                  >
                    <div className="bg-surface-container-high border border-outline-variant/60 rounded-md px-gutter-md py-gutter-sm max-w-xl">
                      <p className="font-body text-body-md text-on-surface">
                        {msg.content}
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-sm shrink-0">
                      {user?.initials || 'CA'}
                    </div>
                  </div>
                ) : (
                  <div key={msg._id || idx} className="flex items-start gap-gutter-md">
                    <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/40 text-primary flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-title-md"
                        aria-hidden="true"
                      >
                        smart_toy
                      </span>
                    </div>
                    <div className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-md flex flex-col gap-gutter-sm flex-1 min-w-0">
                      <MarkdownRenderer content={msg.content} />
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs">
                          {msg.sources.map((src, sIdx) => (
                            <Link
                              key={src._id || `${src.chunkId}-${sIdx}`}
                              to="/sources"
                              onClick={() => handleInspectMessageSources(msg, idx)}
                              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-primary hover:border-primary"
                            >
                              <span
                                className="material-symbols-outlined text-body-md"
                                aria-hidden="true"
                              >
                                description
                              </span>
                              <span>
                                {src.filePath}
                                {src.startLine ? `:${src.startLine}` : ''}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )
            )}

            {isLoading && (
              <div className="flex items-start gap-gutter-md">
                <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/40 text-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-title-md animate-pulse"
                    aria-hidden="true"
                  >
                    smart_toy
                  </span>
                </div>
                <div className="bg-surface-container border border-outline-variant/60 rounded-md px-gutter-md py-gutter-sm">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Retrieving chunks from ChromaDB and generating Gemini answer...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Box */}
          <footer className="px-gutter-md md:px-gutter-xl py-gutter-md border-t border-outline-variant/50 bg-surface-container-low/60">
            <form
              onSubmit={handleSubmit}
              className="max-w-4xl mx-auto flex items-center gap-gutter-sm bg-surface-container-lowest border border-outline-variant rounded-md px-gutter-md py-gutter-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary"
            >
              <input
                type="text"
                value={question}
                disabled={!isIndexed || isLoading}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={
                  isIndexed
                    ? `Ask a question about ${activeRepo.slug}...`
                    : `Index ${activeRepo.slug} first to ask questions...`
                }
                className="flex-1 bg-transparent border-none p-0 font-body text-body-md text-on-surface placeholder:text-outline focus:ring-0 focus:outline-none disabled:opacity-60"
              />
              <Button
                type="submit"
                variant="icon"
                disabled={!isIndexed || !question.trim() || isLoading}
                aria-label="Send message"
                className="shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_upward
                </span>
              </Button>
            </form>
          </footer>
        </main>
      </div>
    </AppShell>
  );
}
