'use client';

import { useEffect, useRef, useState } from 'react';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';

function ArrowIcon({ direction, className = 'h-5 w-5' }) {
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

function GalleryArrow({ direction, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-brand-ink/5 bg-white/95 text-brand-ink shadow-soft backdrop-blur transition hover:scale-105 hover:border-brand-orange hover:text-brand-orange-ink ${
        direction === 'left' ? 'left-2 sm:left-3' : 'right-2 sm:right-3'
      }`}
    >
      <ArrowIcon direction={direction} />
    </button>
  );
}

export default function ProductGallery({ images = [], name = 'Producto' }) {
  const gallery = (Array.isArray(images) ? images : []).filter((image) => image?.url);
  const [active, setActive] = useState(0);
  const touchStart = useRef(null);
  const thumbnailRefs = useRef([]);
  const total = gallery.length;
  const safeActive = total ? Math.min(active, total - 1) : 0;

  useEffect(() => {
    if (total < 2) return;
    thumbnailRefs.current[safeActive]?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [safeActive, total]);

  if (!total) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-brand-sun/30 via-brand-cream to-brand-rose/40 text-6xl">
        🐾
      </div>
    );
  }

  const goTo = (index) => {
    setActive((index + total) % total);
  };

  const next = () => goTo(safeActive + 1);
  const previous = () => goTo(safeActive - 1);

  const handleTouchStart = (event) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    if (!touchStart.current) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.current.x;
    const deltaY = touch.clientY - touchStart.current.y;
    touchStart.current = null;

    if (Math.abs(deltaX) < 45 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    if (deltaX < 0) next();
    else previous();
  };

  return (
    <div role="region" aria-roledescription="carrusel" aria-label={`Imágenes de ${name}`}>
      <div
        className="group relative aspect-square overflow-hidden rounded-[1.4rem] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            previous();
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            next();
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {gallery.map((image, index) => (
          <img
            key={image.publicId || image.url || index}
            src={optimizedImageUrl(image.url, 1100)}
            srcSet={optimizedImageSrcSet(image.url, [600, 1100])}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 50vw, 620px"
            alt={image.alt || `${name} - imagen ${index + 1}`}
            aria-hidden={index === safeActive ? undefined : 'true'}
            className={`absolute inset-0 h-full w-full select-none object-contain p-3 transition duration-300 ease-out sm:p-6 ${
              index === safeActive
                ? 'z-10 scale-100 opacity-100'
                : 'pointer-events-none z-0 scale-[0.985] opacity-0'
            }`}
            loading="eager"
            fetchPriority={index === 0 ? 'high' : 'auto'}
            decoding="async"
            draggable={false}
          />
        ))}

        {total > 1 ? (
          <>
            <GalleryArrow direction="left" onClick={previous} label="Imagen anterior" />
            <GalleryArrow direction="right" onClick={next} label="Imagen siguiente" />
            <span
              className="absolute right-3 top-3 z-20 rounded-full bg-brand-sun px-2.5 py-1 text-[11px] font-extrabold text-brand-ink shadow-sm"
              aria-live="polite"
            >
              {safeActive + 1} / {total}
            </span>
          </>
        ) : null}
      </div>

      {total > 1 ? (
        <>
          <div
            className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1"
            aria-label="Miniaturas de imágenes"
          >
            {gallery.map((image, index) => (
              <button
                key={image.publicId || image.url || index}
                ref={(node) => {
                  thumbnailRefs.current[index] = node;
                }}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Ver imagen ${index + 1} de ${total}`}
                aria-current={index === safeActive ? 'true' : undefined}
                className={`relative aspect-square h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition sm:h-20 sm:w-20 ${
                  index === safeActive
                    ? 'border-brand-orange ring-2 ring-brand-orange/20'
                    : 'border-white shadow-sm hover:border-brand-orange/40'
                }`}
              >
                <img
                  src={optimizedImageUrl(image.url, 160)}
                  alt={image.alt || `${name} - imagen ${index + 1}`}
                  className="h-full w-full object-contain p-1.5"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </button>
            ))}
          </div>
          <p className="mt-2 text-center text-[11px] font-semibold text-muted sm:hidden">
            Deslizá la imagen o tocá una miniatura para ver más.
          </p>
        </>
      ) : null}
    </div>
  );
}
