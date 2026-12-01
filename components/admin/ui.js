'use client';

import { useEffect, useId } from 'react';

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="text-sm font-semibold text-primary">{eyebrow}</p> : null}
        <h1 className="mt-1 text-3xl font-extrabold">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const ALERT_TONES = {
  info: 'border-accent/30 bg-accent/10 text-accent',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-secondary/30 bg-secondary/10 text-secondary',
  error: 'border-error/30 bg-error/10 text-error',
};

export function Alert({ tone = 'info', title, children }) {
  return (
    <div className={`rounded-base border px-4 py-3 text-sm ${ALERT_TONES[tone] || ALERT_TONES.info}`}>
      {title ? <p className="font-bold">{title}</p> : null}
      {children ? <div className={title ? 'mt-1' : ''}>{children}</div> : null}
    </div>
  );
}

const BADGE_TONES = {
  success: 'bg-success/10 text-success',
  warning: 'bg-secondary/10 text-secondary',
  error: 'bg-error/10 text-error',
  info: 'bg-accent/10 text-accent',
  neutral: 'bg-surface text-muted',
};

export function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
        BADGE_TONES[tone] || BADGE_TONES.neutral
      }`}
    >
      {children}
    </span>
  );
}

export function Spinner({ label = 'Cargando...' }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted">
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary"
        role="status"
        aria-label={label}
      />
      {label}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="surface-card p-10 text-center">
      <p className="text-lg font-bold">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Field({ label, htmlFor, hint, error, required, children }) {
  return (
    <div>
      <label className="field-label" htmlFor={htmlFor}>
        {label}
        {required ? <span className="ml-1 text-error">*</span> : null}
      </label>
      {children}
      {error ? <p className="mt-1 text-xs font-semibold text-error">{error}</p> : null}
      {!error && hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
      <p className="text-muted">
        Página {pagination.page} de {pagination.pages} · {pagination.total} registros
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-outline px-4 py-2 text-xs"
          onClick={() => onPageChange(pagination.page - 1)}
          disabled={pagination.page <= 1}
        >
          Anterior
        </button>
        <button
          type="button"
          className="btn-outline px-4 py-2 text-xs"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={pagination.page >= pagination.pages}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, footer, size = 'lg' }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-text/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-card border border-border bg-background shadow-card sm:rounded-card ${
          sizes[size] || sizes.lg
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h2 id={titleId} className="text-lg font-extrabold">
              {title}
            </h2>
            {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-border px-2.5 py-1 text-sm font-bold text-muted transition hover:border-error hover:text-error"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-5 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
