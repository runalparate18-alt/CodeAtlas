import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { MOCK_SOURCE_DETAILS } from '../data/mockData';

export function SourceReferencesPage() {
  const [selectedFileId, setSelectedFileId] = useState(null);

  const visibleSnippets = selectedFileId
    ? MOCK_SOURCE_DETAILS.files.filter((f) => f.id === selectedFileId)
    : MOCK_SOURCE_DETAILS.files;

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
                {MOCK_SOURCE_DETAILS.repoSlug} • Query: &quot;{MOCK_SOURCE_DETAILS.query}&quot;
              </p>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Markdown AI Answer */}
            <article className="lg:col-span-6 bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm border-b border-outline-variant/40 pb-gutter-sm">
                <span
                  className="material-symbols-outlined text-secondary text-title-md"
                  aria-hidden="true"
                >
                  smart_toy
                </span>
                <h2 className="font-title text-title-md text-on-surface">
                  AI Answer (Markdown)
                </h2>
              </div>

              <div className="flex flex-col gap-gutter-md font-body text-body-md text-on-surface-variant">
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {MOCK_SOURCE_DETAILS.summaryTitle}
                </h3>
                <p className="text-pretty">{MOCK_SOURCE_DETAILS.summaryIntro}</p>
                <ul className="list-disc pl-gutter-lg flex flex-col gap-gutter-xs">
                  {MOCK_SOURCE_DETAILS.bullets.map((b) => (
                    <li key={b.label}>
                      <strong className="text-on-surface">{b.label}</strong> {b.text}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Referenced File Paths */}
              <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-label text-label-md text-on-surface">
                    Referenced File Paths ({MOCK_SOURCE_DETAILS.files.length})
                  </h3>
                  {selectedFileId && (
                    <button
                      type="button"
                      onClick={() => setSelectedFileId(null)}
                      className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                    >
                      Show all
                    </button>
                  )}
                </div>
                <ul className="flex flex-col gap-gutter-xs">
                  {MOCK_SOURCE_DETAILS.files.map((file) => {
                    const isSelected = selectedFileId === file.id;
                    return (
                      <li key={file.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedFileId(isSelected ? null : file.id)
                          }
                          className={`w-full flex items-center justify-between gap-gutter-sm rounded px-gutter-sm py-gutter-xs border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-surface-container-high border-primary/60'
                              : 'bg-surface-container-low border-outline-variant/40 hover:border-primary/40'
                          }`}
                        >
                          <span className="font-mono text-mono-sm text-primary truncate">
                            {file.path}
                          </span>
                          <span className="font-mono text-mono-sm text-outline tabular-nums shrink-0">
                            {file.shortRange}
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
              {visibleSnippets.map((file) => (
                <article
                  key={file.id}
                  className="bg-surface-container-lowest border border-outline-variant/60 rounded-md overflow-hidden"
                >
                  <header className="px-gutter-md py-gutter-sm bg-surface-container-low border-b border-outline-variant/50 flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-primary truncate">
                      {file.path}
                    </span>
                    <span className="font-mono text-mono-sm text-outline tabular-nums shrink-0">
                      {file.headerRange}
                    </span>
                  </header>
                  <pre className="p-gutter-md font-mono text-mono-sm text-on-surface-variant overflow-x-auto leading-relaxed">
                    <code>
                      {file.lines.map((line) => (
                        <div key={line.num}>
                          <span className="text-outline select-none mr-gutter-md inline-block w-6 text-right tabular-nums">
                            {line.num}
                          </span>
                          {line.parts.map((part, idx) => (
                            <span key={idx} className={part.c || ''}>
                              {part.t}
                            </span>
                          ))}
                        </div>
                      ))}
                    </code>
                  </pre>
                </article>
              ))}
            </section>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
