const VARIANT_CLASSES = {
  primary:
    'bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container',
  secondary:
    'bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-container-highest',
  tertiary:
    'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high',
  destructive:
    'bg-error-container text-on-error-container border border-error/30 hover:bg-error hover:text-on-error',
  icon: 'w-9 h-9 bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container',
};

/**
 * Reusable button matching CodeAtlas Precision Dark design tokens.
 */
export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-gutter-sm rounded font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  const padding = variant === 'icon' ? '' : 'px-gutter-md py-gutter-sm';

  return (
    <button
      type={type}
      className={`${base} ${padding} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
