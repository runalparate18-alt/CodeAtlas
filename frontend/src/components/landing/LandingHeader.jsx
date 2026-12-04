import { Link } from 'react-router-dom';

/**
 * Sticky top navigation bar for the CodeAtlas landing page.
 */
export function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 bg-surface/95 border-b border-outline-variant/50">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
        <Link
          to="/"
          className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <span className="w-8 h-8 rounded bg-primary/15 border border-primary/40 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              hub
            </span>
          </span>
          <span className="font-headline text-headline-sm text-on-surface">
            CodeAtlas
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-xl">
          <a
            href="#features"
            className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            Features
          </a>
          <a
            href="#workflow"
            className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            Workflow
          </a>
          <Link
            to="/dashboard"
            className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            Dashboard
          </Link>
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <Link
            to="/login"
            className="inline-flex items-center justify-center shrink-0 px-gutter-sm sm:px-gutter-md py-gutter-sm rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg whitespace-nowrap">Log In</span>
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-gutter-sm shrink-0 px-gutter-sm sm:px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg whitespace-nowrap">Get Started</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
