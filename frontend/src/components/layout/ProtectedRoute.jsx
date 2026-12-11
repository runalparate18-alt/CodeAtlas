import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

/**
 * Guards authenticated routes and redirects unauthenticated users to /login.
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface">
        <div className="flex flex-col items-center gap-gutter-sm">
          <span
            className="material-symbols-outlined text-primary text-headline-md animate-spin"
            aria-hidden="true"
          >
            progress_activity
          </span>
          <p className="font-body text-body-md text-on-surface-variant">
            Restoring your CodeAtlas session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
