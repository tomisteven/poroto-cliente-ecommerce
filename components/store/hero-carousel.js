'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import ScrambleText from './scramble-text';
import { buildInverseTextMask, inverseMaskStyle } from '@/lib/hero-mask';

const DEFAULT_BANNER = {
  title: 'Alimento de calidad para tu mejor amigo',
  subtitle: 'Comprá por kilo o en bolsa cerrada',
  text: '',
  link: '/productos',
  buttonText: 'Ver productos',
  rotationSeconds: 5,
};

function clamp(value, min, max) {
  const number = Number(value);
  return Math.min(Math.max(Number.isFinite(number) ? number : min, min), max);
}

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
  const [isMobile, setIsMobile] = useState(false);
  const touchStart = useRef(null);
  const videoRefs = useRef([]);
  const maskVideoRefs = useRef([]);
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
    const media = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === safeActive && !reduceMotion) {
        const playback = video.play();
        if (playback?.catch) playback.catch(() => {});
      } else {
        video.pause();
      }
    });
    maskVideoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === safeActive && !reduceMotion) {
        const playback = video.play();
        if (playback?.catch) playback.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [reduceMotion, safeActive, total]);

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
          const desktopVideo = banner.videoDesktop?.url ? banner.videoDesktop : null;
          const mobileVideo = banner.videoMobile?.url ? banner.videoMobile : null;
          const video = desktopVideo || mobileVideo;
          const activeVideo = isMobile ? mobileVideo || desktopVideo : desktopVideo || mobileVideo;
          const titleEffect = banner.titleEffect || 'none';
          const isMaskedTitle =
            titleEffect === 'mask' && Boolean(title) && Boolean(video || image);
          let maskBackdrop = banner.maskBackdrop || 'video';
          if (maskBackdrop === 'video' && !video) maskBackdrop = image ? 'image' : 'color';
          if (maskBackdrop === 'image' && !image) maskBackdrop = video ? 'video' : 'color';
          const maskBackdropOpacity = clamp(banner.maskBackdropOpacity ?? 100, 0, 100) / 100;
          const maskBackdropBlur = clamp(banner.maskBackdropBlur ?? 24, 0, 100);
          const maskBackdropFit = banner.maskBackdropFit === 'contain' ? 'contain' : 'cover';
          const maskOverlayOpacity = clamp(banner.maskOverlayOpacity ?? 25, 0, 100) / 100;
          const maskMediaOpacity = clamp(banner.maskMediaOpacity ?? 100, 0, 100) / 100;
          const maskGradientAngle = clamp(banner.maskGradientAngle ?? 180, 0, 360);
          const titleMaskUrl = isMaskedTitle ? buildInverseTextMask(title) : '';
          const titleMaskStyle = titleMaskUrl ? inverseMaskStyle(titleMaskUrl) : null;
          const showOverlay =
            !isMaskedTitle && Boolean(image || video) && banner.darkOverlay !== false;

          return (
            <article
              key={banner.id || index}
              className={`relative w-full shrink-0 ${
                isMaskedTitle ? 'bg-black' : ''
              } ${index === safeActive ? '' : 'pointer-events-none'}`}
              aria-hidden={index === safeActive ? undefined : 'true'}
            >
              {isMaskedTitle ? (
                <>
                  {video ? (
                    <video
                      ref={(node) => {
                        maskVideoRefs.current[index] = node;
                      }}
                      src={activeVideo?.url || video.url}
                      poster={image?.url || undefined}
                      autoPlay={index === safeActive && !reduceMotion}
                      muted
                      loop
                      playsInline
                      preload="auto"
                      className={`absolute inset-0 h-full w-full ${
                        maskBackdropFit === 'contain' ? 'object-contain' : 'object-cover'
                      }`}
                      style={{ opacity: maskMediaOpacity }}
                      aria-hidden="true"
                    />
                  ) : image?.url ? (
                    <img
                      src={image.url}
                      alt=""
                      className={`absolute inset-0 h-full w-full ${
                        maskBackdropFit === 'contain' ? 'object-contain' : 'object-cover'
                      }`}
                      style={{ opacity: maskMediaOpacity }}
                      aria-hidden="true"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-accent" />
                  )}

                  <div
                    className="absolute inset-0"
                    style={{
                      ...(titleMaskStyle || {}),
                      opacity: maskBackdropOpacity,
                      ...(maskBackdrop === 'video'
                        ? {
                            backdropFilter: `blur(${maskBackdropBlur}px)`,
                            WebkitBackdropFilter: `blur(${maskBackdropBlur}px)`,
                            backgroundColor: `rgba(0, 0, 0, ${maskOverlayOpacity})`,
                          }
                        : {}),
                      ...(maskBackdrop === 'image' && image?.url
                        ? {
                            backgroundImage: `url("${image.url}")`,
                            backgroundSize:
                              maskBackdropFit === 'contain' ? 'contain' : 'cover',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat',
                          }
                        : {}),
                      ...(maskBackdrop === 'color'
                        ? { backgroundColor: banner.maskBackdropColor || '#111111' }
                        : {}),
                      ...(maskBackdrop === 'gradient'
                        ? {
                            backgroundImage: `linear-gradient(${maskGradientAngle}deg, ${
                              banner.maskGradientFrom || '#1f2937'
                            }, ${banner.maskGradientTo || '#000000'})`,
                          }
                        : {}),
                      ...(maskBackdrop === 'none' ? { backgroundColor: '#000000' } : {}),
                    }}
                    aria-hidden="true"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                </>
              ) : video && !reduceMotion ? (
                <video
                  ref={(node) => {
                    videoRefs.current[index] = node;
                  }}
                  className="absolute inset-0 h-full w-full object-cover"
                  autoPlay={index === safeActive}
                  muted
                  loop
                  playsInline
                  preload={index === safeActive ? 'auto' : 'metadata'}
                  poster={image?.url || undefined}
                  aria-hidden="true"
                >
                  {mobileVideo ? (
                    <source media="(max-width: 767px)" src={mobileVideo.url} />
                  ) : null}
                  <source src={desktopVideo?.url || mobileVideo.url} />
                </video>
              ) : image ? (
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
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-orange-500" />
              )}

              {showOverlay ? (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-slate-950/20" />
                  <div className="absolute inset-0 bg-primary/15 mix-blend-multiply" />
                </>
              ) : null}

              <div
                className={`container-page relative flex flex-col justify-center py-16 md:py-24 ${
                  isMaskedTitle
                    ? 'min-h-[560px] items-center text-center md:min-h-[680px]'
                    : 'min-h-[480px] md:min-h-[560px]'
                }`}
              >
                {hasContent ? (
                  <>
                    <p className="inline-flex w-fit rounded-button bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wide backdrop-blur">
                      {business.city ? `${business.city} · ` : ''}Retiro en local y envíos
                    </p>
                    {title ? (
                      isMaskedTitle ? (
                        <>
                          <h1 className="sr-only">{title}</h1>
                          <div
                            className="mt-4 w-full"
                            style={{ height: 'clamp(170px, 24vw, 360px)' }}
                            aria-hidden="true"
                          />
                        </>
                      ) : titleEffect === 'scramble' ? (
                        <ScrambleText
                          as="h1"
                          text={title}
                          className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl"
                        />
                      ) : (
                        <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
                          {title}
                        </h1>
                      )
                    ) : null}
                    {subtitle ? (
                      <p
                        className={`mt-4 max-w-2xl text-lg text-white/90 ${
                          isMaskedTitle ? 'mx-auto' : ''
                        }`}
                      >
                        {subtitle}
                      </p>
                    ) : null}
                    {text ? (
                      <p
                        className={`mt-2 max-w-2xl text-sm leading-7 text-white/80 md:text-base ${
                          isMaskedTitle ? 'mx-auto' : ''
                        }`}
                      >
                        {text}
                      </p>
                    ) : null}
                    <div
                      className={`mt-8 flex flex-wrap gap-3 ${
                        isMaskedTitle ? 'justify-center' : ''
                      }`}
                    >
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
