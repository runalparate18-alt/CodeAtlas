import { useState } from 'react';

/**
 * Reusable form input supporting leading icons, password toggle, validation state, and helper text.
 */
export function InputField({
  label,
  labelRight,
  icon,
  type = 'text',
  error,
  successText,
  helperText,
  className = '',
  inputClassName = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  const borderClass = error
    ? 'border-error/70 focus:border-error focus:ring-error'
    : successText
      ? 'border-success/60 focus:border-primary focus:ring-primary'
      : 'border-outline-variant focus:border-primary focus:ring-primary';

  return (
    <label className={`flex flex-col gap-gutter-xs w-full ${className}`}>
      {(label || labelRight) && (
        <div className="flex items-center justify-between gap-gutter-sm">
          {label && (
            <span className="font-label text-label-md text-on-surface">{label}</span>
          )}
          {labelRight}
        </div>
      )}

      <div className="relative flex items-center">
        {icon && (
          <span
            className="material-symbols-outlined text-outline text-title-md absolute left-gutter-md pointer-events-none"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}

        <input
          type={resolvedType}
          className={`w-full rounded bg-surface-container-lowest border ${borderClass} ${
            icon ? 'pl-10' : 'px-gutter-md'
          } ${isPassword || successText || error ? 'pr-10' : 'pr-gutter-md'} py-gutter-sm font-body text-body-md text-on-surface placeholder:text-outline focus:ring-1 focus:outline-none transition-colors duration-state-change ${inputClassName}`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-gutter-sm text-outline hover:text-on-surface p-gutter-xs rounded cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        )}

        {!isPassword && successText && !error && (
          <span
            className="material-symbols-outlined text-success text-title-md absolute right-gutter-md pointer-events-none"
            aria-hidden="true"
          >
            check_circle
          </span>
        )}

        {!isPassword && error && (
          <span
            className="material-symbols-outlined text-error text-title-md absolute right-gutter-md pointer-events-none"
            aria-hidden="true"
          >
            error
          </span>
        )}
      </div>

      {error ? (
        <span className="font-body text-body-sm text-error">{error}</span>
      ) : successText ? (
        <span className="font-body text-body-sm text-success">{successText}</span>
      ) : helperText ? (
        <span className="font-body text-body-sm text-on-surface-variant">{helperText}</span>
      ) : null}
    </label>
  );
}
