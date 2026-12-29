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

function PawIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="7" cy="8" r="1.7" />
      <circle cx="12" cy="6.5" r="1.7" />
      <circle cx="17" cy="8" r="1.7" />
      <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
    </svg>
  );
}

export default function CategoryNav({ categories = [], extraItems = [], embedded = false }) {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [panelStyle, setPanelStyle] = useState(null);
  const [morePanelStyle, setMorePanelStyle] = useState(null);
  const containerRef = useRef(null);
  const navRef = useRef(null);
  const moreButtonRef = useRef(null);
  const pathname = usePathname();
  const anyOpen = open || moreOpen;

  const computePanelStyle = () => {
    const container = containerRef.current;
    const nav = navRef.current;
    if (!container || !nav || typeof window === 'undefined') return null;
    const containerRect = container.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    const width = Math.min(896, Math.max(280, window.innerWidth - 32));
    const center = navRect.left + navRect.width / 2;
    const maxLeft = Math.max(16, window.innerWidth - width - 16);
    const viewportLeft = Math.min(Math.max(center - width / 2, 16), maxLeft);
    return { width, left: viewportLeft - containerRect.left };
  };

  const computeMorePanelStyle = () => {
    const container = containerRef.current;
    const button = moreButtonRef.current;
    if (!container || !button || typeof window === 'undefined') return null;
    const containerRect = container.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const width = Math.min(224, Math.max(176, window.innerWidth - 24));
    const preferredLeft = buttonRect.right - containerRect.left - width;
    const maxLeft = Math.max(8, window.innerWidth - width - 12 - containerRect.left);
    const left = Math.min(Math.max(preferredLeft, 8), maxLeft);
    return { width, left };
  };

  const toggleCategories = () => {
    if (open) {
      setOpen(false);
      return;
    }
    setPanelStyle(computePanelStyle());
    setMoreOpen(false);
    setOpen(true);
  };

  const toggleMore = () => {
    if (moreOpen) {
      setMoreOpen(false);
      return;
    }
    setMorePanelStyle(computeMorePanelStyle());
    setOpen(false);
    setMoreOpen(true);
  };

  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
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
    if (!moreOpen) return undefined;
    const updatePosition = () => setMorePanelStyle(computeMorePanelStyle());
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [moreOpen]);

  useEffect(() => {
    if (!anyOpen) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
        setMoreOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setMoreOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [anyOpen]);

  const linkClass =
    'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-extrabold text-brand-ink/75 transition hover:bg-brand-cream hover:text-brand-ink sm:gap-1.5 sm:px-3.5 sm:text-[13px]';

  return (
    <div
      ref={containerRef}
      className={`relative ${embedded ? '' : 'border-t border-border/70 bg-background'}`}
    >
      <div className={embedded ? '' : 'container-page py-2'}>
        <nav
          ref={navRef}
          aria-label="Navegación principal"
          className="no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-brand-ink/10 bg-white p-1 shadow-[0_14px_35px_-26px_rgba(23,33,43,0.55)] sm:gap-1"
        >
          <button
            type="button"
            onClick={toggleCategories}
            aria-expanded={open}
            aria-controls="category-nav-panel"
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-extrabold transition sm:gap-1.5 sm:px-3.5 sm:text-[13px] ${
              open
                ? 'bg-brand-ink text-white'
                : 'text-brand-ink hover:bg-brand-cream'
            }`}
          >
            Productos
            <Chevron open={open} />
          </button>

          <Link
            href="/ofertas"
            className={linkClass}
            aria-current={pathname === '/ofertas' ? 'page' : undefined}
          >
            <span
              className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-brand-coral sm:inline-block"
              aria-hidden="true"
            />
            Ofertas
          </Link>

          <Link
            href="/seguimiento"
            className="hidden shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-extrabold text-brand-ink/75 transition hover:bg-brand-cream hover:text-brand-ink sm:inline-flex"
            aria-current={pathname?.startsWith('/seguimiento') ? 'page' : undefined}
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal"
              aria-hidden="true"
            />
            Seguí tu pedido
          </Link>

          <Link
            href="/suscripcion"
            aria-current={pathname?.startsWith('/suscripcion') ? 'page' : undefined}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-brand-orange to-brand-coral px-2.5 py-1.5 text-[11px] font-black text-white shadow-[0_12px_25px_-14px_rgba(252,139,44,0.9)] transition hover:brightness-105 sm:gap-1.5 sm:px-4 sm:text-[13px]"
          >
            <PawIcon className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
            <span className="sm:hidden">Suscripción</span>
            <span className="hidden sm:inline">Suscripción al Club Poroto</span>
          </Link>

          {extraItems.length ? (
            <button
              ref={moreButtonRef}
              type="button"
              onClick={toggleMore}
              aria-expanded={moreOpen}
              aria-controls="more-nav-panel"
              className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2.5 py-1.5 text-[11px] font-extrabold transition sm:gap-1 sm:px-3.5 sm:text-[13px] ${
                moreOpen
                  ? 'bg-brand-ink text-white'
                  : 'text-brand-ink/75 hover:bg-brand-cream hover:text-brand-ink'
              }`}
            >
              Más
              <Chevron open={moreOpen} />
            </button>
          ) : null}
        </nav>
      </div>

      <div
        id="category-nav-panel"
        hidden={!open}
        style={panelStyle || undefined}
        className={`absolute top-full z-50 mt-2 overflow-hidden rounded-[1.75rem] border border-brand-ink/10 bg-white shadow-[0_34px_90px_-32px_rgba(23,33,43,0.45)] ${
          open ? 'animate-fade-up' : 'hidden'
        } ${panelStyle ? '' : 'left-1/2 w-[min(56rem,calc(100vw-2rem))] -translate-x-1/2'}`}
      >
          <div className="flex items-center justify-between gap-3 border-b border-brand-ink/5 bg-gradient-to-r from-brand-lilac/70 via-white to-brand-cream px-4 py-3 sm:px-5">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-brand-orange-ink">
                Tienda Poroto
              </p>
              <p className="mt-0.5 text-base font-black leading-none tracking-[-0.01em] text-brand-ink sm:text-lg">
                Categorías
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/productos"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-ink px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.08em] text-white shadow-sm transition hover:bg-brand-orange-ink sm:text-[11px]"
              >
                Ver todos
                <ArrowUpRightIcon />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar menú de categorías"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-ink/70 shadow-sm ring-1 ring-brand-ink/5 transition hover:text-brand-orange-ink"
              >
                <CloseIcon />
              </button>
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
                    className="group flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-brand-ink/5 bg-brand-cream/60 px-3 py-2 transition duration-200 hover:-translate-y-0.5 hover:border-brand-orange hover:bg-brand-orange hover:text-white hover:shadow-glow"
                  >
                    <span className="min-w-0 text-[10px] font-black uppercase leading-tight tracking-[0.04em] text-brand-ink transition group-hover:text-white sm:text-[11px]">
                      {category.name}
                    </span>
                    <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-extrabold text-brand-orange-ink shadow-sm">
                      {category.productCount}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="p-4 text-center text-xs font-bold uppercase tracking-wide text-brand-ink/70">
                Próximamente
              </p>
            )}
          </div>
      </div>

      {extraItems.length ? (
        <div
          id="more-nav-panel"
          hidden={!moreOpen}
          style={morePanelStyle || undefined}
          className={`absolute top-full z-50 mt-2 overflow-hidden rounded-2xl border border-brand-ink/10 bg-white p-1.5 shadow-[0_24px_60px_-28px_rgba(23,33,43,0.45)] ${
            moreOpen ? 'animate-fade-up' : 'hidden'
          } ${morePanelStyle ? '' : 'right-0 w-52'}`}
        >
          {extraItems.map((item) => (
            <Link
              key={item._id || item.url || item.label}
              href={item.url || '/'}
              target={item.openInNewTab ? '_blank' : undefined}
              rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
              onClick={() => setMoreOpen(false)}
              aria-current={pathname === item.url ? 'page' : undefined}
              className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-[13px] font-bold text-brand-ink transition hover:bg-brand-cream hover:text-brand-orange-ink"
            >
              {item.label}
              {item.openInNewTab ? <ArrowUpRightIcon className="h-3.5 w-3.5" /> : null}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
