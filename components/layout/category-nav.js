'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

function Chevron({ open }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`}
    >
      <path d="m5 7.5 5 5 5-5" />
    </svg>
  );
}

function ArrowUpRightIcon({ className = 'h-3.5 w-3.5' }) {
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
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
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

export default function CategoryNav({ categories = [], extraItems = [], embedded = false }) {
  const [open, setOpen] = useState(false);
  const [panelStyle, setPanelStyle] = useState(null);
  const containerRef = useRef(null);
  const pathname = usePathname();

  const computePanelStyle = () => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return null;
    const rect = container.getBoundingClientRect();
    const width = Math.min(896, Math.max(280, window.innerWidth - 32));
    const center = rect.left + rect.width / 2;
    const maxLeft = Math.max(16, window.innerWidth - width - 16);
    const viewportLeft = Math.min(Math.max(center - width / 2, 16), maxLeft);
    return { width, left: viewportLeft - rect.left };
  };

  const toggleOpen = () => {
    if (!open) setPanelStyle(computePanelStyle());
    setOpen((value) => !value);
  };

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const updatePosition = () => setPanelStyle(computePanelStyle());
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const linkClass = embedded
    ? 'whitespace-nowrap rounded-full px-2.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.06em] text-brand-ink/65 transition hover:bg-brand-cream hover:text-brand-ink xl:text-xs'
    : 'whitespace-nowrap rounded-full px-3 py-2 text-xs font-extrabold uppercase tracking-[0.06em] text-text transition hover:bg-surface hover:text-primary';
  const strongLinkClass = embedded
    ? 'whitespace-nowrap rounded-full bg-brand-cream/70 px-2.5 py-2 text-[11px] font-black uppercase tracking-[0.06em] text-brand-ink transition hover:bg-brand-orange hover:text-white xl:text-xs'
    : 'whitespace-nowrap rounded-full px-3 py-2 text-xs font-black uppercase tracking-[0.06em] text-text transition hover:bg-surface hover:text-primary';

  return (
    <div className={embedded ? '' : 'border-t border-border/70 bg-background'}>
      <div ref={containerRef} className={embedded ? 'relative' : 'container-page relative py-2'}>
        <nav
          className={`flex items-center gap-0.5 overflow-x-auto no-scrollbar lg:flex-wrap lg:justify-center lg:overflow-visible ${
            embedded ? 'py-1 lg:py-0' : 'flex-wrap py-2'
          }`}
          aria-label="Categorías y navegación"
        >
          <Link href="/" className={linkClass}>
            Inicio
          </Link>

          <button
            type="button"
            onClick={toggleOpen}
            aria-expanded={open}
            aria-controls="category-nav-panel"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.06em] transition xl:text-xs ${
              open
                ? 'bg-brand-orange text-white shadow-glow'
                : 'border border-brand-ink/10 bg-white text-brand-ink hover:border-brand-orange hover:text-brand-orange'
            }`}
          >
            Productos
            <Chevron open={open} />
          </button>

          <Link href="/productos?offers=true" className={strongLinkClass}>
            Ofertas
          </Link>

          <Link href="/suscripcion" className={strongLinkClass}>
            Suscripción al Club Poroto
          </Link>

          {extraItems.map((item) => (
            <Link
              key={item._id || item.url || item.label}
              href={item.url || '/'}
              target={item.openInNewTab ? '_blank' : undefined}
              rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
              className={linkClass}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {open ? (
          <div
            id="category-nav-panel"
            style={panelStyle || undefined}
            className={`absolute top-full z-50 mt-3 animate-fade-up overflow-hidden rounded-[1.75rem] border border-brand-ink/10 bg-white shadow-[0_34px_90px_-32px_rgba(23,33,43,0.45)] ${
              panelStyle ? '' : 'left-1/2 w-[min(56rem,calc(100vw-2rem))] -translate-x-1/2'
            }`}
          >
            <div className="relative overflow-hidden bg-gradient-to-r from-brand-orange via-brand-orange to-brand-coral px-4 py-4 text-white sm:px-5">
              <span
                className="pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full bg-white/20 blur-2xl"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute -bottom-12 left-1/3 h-24 w-24 rounded-full bg-brand-sun/40 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-white/80">
                    Tienda Poroto
                  </p>
                  <p className="mt-0.5 text-base font-black uppercase leading-none tracking-[0.05em] sm:text-lg">
                    Categorías
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/productos"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.08em] text-brand-orange shadow-sm transition hover:bg-brand-cream sm:text-[11px]"
                  >
                    Ver todos
                    <ArrowUpRightIcon />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Cerrar menú de categorías"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
            </div>

            <div className="max-h-[min(62vh,430px)] overflow-y-auto p-3 sm:p-4">
              {categories.length ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {categories.map((category) => (
                    <Link
                      key={category.id || category.slug}
                      href={`/${category.slug}`}
                      onClick={() => setOpen(false)}
                      className="group flex min-h-[46px] items-center justify-between gap-2 rounded-2xl border border-brand-ink/5 bg-brand-cream/65 px-3 py-2 transition duration-200 hover:-translate-y-0.5 hover:border-brand-orange hover:bg-brand-orange hover:shadow-glow"
                    >
                      <span className="min-w-0 text-[10px] font-black uppercase leading-tight tracking-[0.04em] text-brand-ink transition group-hover:text-white sm:text-[11px]">
                        {category.name}
                      </span>
                      <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-extrabold text-brand-orange shadow-sm transition group-hover:bg-white/25 group-hover:text-white">
                        {category.productCount}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="p-4 text-center text-xs font-bold uppercase tracking-wide text-brand-ink/50">
                  Próximamente
                </p>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
