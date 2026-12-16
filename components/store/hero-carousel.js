'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import ScrambleText from './scramble-text';
import { buildInverseTextMask, buildTextOutline, inverseMaskStyle } from '@/lib/hero-mask';
import { formatCurrency } from '@/lib/format';

const DEFAULT_ROTATION_SECONDS = 5;

function clamp(value, min, max) {
  const number = Number(value);
  return Math.min(Math.max(Number.isFinite(number) ? number : min, min), max);
}

function safeColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(String(value || '')) ? value : fallback;
}

function splitTitle(title = '') {
  const words = String(title).trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [String(title).trim(), ''];
  const cut = Math.max(1, Math.min(words.length - 1, Math.round(words.length * 0.45)));
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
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

function ArrowUpRightIcon({ className = 'h-4 w-4' }) {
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
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function SlidesMedia({ video, image, activeVideo, active, index, onVideoRef, reduceMotion }) {
  if (video && !reduceMotion) {
    return (
      <video
        ref={(node) => {
          onVideoRef(index, node);
        }}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay={active}
        muted
        loop
        playsInline
        preload={active ? 'auto' : 'metadata'}
        poster={image?.url || undefined}
        aria-hidden="true"
      >
        <source src={activeVideo?.url || video.url} />
      </video>
    );
  }

  if (image?.url) {
    return (
      <img
        src={image.url}
        alt={image.alt || ''}
        className="absolute inset-0 h-full w-full object-cover"
        loading="eager"
        fetchPriority={index === 0 ? 'high' : 'low'}
        decoding="async"
      />
    );
  }

  return (
    <div
      className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-accent"
      aria-hidden="true"
    />
  );
}

export default function HeroCarousel({ section, settings = {} }) {
  const banners = section.data?.banners?.length ? section.data.banners : [];
  const business = settings.business || {};
  const heroColors = settings.themeColors || {};
  const heroTitleColor = safeColor(heroColors.heroTitle, '#17212b');
  const heroTitleAccentColor = safeColor(heroColors.heroTitleAccent, '#fc8b2c');
  const heroSubtitleColor = safeColor(heroColors.heroSubtitle, '#17212b');
  const heroEyebrowColor = safeColor(heroColors.heroEyebrow, '#17212b');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const touchStart = useRef(null);
  const videoRefs = useRef([]);
  const maskVideoRefs = useRef([]);
  const total = banners.length;
  const safeActive = total ? active % total : 0;
  const current = banners[safeActive] || null;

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

    const seconds = Math.max(2, Number(current?.rotationSeconds) || DEFAULT_ROTATION_SECONDS);
    const timer = window.setTimeout(() => {
      setActive((value) => (value + 1) % total);
    }, seconds * 1000);

    return () => window.clearTimeout(timer);
  }, [current?.rotationSeconds, paused, reduceMotion, safeActive, total]);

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

  if (!total) return null;

  const renderDots = (dark = false) =>
    total > 1 ? (
      <div className="flex items-center gap-1.5">
        {banners.map((banner, index) => (
          <button
            key={banner.id || index}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Ir al banner ${index + 1} de ${total}`}
            aria-current={index === safeActive ? 'true' : undefined}
            className={`h-2 rounded-full transition-all ${
              index === safeActive
                ? `w-7 ${dark ? 'bg-white' : 'bg-primary'}`
                : `w-2 ${dark ? 'bg-white/45 hover:bg-white/75' : 'bg-text/20 hover:bg-text/40'}`
            }`}
          />
        ))}
      </div>
    ) : null;

  return (
    <section
      className="relative overflow-hidden bg-background"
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
          const titleLines = splitTitle(title);
          const subtitle = banner.subtitle || '';
          const text = banner.text || '';
          const link = banner.link || '';
          const buttonText = banner.buttonText || '';
          const hasContent = Boolean(title || subtitle || text || link || buttonText);
          const showPrimaryButton = Boolean(link || buttonText);
          const desktopImage = banner.imageDesktop?.url ? banner.imageDesktop : null;
          const mobileImage = banner.imageMobile?.url ? banner.imageMobile : null;
          const image = isMobile && mobileImage ? mobileImage : desktopImage || mobileImage;
          const desktopVideo = banner.videoDesktop?.url ? banner.videoDesktop : null;
          const mobileVideo = banner.videoMobile?.url ? banner.videoMobile : null;
          const video = desktopVideo || mobileVideo;
          const activeVideo = isMobile ? mobileVideo || desktopVideo : desktopVideo || mobileVideo;
          const titleEffect = banner.titleEffect || 'none';
          const titleLineClass =
            'block text-[2.25rem] font-black leading-[0.96] tracking-[-0.03em] sm:text-[3.15rem] lg:text-[3.3rem] xl:text-[3.55rem]';
          const freeShippingMin = Number(settings.shipping?.freeShippingMin) || 0;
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
          const maskOutlineWidth = clamp(banner.maskOutlineWidth ?? 8, 0, 40);
          const titleOutlineUrl =
            isMaskedTitle &&
            banner.maskOutlineEnabled !== false &&
            maskOutlineWidth > 0
              ? buildTextOutline(title, {
                  color: banner.maskOutlineColor || '#ffffff',
                  width: maskOutlineWidth,
                })
              : '';

          return (
            <article
              key={banner.id || index}
              className={`relative w-full shrink-0 ${
                isMaskedTitle ? 'bg-black' : 'bg-background'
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
                  {titleOutlineUrl ? (
                    <img
                      src={titleOutlineUrl}
                      alt=""
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      style={{ filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.45))' }}
                      aria-hidden="true"
                    />
                  ) : null}

                  <div className="container-page relative flex min-h-[560px] flex-col items-center justify-center py-16 text-center text-white md:min-h-[680px]">
                    {hasContent ? (
                      <>
                        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] backdrop-blur">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                          {business.city ? `${business.city} y Zonas Aledañas · ` : 'Caballito y Zonas Aledañas · '}Retiro en local y envíos
                        </p>
                        {title ? (
                          <>
                            <h1 className="sr-only">{title}</h1>
                            <div
                              className="mt-4 w-full"
                              style={{ height: 'clamp(170px, 24vw, 360px)' }}
                              aria-hidden="true"
                            />
                          </>
                        ) : null}
                        {subtitle ? (
                          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/90">
                            {subtitle}
                          </p>
                        ) : null}
                        {text ? (
                          <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-white/80 md:text-base">
                            {text}
                          </p>
                        ) : null}
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                          {showPrimaryButton ? (
                            <Link
                              href={link || '/productos'}
                              tabIndex={index === safeActive ? undefined : -1}
                              className="inline-flex items-center justify-center rounded-full bg-brand-orange px-7 py-4 text-base font-black uppercase tracking-[0.04em] text-white shadow-glow ring-2 ring-white/70 transition hover:-translate-y-0.5 hover:bg-brand-coral sm:px-8"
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

                  {total > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={previous}
                        aria-label="Banner anterior"
                        className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/30 text-white backdrop-blur transition hover:bg-slate-950/50 sm:flex"
                      >
                        <ArrowIcon direction="left" />
                      </button>
                      <button
                        type="button"
                        onClick={next}
                        aria-label="Banner siguiente"
                        className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/30 text-white backdrop-blur transition hover:bg-slate-950/50 sm:flex"
                      >
                        <ArrowIcon direction="right" />
                      </button>
                      <div className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full bg-slate-950/30 px-3 py-2 backdrop-blur">
                        {renderDots(true)}
                      </div>
                    </>
                  ) : null}
                </>
              ) : (
                <div className="relative overflow-hidden bg-brand-cream">
                  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-sun/30 blur-3xl" />
                    <div className="absolute -right-16 top-8 h-80 w-80 rounded-full bg-brand-coral/10 blur-3xl" />
                    <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-brand-teal/10 blur-3xl" />
                    <div
                      className="absolute inset-0 opacity-[0.045]"
                      style={{
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 24 24' fill='%2317212b'%3E%3Ccircle cx='7' cy='8' r='1.7'/%3E%3Ccircle cx='12' cy='6.5' r='1.7'/%3E%3Ccircle cx='17' cy='8' r='1.7'/%3E%3Cpath d='M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z'/%3E%3C/svg%3E\")",
                        backgroundSize: '96px 96px',
                      }}
                    />
                  </div>

                  <div className="container-page relative">
                    <div
                      className={`grid grid-cols-1 items-center gap-6 py-6 sm:gap-10 sm:py-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14 lg:py-8 ${
                        hasContent ? '' : 'lg:grid-cols-1'
                      }`}
                    >
                      {hasContent ? (
                        <div className="relative z-10 min-w-0 max-w-xl lg:max-w-none">
                          <div className="flex flex-wrap items-center gap-3">
                            <p
                              className="inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-white/80 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] shadow-sm backdrop-blur sm:text-[11px]"
                              style={{ color: heroEyebrowColor }}
                            >
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal"
                                aria-hidden="true"
                              />
                              {subtitle || 'Más que una petshop'}
                            </p>
                            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-ink/45">
                              {business.city
                                ? `${business.city} y Zonas Aledañas`
                                : 'Caballito y Zonas Aledañas'}
                            </span>
                          </div>

                          {title ? (
                            titleEffect === 'scramble' ? (
                              <>
                                <ScrambleText
                                  as="h1"
                                  text={titleLines[0]}
                                  className={`mt-5 ${titleLineClass}`}
                                  style={{ color: heroTitleColor }}
                                />
                                {titleLines[1] ? (
                                  <ScrambleText
                                    as="p"
                                    text={titleLines[1]}
                                    className={titleLineClass}
                                    style={{ color: heroTitleAccentColor }}
                                  />
                                ) : null}
                              </>
                            ) : (
                              <h1
                                className={`mt-5 ${titleLineClass}`}
                                style={{ color: heroTitleColor }}
                              >
                                {titleLines[0]}
                                {titleLines[1] ? (
                                  <span
                                    className="block"
                                    style={{ color: heroTitleAccentColor }}
                                  >
                                    {titleLines[1]}
                                  </span>
                                ) : null}
                              </h1>
                            )
                          ) : null}

                          {text ? (
                            <p
                              className="mt-5 max-w-lg text-base font-semibold leading-7 sm:text-lg"
                              style={{ color: heroSubtitleColor }}
                            >
                              {text}
                            </p>
                          ) : null}

                          <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
                            <Link
                              href={showPrimaryButton ? link || '/productos' : '/productos'}
                              tabIndex={index === safeActive ? undefined : -1}
                              className="group inline-flex items-center gap-3 rounded-full bg-brand-orange py-2 pl-7 pr-2.5 text-base font-black uppercase tracking-[0.04em] text-white shadow-[0_22px_50px_-16px_rgba(252,139,44,0.95)] ring-2 ring-white/80 transition duration-300 hover:-translate-y-0.5 hover:bg-brand-coral sm:gap-4 sm:py-2.5 sm:pl-9 sm:pr-3 sm:text-lg"
                            >
                              {showPrimaryButton ? buttonText || 'Ver productos' : 'Ver productos'}
                              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-orange shadow-sm transition group-hover:scale-105 sm:h-14 sm:w-14">
                                <ArrowUpRightIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                              </span>
                            </Link>
                            <Link
                              href="/envios"
                              tabIndex={index === safeActive ? undefined : -1}
                              className="group inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-white/70 px-5 py-3 text-sm font-bold text-brand-ink/65 backdrop-blur transition hover:border-brand-ink/20 hover:text-brand-ink"
                            >
                              Envíos y retiros
                              <span
                                className="text-brand-orange transition group-hover:translate-x-0.5"
                                aria-hidden="true"
                              >
                                →
                              </span>
                            </Link>
                          </div>

                          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold text-brand-ink/55">
                            <span className="inline-flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
                              Retiro sin costo
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
                              {freeShippingMin > 0
                                ? `Envío gratis desde ${formatCurrency(freeShippingMin)}`
                                : 'Envíos coordinados'}
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-purple" aria-hidden="true" />
                              Compra protegida
                            </span>
                          </div>
                        </div>
                      ) : null}

                      <div
                        className={`relative mx-auto w-full min-w-0 max-w-full sm:max-w-[460px] lg:w-fit lg:max-w-none`}
                      >
                        <div
                          className="pointer-events-none absolute -inset-3 rotate-2 rounded-[3rem] bg-brand-sun/70 sm:-inset-4"
                          aria-hidden="true"
                        />
                        <div
                          className="pointer-events-none absolute -inset-1 -rotate-1 rounded-[2.8rem] border border-brand-teal/25"
                          aria-hidden="true"
                        />

                        <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[2.3rem] border-[6px] border-white bg-brand-sand shadow-lift sm:aspect-[4/3] lg:h-[clamp(420px,58vh,580px)] lg:w-auto lg:aspect-[4/5]">
                          <SlidesMedia
                            video={video}
                            image={image}
                            activeVideo={activeVideo}
                            active={index === safeActive && !reduceMotion}
                            index={index}
                            onVideoRef={(slideIndex, node) => {
                              videoRefs.current[slideIndex] = node;
                            }}
                            reduceMotion={reduceMotion}
                          />

                          <div className="absolute inset-x-3 bottom-3 flex items-end justify-end gap-2 sm:inset-x-4 sm:bottom-4">
                            {total > 1 ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={previous}
                                  tabIndex={index === safeActive ? undefined : -1}
                                  aria-label="Banner anterior"
                                  className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-ink/10 bg-white/90 text-brand-ink backdrop-blur transition hover:bg-white"
                                >
                                  <ArrowIcon direction="left" className="h-4 w-4" />
                                </button>
                                <div className="rounded-full bg-white/90 px-3 py-2 backdrop-blur">
                                  {renderDots(false)}
                                </div>
                                <button
                                  type="button"
                                  onClick={next}
                                  tabIndex={index === safeActive ? undefined : -1}
                                  aria-label="Banner siguiente"
                                  className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-ink/10 bg-white/90 text-brand-ink backdrop-blur transition hover:bg-white"
                                >
                                  <ArrowIcon direction="right" className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <Link
                                href={showPrimaryButton ? link || '/productos' : '/productos'}
                                tabIndex={index === safeActive ? undefined : -1}
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-sun text-brand-ink shadow-soft transition hover:bg-white"
                              >
                                <ArrowUpRightIcon className="h-4 w-4" />
                                <span className="sr-only">Ver productos</span>
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
