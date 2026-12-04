const STATUS_VARIANTS = {
  Completed: {
    container: 'bg-success-container text-on-success-container',
    dot: 'bg-success',
  },
  Indexing: {
    container: 'bg-secondary-container text-on-secondary-container',
    dot: 'bg-secondary',
  },
  Pending: {
    container: 'bg-warning-container text-on-warning-container',
    dot: 'bg-warning',
  },
  Failed: {
    container: 'bg-error-container text-on-error-container',
    dot: 'bg-error',
  },
  Public: {
    container: 'bg-success-container text-on-success-container',
    dot: null,
  },
};

/**
 * Status or semantic pill badge.
 */
export function Badge({ status, showDot = true, className = '', children }) {
  const style = STATUS_VARIANTS[status] || STATUS_VARIANTS.Completed;

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${style.container} ${className}`}
    >
      {showDot && style.dot ? (
        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      ) : null}
      <span>{children || status}</span>
    </span>
  );
}
