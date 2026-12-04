import { useEffect } from 'react';

/**
 * Reusable accessible modal dialog.
 */
export function Modal({ isOpen, onClose, title, children, footer }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg shadow-xl flex flex-col gap-gutter-md"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 id="modal-title" className="font-headline text-headline-sm text-on-surface">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-gutter-xs rounded text-outline hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="font-body text-body-md text-on-surface-variant">{children}</div>

        {footer && (
          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant/40">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
