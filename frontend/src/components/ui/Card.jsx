/**
 * Reusable surface card container.
 */
export function Card({ variant = 'default', className = '', children, ...props }) {
  const styles = {
    default: 'bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg',
    elevated:
      'bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg shadow-lg',
    low: 'bg-surface-container-low border border-outline-variant/60 rounded-md p-gutter-lg',
    interactive:
      'bg-surface-container border border-outline-variant/60 rounded-md p-gutter-md hover:border-primary/50 hover:bg-surface-container-high transition-colors duration-state-change',
  };

  return (
    <article className={`${styles[variant] || styles.default} ${className}`} {...props}>
      {children}
    </article>
  );
}
