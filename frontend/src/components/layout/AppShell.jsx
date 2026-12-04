import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';

/**
 * Authenticated workspace shell with mobile top bar and persistent left sidebar.
 */
export function AppShell({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface-container-low border-b border-outline-variant/50 px-gutter-md h-14 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-gutter-sm">
          <span className="w-7 h-7 rounded bg-primary/15 border border-primary/40 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              hub
            </span>
          </span>
          <span className="font-headline text-headline-sm text-on-surface">CodeAtlas</span>
        </Link>
        <button
          type="button"
          aria-label="Open navigation"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="p-gutter-xs rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            menu
          </span>
        </button>
      </header>

      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    </div>
  );
}
