import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: 'dashboard', match: ['/dashboard'] },
  {
    label: 'Repositories',
    to: '/repositories/add',
    icon: 'folder_code',
    match: ['/repositories/add', '/repositories/indexing'],
  },
  { label: 'AI Assistant', to: '/chat', icon: 'smart_toy', match: ['/chat', '/sources'] },
  { label: 'Chat History', to: '/history', icon: 'history', match: ['/history'] },
  { label: 'Settings', to: '/settings', icon: 'settings', match: ['/settings'] },
];

/**
 * Persistent left navigation sidebar for authenticated workspace views.
 */
export function Sidebar({ isOpenMobile, onCloseMobile }) {
  const { pathname } = useLocation();
  const { user } = useApp();

  return (
    <aside
      id="app-sidebar"
      className={`${
        isOpenMobile ? 'flex fixed inset-y-0 left-0 z-40 w-64 shadow-2xl' : 'hidden'
      } lg:static lg:flex lg:w-60 shrink-0 min-h-screen bg-surface-container-low border-r border-outline-variant/50 flex-col justify-between p-gutter-md`}
    >
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between px-gutter-sm py-gutter-xs">
          <Link
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-gutter-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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

          {isOpenMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="lg:hidden p-gutter-xs rounded text-outline hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-col gap-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = item.match.some((prefix) => pathname.startsWith(prefix));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded transition-colors duration-state-change ${
                  isActive
                    ? 'bg-surface-container-high text-on-surface border border-outline-variant/50'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container border border-transparent'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-title-md ${
                    isActive ? 'text-primary' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-lg">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <Link
        to="/settings"
        onClick={onCloseMobile}
        className="pt-gutter-md border-t border-outline-variant/40 flex items-center gap-gutter-sm px-gutter-xs hover:opacity-90 transition-opacity"
      >
        <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-sm shrink-0">
          {user?.initials || 'CA'}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-label text-label-md text-on-surface truncate">
            {user?.name || 'CodeAtlas User'}
          </span>
          <span className="font-body text-body-sm text-outline truncate">
            {user?.email || ''}
          </span>
        </div>
      </Link>
    </aside>
  );
}
