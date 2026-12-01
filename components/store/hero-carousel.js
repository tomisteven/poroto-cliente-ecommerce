'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const DEFAULT_BANNER = {
  title: 'Alimento de calidad para tu mejor amigo',
  subtitle: 'Comprá por kilo o en bolsa cerrada',
  text: '',
  link: '/productos',
  buttonText: 'Ver productos',
  rotationSeconds: 5,
};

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

export default function HeroCarousel({ section, settings = {} }) {
  const usingDefault = !section.data?.banners?.length;
  const banners = usingDefault ? [DEFAULT_BANNER] : section.data.banners;
  const business = settings.business || {};
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touchStart = useRef(null);
  const total = banners.length;
  const safeActive = active % total;
  const current = banners[safeActive] || DEFAULT_BANNER;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (total < 2 || paused || reduceMotion) return undefined;

    const seconds = Math.max(2, Number(current.rotationSeconds) || 5);
    const timer = window.setTimeout(() => {
      setActive((value) => (value + 1) % total);
    }, seconds * 1000);

    return () => window.clearTimeout(timer);
  }, [current.rotationSeconds, paused, reduceMotion, safeActive, total]);

  const goTo = (index) => setActive((index + total) % total);
  const previous = () => goTo(safeActive - 1);
  const next = () => goTo(safeActive + 1);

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
    <section
      className="relative overflow-hidden bg-primary text-primary-contrast"
      aria-roledescription="carrusel"
      aria-label="Banners de portada"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
      onPointerCancel={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${safeActive * 100}%)` }}
      >
        {banners.map((banner, index) => {
          const title = banner.title || '';
          const subtitle = banner.subtitle || '';
          const text = banner.text || '';
          const link = banner.link || '';
          const buttonText = banner.buttonText || '';
          const hasContent = Boolean(title || subtitle || text || link || buttonText);
          const showPrimaryButton = Boolean(link || buttonText);
          const desktopImage = banner.imageDesktop?.url ? banner.imageDesktop : null;
          const mobileImage = banner.imageMobile?.url ? banner.imageMobile : null;
          const image = desktopImage || mobileImage;
          const showOverlay = Boolean(image) && banner.darkOverlay !== false;

          return (
            <article
              key={banner.id || index}
              className={`relative w-full shrink-0 ${index === safeActive ? '' : 'pointer-events-none'}`}
              aria-hidden={index === safeActive ? undefined : 'true'}
            >
              {image ? (
                <>
                  <picture className="absolute inset-0">
                    {mobileImage ? (
                      <source media="(max-width: 767px)" srcSet={mobileImage.url} />
                    ) : null}
                    <img
                      src={desktopImage?.url || mobileImage.url}
                      alt={desktopImage?.alt || mobileImage?.alt || title}
                      className="h-full w-full object-cover"
                      loading="eager"
                      fetchPriority={index === 0 ? 'high' : 'low'}
                      decoding="async"
                    />
                  </picture>
                  {showOverlay ? (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-slate-950/20" />
                      <div className="absolute inset-0 bg-primary/15 mix-blend-multiply" />
                    </>
                  ) : null}
                </>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-orange-500" />
              )}

              <div className="container-page relative flex min-h-[480px] flex-col justify-center py-16 md:min-h-[560px] md:py-24">
                {hasContent ? (
                  <>
                    <p className="inline-flex w-fit rounded-button bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wide backdrop-blur">
                      {business.city ? `${business.city} · ` : ''}Retiro en local y envíos
                    </p>
                    {title ? (
                      <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
                        {title}
                      </h1>
                    ) : null}
                    {subtitle ? (
                      <p className="mt-4 max-w-2xl text-lg text-white/90">{subtitle}</p>
                    ) : null}
                    {text ? (
                      <p className="mt-2 max-w-2xl text-sm leading-7 text-white/80 md:text-base">
                        {text}
                      </p>
                    ) : null}
                    <div className="mt-8 flex flex-wrap gap-3">
                      {showPrimaryButton ? (
                        <Link
                          href={link || '/productos'}
                          tabIndex={index === safeActive ? undefined : -1}
                          className="btn bg-white text-primary hover:brightness-95"
                        >
                          {buttonText || 'Ver más'}
                        </Link>
                      ) : null}
                      <Link
                        href="/productos"
                        tabIndex={index === safeActive ? undefined : -1}
                        className="btn border border-white/40 text-white hover:bg-white/10"
                      >
                        Ver catálogo
                      </Link>
                    </div>
                  </>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      {total > 1 ? (
        <>
          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-slate-950/25 px-3 py-2 backdrop-blur">
            {banners.map((banner, index) => (
              <button
                key={banner.id || index}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Ir al banner ${index + 1} de ${total}`}
                aria-current={index === safeActive ? 'true' : undefined}
                className={`h-2 rounded-full transition-all ${
                  index === safeActive ? 'w-7 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={previous}
            aria-label="Banner anterior"
            className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/30 text-white backdrop-blur transition hover:bg-slate-950/50 sm:flex"
          >
            <ArrowIcon direction="left" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Banner siguiente"
            className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/30 text-white backdrop-blur transition hover:bg-slate-950/50 sm:flex"
          >
            <ArrowIcon direction="right" />
          </button>
        </>
      ) : null}
    </section>
  );
}
