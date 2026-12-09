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

export default function CategoryNav({ categories = [], extraItems = [], embedded = false }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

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
    ? 'whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-brand-ink/70 transition hover:bg-brand-cream hover:text-brand-ink'
    : 'whitespace-nowrap rounded-button px-3 py-2 text-sm font-semibold text-text transition hover:bg-surface hover:text-primary';
  const strongLinkClass = embedded
    ? 'whitespace-nowrap rounded-full px-3 py-2 text-sm font-extrabold text-brand-ink transition hover:bg-brand-cream hover:text-brand-orange'
    : 'whitespace-nowrap rounded-button px-3 py-2 text-sm font-extrabold text-text transition hover:bg-surface hover:text-primary';

  return (
    <div className={embedded ? '' : 'border-t border-border/70 bg-background'}>
      <div ref={containerRef} className={embedded ? 'relative' : 'container-page relative py-2'}>
        <nav
          className={`flex items-center gap-0.5 overflow-x-auto no-scrollbar lg:flex-wrap lg:overflow-visible ${
            embedded ? 'py-1 lg:justify-center lg:py-0' : 'flex-wrap py-2'
          }`}
          aria-label="Categorías y navegación"
        >
          <Link href="/" className={linkClass}>
            Inicio
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="category-nav-panel"
            className={`inline-flex items-center gap-1.5 ${
              open
                ? `bg-brand-cream text-brand-ink ${linkClass}`
                : linkClass
            }`}
          >
            Productos
            <Chevron open={open} />
          </button>

          <Link href="/productos?offers=true" className={strongLinkClass}>
            Ofertas
          </Link>

          <Link href="/suscripcion" className={strongLinkClass}>
            Suscripciones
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
            className="absolute left-1/2 top-full z-50 mt-2 w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2 rounded-[1.5rem] border border-brand-ink/10 bg-background p-4 shadow-lift md:max-h-[70vh] md:overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-wide text-brand-orange">
                Todas las categorías
              </p>
              <Link
                href="/productos"
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-brand-orange hover:underline"
              >
                Ver todos los productos
              </Link>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category.id || category.slug}
                  href={`/${category.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-text transition hover:bg-brand-cream hover:text-brand-orange"
                >
                  <span>{category.name}</span>
                  <span className="text-[11px] font-medium text-muted">{category.productCount}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
