'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { normalizeProductDisplay } from '@/lib/product-display';
import ProductCard from './product-card';

const TONES = {
  orange: {
    eyebrow: 'text-brand-orange-ink',
    pill: 'bg-brand-orange/10 text-brand-orange-ink',
    dot: 'bg-brand-orange',
    link: 'text-brand-orange-ink',
    arrow: 'hover:border-brand-orange hover:text-brand-orange-ink',
  },
  coral: {
    eyebrow: 'text-brand-coral-ink',
    pill: 'bg-brand-coral/10 text-brand-coral-ink',
    dot: 'bg-brand-coral',
    link: 'text-brand-coral-ink',
    arrow: 'hover:border-brand-coral hover:text-brand-coral-ink',
  },
  teal: {
    eyebrow: 'text-brand-teal-ink',
    pill: 'bg-brand-teal/10 text-brand-teal-ink',
    dot: 'bg-brand-teal',
    link: 'text-brand-teal-ink',
    arrow: 'hover:border-brand-teal hover:text-brand-teal-ink',
  },
  purple: {
    eyebrow: 'text-brand-purple-ink',
    pill: 'bg-brand-purple/10 text-brand-purple-ink',
    dot: 'bg-brand-purple',
    link: 'text-brand-purple-ink',
    arrow: 'hover:border-brand-purple hover:text-brand-purple-ink',
  },
};

function ArrowIcon({ direction, className = 'h-4 w-4' }) {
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
      {direction === 'left' ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
    </svg>
  );
}

export default function ProductCarousel({
  products = [],
  title = 'Destacados',
  subtitle = 'Selección',
  href = '/productos',
  linkLabel = 'Ver todos',
  tone = 'orange',
  band = false,
  display,
}) {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const palette = TONES[tone] || TONES.orange;
  const productDisplay = normalizeProductDisplay(display);

  const updateEdges = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  };

  useEffect(() => {
    updateEdges();
    const track = trackRef.current;
    if (!track) return undefined;

    const observer = new ResizeObserver(updateEdges);
    observer.observe(track);
    track.addEventListener('scroll', updateEdges, { passive: true });

    return () => {
      observer.disconnect();
      track.removeEventListener('scroll', updateEdges);
    };
  }, [products.length]);

  if (!products.length) return null;

  const scroll = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const item = track.querySelector('[data-product-item]');
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 16;
    const step = (item?.offsetWidth || track.clientWidth * 0.8) + gap;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section
      className={
        band
          ? 'relative overflow-hidden bg-brand-rose/55 py-12 md:py-14'
          : 'py-10 md:py-12'
      }
    >
      {band ? (
        <>
          <span
            className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-brand-coral/15 blur-3xl"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-brand-sun/25 blur-3xl"
            aria-hidden="true"
          />
        </>
      ) : null}

      <div className="container-page relative">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] ${palette.pill}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${palette.dot}`} />
              {subtitle}
            </span>
            <h2 className="mt-3 max-w-2xl text-2xl font-black text-balance text-brand-ink md:text-3xl">
              {title}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={href}
              className={`hidden text-sm font-extrabold hover:underline sm:inline ${palette.link}`}
            >
              {linkLabel}
            </Link>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scroll(-1)}
                disabled={!canPrev}
                aria-label="Productos anteriores"
                className={`flex h-10 w-10 items-center justify-center rounded-full border border-brand-ink/10 bg-white text-brand-ink shadow-sm transition disabled:cursor-not-allowed disabled:opacity-35 ${palette.arrow}`}
              >
                <ArrowIcon direction="left" />
              </button>
              <button
                type="button"
                onClick={() => scroll(1)}
                disabled={!canNext}
                aria-label="Productos siguientes"
                className={`flex h-10 w-10 items-center justify-center rounded-full border border-brand-ink/10 bg-white text-brand-ink shadow-sm transition disabled:cursor-not-allowed disabled:opacity-35 ${palette.arrow}`}
              >
                <ArrowIcon direction="right" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          role="region"
          aria-label={`Carrusel de ${title}`}
          data-mobile-cols={productDisplay.mobileColumns}
          data-desktop-cols={productDisplay.desktopColumns}
          className="product-carousel-track no-scrollbar mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 lg:gap-4"
        >
          {products.map((product) => (
            <div
              key={product.id}
              data-product-item
              className="shrink-0 snap-start"
            >
              <ProductCard product={product} model={productDisplay.cardModel} />
            </div>
          ))}
        </div>

        <Link
          href={href}
          className={`mt-4 inline-block text-sm font-extrabold hover:underline sm:hidden ${palette.link}`}
        >
          {linkLabel}
        </Link>
      </div>
    </section>
  );
}
