'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const AUTO_CAROUSEL_MIN = 7;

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

function CategoryCard({ category }) {
  const hasImage = Boolean(category.image?.url);
  const icon = category.icon?.trim();
  const fallbackMark = icon && icon.length <= 3 ? icon : category.name.slice(0, 2).toUpperCase();

  return (
    <Link
      href={`/${category.slug}`}
      aria-label={`Ver categoría ${category.name}`}
      className="group relative flex aspect-[4/3] items-end overflow-hidden rounded-base border border-border bg-surface p-2.5 shadow-card"
    >
      {hasImage ? (
        <>
          <img
            src={category.image.url}
            alt={category.image.alt || category.name}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-surface to-secondary/10">
          <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-background/70 text-[9px] font-extrabold text-primary shadow-sm">
            {fallbackMark}
          </span>
        </div>
      )}

      <div className={`relative min-w-0 ${hasImage ? 'text-white' : 'text-text'}`}>
        <h3 className="line-clamp-2 text-[11px] font-extrabold leading-4 sm:text-xs">
          {category.name}
        </h3>
        <p className="mt-0.5 text-[9px] opacity-80 sm:text-[10px]">
          {category.productCount} productos
        </p>
      </div>
    </Link>
  );
}

export default function CategoriesSection({ section }) {
  const categories = section.data?.categories || [];
  const isCarousel = categories.length >= AUTO_CAROUSEL_MIN;
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isCarousel || paused || reduceMotion) return undefined;

    const interval = window.setInterval(() => {
      const track = trackRef.current;
      if (!track) return;

      const item = track.querySelector('[data-category-item]');
      const step = item?.offsetWidth || track.clientWidth / 3;
      const maxScroll = track.scrollWidth - track.clientWidth;

      if (track.scrollLeft >= maxScroll - 4) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 4000);

    return () => window.clearInterval(interval);
  }, [isCarousel, paused, reduceMotion]);

  if (!categories.length) return null;

  const scroll = (direction) => {
    const track = trackRef.current;
    if (!track) return;

    const item = track.querySelector('[data-category-item]');
    const step = item?.offsetWidth || track.clientWidth / 3;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section className="container-page py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Categorías</p>
          <h2 className="mt-1 text-2xl font-extrabold">
            {section.content?.title || 'Encontrá lo que buscás'}
          </h2>
          {section.content?.text ? (
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{section.content.text}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/productos" className="text-sm font-semibold text-primary hover:underline">
            Ver todo
          </Link>
          {isCarousel ? (
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                onClick={() => scroll(-1)}
                aria-label="Categorías anteriores"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted transition hover:border-primary hover:text-primary"
              >
                <ArrowIcon direction="left" />
              </button>
              <button
                type="button"
                onClick={() => scroll(1)}
                aria-label="Categorías siguientes"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted transition hover:border-primary hover:text-primary"
              >
                <ArrowIcon direction="right" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {isCarousel ? (
        <div
          className="mt-4"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          onPointerDown={() => setPaused(true)}
          onPointerUp={() => setPaused(false)}
        >
          <div
            ref={trackRef}
            role="region"
            aria-label="Carrusel de categorías"
            className="flex snap-x snap-mandatory overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category) => (
              <div
                key={category.id}
                data-category-item
                className="w-1/3 shrink-0 snap-start px-1 sm:w-1/4 lg:w-1/6"
              >
                <CategoryCard category={category} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </section>
  );
}
