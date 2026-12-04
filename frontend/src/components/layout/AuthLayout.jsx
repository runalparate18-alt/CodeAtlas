import { Link } from 'react-router-dom';

/**
 * Centered authentication layout shared by Login and Register pages.
 */
export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-gutter-md py-gutter-xl bg-surface text-on-surface">
      <div className="w-full max-w-md flex flex-col gap-gutter-lg">
        <Link
          to="/"
          className="flex items-center justify-center gap-gutter-sm self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <span className="w-9 h-9 rounded bg-primary/15 border border-primary/40 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              hub
            </span>
          </span>
          <span className="font-headline text-headline-md text-on-surface">
            CodeAtlas
          </span>
        </Link>

        <article className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-xl shadow-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs text-center">
            <h1 className="font-headline text-headline-md text-on-surface">{title}</h1>
            <p className="font-body text-body-md text-on-surface-variant">{subtitle}</p>
          </header>

          {children}

          {footer && (
            <footer className="pt-gutter-md border-t border-outline-variant/40 text-center">
              {footer}
            </footer>
          )}
        </article>
      </div>
    </main>
  );
}
