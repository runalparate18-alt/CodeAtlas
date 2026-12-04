import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CAPABILITY_HIGHLIGHTS = [
  'AST-aware chunking',
  'Line-level citations',
  'TypeScript, Python, Go & Rust',
];

/**
 * Hero section with GitHub repository URL input and interactive RAG preview card.
 */
export function HeroSection() {
  const [repoUrl, setRepoUrl] = useState('https://github.com/vercel/next.js');
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    navigate('/repositories/add', { state: { prefillUrl: repoUrl.trim() } });
  };

  return (
    <section
      id="top"
      className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section md:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-gutter-xs rounded-full bg-secondary-container/40 border border-secondary/30 text-secondary">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-label text-label-md">
              RAG-Powered Repository Intelligence
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            Understand Any Codebase. Instantly.
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            Index any GitHub repository into a semantic code graph and ask architectural
            questions in plain English. Every AI answer links directly to verified source
            files and exact line numbers.
          </p>

          {/* GitHub URL Input + Actions */}
          <form
            id="hero-input"
            onSubmit={handleSubmit}
            className="flex flex-col gap-gutter-md bg-surface-container-low border border-outline-variant/60 rounded-md p-gutter-md"
          >
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-md text-on-surface-variant">
                GitHub Repository URL
              </span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-outline text-title-md absolute left-gutter-md pointer-events-none"
                  aria-hidden="true"
                >
                  link
                </span>
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/owner/repository"
                  className="w-full rounded bg-surface-container-lowest border border-outline-variant pl-10 pr-gutter-md py-gutter-sm font-mono text-mono-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-state-change"
                />
              </div>
            </label>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="font-label text-label-lg">Get Started</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>

              <a
                href="#features"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">Explore Features</span>
              </a>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-gutter-lg text-on-surface-variant">
            {CAPABILITY_HIGHLIGHTS.map((item) => (
              <div key={item} className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-success text-title-md"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <span className="font-body text-body-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive RAG Preview Card */}
        <div className="lg:col-span-5">
          <article className="bg-surface-container border border-outline-variant/60 rounded-md shadow-xl overflow-hidden flex flex-col">
            <header className="px-gutter-md py-gutter-sm bg-surface-container-low border-b border-outline-variant/50 flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-primary text-title-md"
                  aria-hidden="true"
                >
                  terminal
                </span>
                <span className="font-mono text-mono-sm text-on-surface">
                  vercel/next.js
                </span>
              </div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container">
                <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                <span className="font-label text-label-sm tabular-nums">
                  4,820 files indexed
                </span>
              </span>
            </header>

            <div className="p-gutter-md flex flex-col gap-gutter-md">
              <div className="bg-surface-container-high rounded p-gutter-sm self-end max-w-[85%] border border-outline-variant/40">
                <p className="font-body text-body-sm text-on-surface">
                  How does App Router resolve dynamic route segments?
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs text-secondary">
                  <span
                    className="material-symbols-outlined text-body-md"
                    aria-hidden="true"
                  >
                    smart_toy
                  </span>
                  <span className="font-label text-label-sm">
                    CodeAtlas RAG • 3 sources cited
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  Dynamic segments like{' '}
                  <code className="font-mono text-mono-sm text-primary">[slug]</code> are
                  parsed into regex matchers during route tree construction and matched in
                  priority order.
                </p>

                <div className="bg-surface-container-lowest border border-outline-variant/60 rounded p-gutter-sm flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant/40 pb-gutter-xs">
                    <span className="font-mono text-mono-sm text-primary truncate">
                      packages/next/src/shared/lib/router/utils/route-matcher.ts
                    </span>
                    <span className="font-mono text-mono-sm text-outline tabular-nums shrink-0">
                      L24–31
                    </span>
                  </div>
                  <pre className="font-mono text-mono-sm text-on-surface-variant overflow-x-auto leading-relaxed">
                    <code>
                      <span className="text-outline select-none mr-gutter-sm">24</span>
                      <span className="text-secondary">export function</span>{' '}
                      {'getRouteMatcher(routeRegex) {\n'}
                      <span className="text-outline select-none mr-gutter-sm">25</span>
                      {'  '}
                      <span className="text-secondary">const</span>
                      {' { re, groups } = routeRegex;\n'}
                      <span className="text-outline select-none mr-gutter-sm">26</span>
                      {'  '}
                      <span className="text-secondary">return</span>
                      {' (pathname) => re.exec(pathname);\n'}
                      <span className="text-outline select-none mr-gutter-sm">27</span>
                      {'}'}
                    </code>
                  </pre>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
