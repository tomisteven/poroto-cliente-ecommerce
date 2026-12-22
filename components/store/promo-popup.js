'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Spinner from '@/components/ui/spinner';
import { apiFetch } from '@/lib/api';
import { optimizedImageUrl } from '@/lib/images';

const SUBSCRIBED_KEY = 'poroto-promo-popup-subscribed';
const DISMISSED_KEY_PREFIX = 'poroto-promo-popup-dismissed:';
const SHOW_DELAY_MS = 1400;
const DAY_MS = 24 * 60 * 60 * 1000;
const EXCLUDED_PREFIXES = [
  '/checkout',
  '/carrito',
  '/cuenta',
  '/pedido',
  '/seguimiento',
  '/baja',
  '/suscripcion',
];

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    // Si el navegador bloquea localStorage, el popup igual funciona en esta visita.
  }
}

function isExcludedPath(pathname) {
  const path = String(pathname || '/');
  return EXCLUDED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

function normalizeFrequencyDays(value) {
  const days = Number(value);
  return Number.isFinite(days) && days >= 0 ? days : 7;
}

function isInternalLink(value) {
  return /^\/(?!\/)/.test(value);
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function CheckIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function PromoPopup({ banners = [] }) {
  const pathname = usePathname();
  const banner = useMemo(
    () => (Array.isArray(banners) && banners.length ? banners[0] : null),
    [banners]
  );
  const bannerId = banner?.id || '';
  const frequencyDays = normalizeFrequencyDays(banner?.popupFrequencyDays);
  const dismissible = banner?.isDismissible !== false;

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('idle');
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const shownRef = useRef(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!banner) return undefined;

    if (isExcludedPath(pathname)) {
      setOpen(false);
      return undefined;
    }

    if (shownRef.current) return undefined;
    if (readStorage(SUBSCRIBED_KEY) === '1') return undefined;

    if (frequencyDays > 0) {
      const dismissedAt = Number(readStorage(`${DISMISSED_KEY_PREFIX}${bannerId}`));
      if (
        Number.isFinite(dismissedAt) &&
        dismissedAt > 0 &&
        Date.now() - dismissedAt < frequencyDays * DAY_MS
      ) {
        return undefined;
      }
    }

    const timer = window.setTimeout(() => {
      shownRef.current = true;
      setOpen(true);
    }, SHOW_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [banner, bannerId, frequencyDays, pathname]);

  const dismissPopup = useCallback(() => {
    setOpen(false);
    if (bannerId) {
      writeStorage(`${DISMISSED_KEY_PREFIX}${bannerId}`, String(Date.now()));
    }
  }, [bannerId]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 40);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && dismissible) {
        event.preventDefault();
        dismissPopup();
        return;
      }
      if (event.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;
      const focusable = Array.from(
        container.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (node) => node.getAttribute('aria-hidden') !== 'true' && node.getClientRects().length > 0
      );
      if (!focusable.length) {
        event.preventDefault();
        container.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || document.activeElement === container) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [dismissible, dismissPopup, open]);

  if (!banner || !open) return null;

  const title = String(banner.title || '').trim();
  const titleHighlight = String(banner.titleHighlight || '').trim();
  const subtitle = String(banner.subtitle || '').trim();
  const text = String(banner.text || '').trim();
  const badgeText = String(banner.badgeText || '').trim();
  const highlights = (Array.isArray(banner.highlights) ? banner.highlights : [])
    .filter(
      (item) =>
        item && (String(item.title || '').trim() || String(item.text || '').trim())
    )
    .slice(0, 3);
  const ctaLabel = String(banner.buttonText || '').trim();
  const ctaUrl = String(banner.link || '').trim();
  const hasCta = Boolean(ctaLabel && ctaUrl);
  const desktopImageUrl = banner.imageDesktop?.url
    ? optimizedImageUrl(banner.imageDesktop.url, 960)
    : '';
  const mobileImageUrl = banner.imageMobile?.url
    ? optimizedImageUrl(banner.imageMobile.url, 720)
    : desktopImageUrl;
  const hasImage = Boolean(desktopImageUrl || mobileImageUrl);
  const imageAlt =
    banner.imageDesktop?.alt ||
    banner.imageMobile?.alt ||
    title ||
    subtitle ||
    'Ofertas y descuentos de Poroto Petshop';

  const handleSubmit = async (event) => {
    event.preventDefault();
    const target = email.trim().toLowerCase();
    if (!target) {
      setStatus('error');
      setErrorMessage('Ingresá tu email para recibir las ofertas.');
      return;
    }
    if (status === 'loading') return;

    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await apiFetch('/api/storefront/newsletter', {
        method: 'POST',
        body: { email: target },
      });
      writeStorage(SUBSCRIBED_KEY, '1');
      setSuccessMessage(data?.message || 'Listo, ya estás en nuestra lista.');
      setEmail('');
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error?.message ||
          'No pudimos completar la suscripción. Probá de nuevo en un rato.'
      );
    }
  };

  const ctaLink = hasCta ? (
    isInternalLink(ctaUrl) ? (
      <Link
        href={ctaUrl}
        onClick={() => setOpen(false)}
        className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-orange-ink underline-offset-4 hover:underline"
      >
        {ctaLabel}
        <ArrowIcon />
      </Link>
    ) : (
      <a
        href={ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setOpen(false)}
        className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-orange-ink underline-offset-4 hover:underline"
      >
        {ctaLabel}
        <ArrowIcon />
      </a>
    )
  ) : null;

  return (
    <div
      className="promo-popup-overlay fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-brand-ink/60 px-4 py-6 backdrop-blur-sm sm:px-6"
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) dismissPopup();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-popup-title"
        tabIndex={-1}
        className={`promo-popup-card relative my-auto w-full overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-2xl outline-none ${
          hasImage ? 'max-w-[880px]' : 'max-w-[560px]'
        }`}
      >
        <div
          className="h-1.5 w-full bg-gradient-to-r from-brand-orange via-brand-sun to-brand-teal"
          aria-hidden="true"
        />

        {dismissible ? (
          <button
            type="button"
            onClick={dismissPopup}
            aria-label="Cerrar popup de ofertas"
            className="absolute right-3 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-brand-ink/10 bg-white/95 text-brand-ink shadow-card transition hover:bg-white hover:text-brand-orange-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/60"
          >
            <CloseIcon />
          </button>
        ) : null}

        <div
          className={
            hasImage ? 'grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]' : ''
          }
        >
          {hasImage ? (
            <div className="relative flex min-h-[210px] items-center justify-center overflow-hidden bg-gradient-to-br from-brand-sun via-brand-cream to-brand-rose p-5 md:min-h-full md:p-7">
              <div
                className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 rounded-full bg-white/45 blur-2xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-14 -right-10 h-48 w-48 rounded-full bg-brand-orange/25 blur-2xl"
                aria-hidden="true"
              />
              <picture className="relative flex w-full items-center justify-center">
                {banner.imageDesktop?.url && mobileImageUrl !== desktopImageUrl ? (
                  <source media="(min-width: 768px)" srcSet={desktopImageUrl} />
                ) : null}
                <img
                  src={mobileImageUrl || desktopImageUrl}
                  alt={imageAlt}
                  className="max-h-[240px] w-full object-contain drop-shadow-[0_18px_28px_rgba(23,33,43,0.18)] md:max-h-[380px]"
                />
              </picture>
            </div>
          ) : null}

          <div className="relative p-6 sm:p-8 md:p-9">
            <div
              className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-brand-sun/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              {badgeText ? (
                <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-brand-orange"
                    aria-hidden="true"
                  />
                  {badgeText}
                </p>
              ) : null}

              <h2
                id="promo-popup-title"
                className={
                  title || titleHighlight
                    ? 'mt-3 text-3xl font-black leading-[1.05] tracking-[-0.02em] text-brand-ink sm:text-4xl'
                    : 'sr-only'
                }
              >
                {title ? <span>{title}</span> : null}
                {title && titleHighlight ? ' ' : null}
                {titleHighlight ? (
                  <span className="text-brand-orange-ink">{titleHighlight}</span>
                ) : null}
                {!title && !titleHighlight
                  ? 'Ofertas y descuentos de Poroto Petshop'
                  : null}
              </h2>

              {subtitle ? (
                <p className="mt-2 text-sm font-extrabold leading-5 text-brand-teal-ink">
                  {subtitle}
                </p>
              ) : null}

              {text ? (
                <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-muted">
                  {text}
                </p>
              ) : null}

              {highlights.length ? (
                <ul className="mt-4 space-y-2">
                  {highlights.map((item, index) => (
                    <li
                      key={`${item.title || 'beneficio'}-${index}`}
                      className="flex items-start gap-2.5"
                    >
                      <span
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-mint text-[11px] font-black text-brand-teal-ink"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                      <span className="min-w-0">
                        {item.title ? (
                          <span className="block text-sm font-extrabold leading-5 text-brand-ink">
                            {item.title}
                          </span>
                        ) : null}
                        {item.text ? (
                          <span className="block text-xs leading-5 text-muted">
                            {item.text}
                          </span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-5" aria-live="polite">
                {status === 'success' ? (
                  <div className="rounded-2xl border border-brand-teal/25 bg-brand-mint/70 p-4">
                    <p className="flex items-center gap-2 text-sm font-extrabold text-brand-teal-ink">
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-teal text-white"
                        aria-hidden="true"
                      >
                        <CheckIcon />
                      </span>
                      ¡Listo! Ya estás en la lista
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-brand-ink/80">
                      {successMessage}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <label
                      htmlFor="promo-popup-email"
                      className="block text-xs font-extrabold uppercase tracking-[0.14em] text-brand-ink/70"
                    >
                      Tu email
                    </label>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <input
                        id="promo-popup-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          if (status === 'error') {
                            setStatus('idle');
                            setErrorMessage('');
                          }
                        }}
                        placeholder="tu@email.com"
                        aria-describedby="promo-popup-help"
                        disabled={status === 'loading'}
                        className="field-input min-w-0 flex-1 rounded-full px-5 py-3.5"
                      />
                      <button
                        type="submit"
                        disabled={status === 'loading'}
                        className="btn shrink-0 rounded-full bg-brand-orange px-6 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                      >
                        {status === 'loading' ? <Spinner className="h-4 w-4" /> : null}
                        {status === 'loading' ? 'Enviando...' : 'Quiero recibir ofertas'}
                      </button>
                    </div>
                    {status === 'error' && errorMessage ? (
                      <p
                        role="alert"
                        className="mt-2 rounded-xl bg-brand-rose/70 px-3 py-2 text-xs font-semibold leading-5 text-brand-coral-ink"
                      >
                        {errorMessage}
                      </p>
                    ) : null}
                    <p
                      id="promo-popup-help"
                      className="mt-3 text-[11px] leading-4 text-muted"
                    >
                      Al suscribirte aceptás recibir ofertas, promociones y novedades de Poroto
                      Petshop por email. Podés darte de baja cuando quieras.{' '}
                      <Link
                        href="/politica-de-privacidad"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-brand-ink underline decoration-brand-orange/60 underline-offset-2 hover:text-brand-orange-ink"
                      >
                        Política de privacidad
                      </Link>
                      .
                    </p>
                  </form>
                )}
              </div>

              {ctaLink || status === 'success' ? (
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                  {ctaLink}
                  {status === 'success' ? (
                    <button
                      type="button"
                      onClick={dismissPopup}
                      className="btn-outline rounded-full px-4 py-2 text-xs"
                    >
                      Cerrar
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
