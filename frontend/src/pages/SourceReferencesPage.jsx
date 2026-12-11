import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MarkdownRenderer } from '../components/chat/MarkdownRenderer';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { useApp } from '../context/AppContext';

export function SourceReferencesPage() {
  const { selectedSourceContext } = useApp();
  const [selectedSourceId, setSelectedSourceId] = useState(null);

  if (!selectedSourceContext || !selectedSourceContext.sources?.length) {
    return (
      <AppShell>
        <main className="flex-1 min-w-0">
          <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-xl">
            <Card className="text-center py-gutter-xl flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-outline text-headline-md"
                aria-hidden="true"
              >
                code_blocks
              </span>
              <h1 className="font-headline text-headline-sm text-on-surface">
                No source references selected yet
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant max-w-md">
                Ask a question in the AI Assistant and click any cited file badge to
                inspect the retrieved code snippets and line numbers.
              </p>
              <Link
                to="/chat"
                className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
              >
                Go to AI Chat
              </Link>
            </Card>
          </div>
        </main>
      </AppShell>
    );
  }

  const { repoSlug, question, answer, sources } = selectedSourceContext;
  const visibleSnippets = selectedSourceId
    ? sources.filter((s) => (s._id || s.chunkId) === selectedSourceId)
    : sources;

  return (
    <AppShell>
      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <Link
                to="/chat"
                className="inline-flex items-center gap-gutter-xs text-on-surface-variant hover:text-on-surface self-start font-label text-label-md"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back to AI Chat</span>
              </Link>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Source References
              </h1>
              <p className="font-mono text-mono-sm text-on-surface-variant">
                {repoSlug} {question ? `• Query: "${question}"` : ''}
              </p>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* AI Answer */}
            <article className="lg:col-span-6 bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm border-b border-outline-variant/40 pb-gutter-sm">
                <span
                  className="material-symbols-outlined text-secondary text-title-md"
                  aria-hidden="true"
                >
                  smart_toy
                </span>
                <h2 className="font-title text-title-md text-on-surface">
                  AI Answer
                </h2>
              </div>

              <MarkdownRenderer content={answer} />

              {/* Referenced File Paths */}
              <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-label text-label-md text-on-surface">
                    Referenced File Paths ({sources.length})
                  </h3>
                  {selectedSourceId && (
                    <button
                      type="button"
                      onClick={() => setSelectedSourceId(null)}
                      className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                    >
                      Show all
                    </button>
                  )}
                </div>
                <ul className="flex flex-col gap-gutter-xs">
                  {sources.map((src, idx) => {
                    const key = src._id || src.chunkId || String(idx);
                    const isSelected = selectedSourceId === key;
                    const rangeLabel =
                      src.startLine && src.endLine
                        ? `L${src.startLine}–${src.endLine}`
                        : `Chunk ${src.chunkIndex ?? 0}`;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => setSelectedSourceId(isSelected ? null : key)}
                          className={`w-full flex items-center justify-between gap-gutter-sm rounded px-gutter-sm py-gutter-xs border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-surface-container-high border-primary/60'
                              : 'bg-surface-container-low border-outline-variant/40 hover:border-primary/40'
                          }`}
                        >
                          <span className="font-mono text-mono-sm text-primary truncate">
                            {src.filePath}
                          </span>
                          <span className="font-mono text-mono-sm text-outline tabular-nums shrink-0">
                            {rangeLabel}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>

            {/* Code Snippet Cards */}
            <section
              aria-label="Cited code snippets"
              className="lg:col-span-6 flex flex-col gap-gutter-md"
            >
              {visibleSnippets.map((src, idx) => {
                const startLine = src.startLine || 1;
                const codeLines = String(src.snippet || '').split('\n');
                const rangeLabel =
                  src.startLine && src.endLine
                    ? `Lines ${src.startLine}–${src.endLine}`
                    : `Chunk ${src.chunkIndex ?? 0}`;

                return (
                  <article
                    key={src._id || src.chunkId || String(idx)}
                    className="bg-surface-container-lowest border border-outline-variant/60 rounded-md overflow-hidden"
                  >
                    <header className="px-gutter-md py-gutter-sm bg-surface-container-low border-b border-outline-variant/50 flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-primary truncate">
                        {src.filePath}
                      </span>
                      <span className="font-mono text-mono-sm text-outline tabular-nums shrink-0">
                        {rangeLabel}
                      </span>
                    </header>
                    <pre className="p-gutter-md font-mono text-mono-sm text-on-surface-variant overflow-x-auto leading-relaxed">
                      <code>
                        {codeLines.map((lineText, lIdx) => (
                          <div key={lIdx}>
                            <span className="text-outline select-none mr-gutter-md inline-block w-8 text-right tabular-nums">
                              {startLine + lIdx}
                            </span>
                            <span>{lineText}</span>
                          </div>
                        ))}
                      </code>
                    </pre>
                  </article>
                );
              })}
            </section>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
