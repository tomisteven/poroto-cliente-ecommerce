'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

const SUGGESTIONS = ['Piedras', 'Alimento', 'Gato', 'Perro', 'Snack'];

function SearchIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CloseIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export default function HeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [panelStyle, setPanelStyle] = useState(null);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const panelId = useId();
  const inputId = useId();
  const headingId = useId();
  const trimmed = query.trim();
  const canSearch = trimmed.length >= 2;

  const updatePanelPosition = useCallback(() => {
    const button = buttonRef.current;
    if (!button || typeof window === 'undefined') return;
    const rect = button.getBoundingClientRect();
    const header = button.closest('header');
    const headerBottom = header ? header.getBoundingClientRect().bottom : rect.bottom;
    const width = Math.min(420, window.innerWidth - 24);
    const left = Math.min(Math.max(12, rect.right - width), window.innerWidth - width - 12);
    const preferredTop = Math.max(rect.bottom, headerBottom) + 10;
    const top = Math.max(12, Math.min(preferredTop, window.innerHeight - 236));
    setPanelStyle({
      width: Math.round(width),
      left: Math.round(left),
      top: Math.round(top),
    });
  }, []);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => buttonRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;

    updatePanelPosition();
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);

    const handleViewportChange = () => updatePanelPosition();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]')
      ).filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, close, updatePanelPosition]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const runSearch = (rawValue) => {
    const term = String(rawValue ?? query).trim();
    if (term.length < 2) {
      inputRef.current?.focus();
      return;
    }
    setQuery(term);
    close(false);
    router.push(`/buscar?q=${encodeURIComponent(term)}`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    runSearch(query);
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (open) {
            close(true);
          } else {
            updatePanelPosition();
            setOpen(true);
          }
        }}
        aria-label="Buscar productos"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        title="Buscar productos"
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
          open
            ? 'border-brand-orange bg-brand-cream text-brand-orange-ink'
            : 'border-brand-ink/10 bg-background text-brand-ink hover:border-brand-orange hover:text-brand-orange-ink'
        }`}
      >
        <SearchIcon className="h-[18px] w-[18px]" />
        <span className="sr-only">Buscar productos</span>
      </button>

      {open ? (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-brand-ink/15 backdrop-blur-[1px]"
            onMouseDown={() => close(true)}
          />
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            style={panelStyle || undefined}
            className={`fixed z-50 animate-fade-up overflow-hidden rounded-[1.6rem] border border-brand-ink/10 bg-white shadow-lift ${
              panelStyle ? '' : 'right-3 top-24 w-[min(420px,calc(100vw-24px))]'
            }`}
          >
            <div className="bg-gradient-to-r from-brand-cream via-white to-brand-lilac/60 px-4 pb-3.5 pt-3.5">
              <div className="flex items-center justify-between gap-3">
                <p
                  id={headingId}
                  className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink"
                >
                  <SearchIcon className="h-3.5 w-3.5" />
                  Buscar productos
                </p>
                <button
                  type="button"
                  onClick={() => close(true)}
                  aria-label="Cerrar buscador"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-ink/65 shadow-sm ring-1 ring-brand-ink/5 transition hover:text-brand-orange-ink"
                >
                  <CloseIcon />
                </button>
              </div>

              <form onSubmit={handleSubmit} role="search" className="mt-2.5">
                <label htmlFor={inputId} className="sr-only">
                  Buscar productos
                </label>
                <div className="relative">
                  <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink/45" />
                  <input
                    ref={inputRef}
                    id={inputId}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Alimento, piedritas…"
                    autoComplete="off"
                    enterKeyHint="search"
                    aria-describedby={trimmed.length === 1 ? `${inputId}-hint` : undefined}
                    className="h-12 w-full rounded-full border border-brand-ink/10 bg-white pl-10 pr-[5.5rem] text-sm font-semibold text-brand-ink shadow-[inset_0_1px_2px_rgba(23,33,43,0.04)] outline-none transition placeholder:font-medium placeholder:text-brand-ink/40 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/15"
                  />
                  <button
                    type="submit"
                    disabled={!canSearch}
                    className="absolute right-1.5 top-1/2 inline-flex h-9 -translate-y-1/2 items-center rounded-full bg-brand-ink px-4 text-xs font-extrabold text-white transition hover:bg-brand-ink/90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Buscar
                  </button>
                </div>
              </form>
            </div>

            <div className="px-4 py-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-ink/45">
                Búsquedas rápidas
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => runSearch(term)}
                    className="inline-flex h-8 items-center rounded-full border border-brand-ink/10 bg-brand-cream/60 px-3 text-[11px] font-bold text-brand-ink/75 transition hover:border-brand-orange hover:bg-white hover:text-brand-orange-ink"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {trimmed.length === 1 ? (
              <p
                id={`${inputId}-hint`}
                role="status"
                className="px-4 pb-3 text-[11px] font-semibold text-brand-orange-ink"
              >
                Escribí al menos 2 letras para buscar.
              </p>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
