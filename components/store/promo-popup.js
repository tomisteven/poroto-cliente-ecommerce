'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { POPUP_TEMPLATE_COMPONENTS } from '@/components/store/popup-templates';
import { apiFetch } from '@/lib/api';
import { optimizedImageUrl } from '@/lib/images';
import { normalizePopupTemplate } from '@/lib/popup-templates';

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

function buildContent(banner) {
  const title = String(banner.title || '').trim();
  const titleHighlight = String(banner.titleHighlight || '').trim();
  const subtitle = String(banner.subtitle || '').trim();
  const text = String(banner.text || '').trim();
  const badgeText = String(banner.badgeText || '').trim();
  const offer = String(banner.popupOffer || '').trim();
  const offerLines = String(banner.popupOfferNote || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const highlights = (Array.isArray(banner.highlights) ? banner.highlights : [])
    .map((item) => ({
      title: String(item?.title || '').trim(),
      text: String(item?.text || '').trim(),
    }))
    .filter((item) => item.title || item.text)
    .slice(0, 3);
  const desktopImageUrl = banner.imageDesktop?.url
    ? optimizedImageUrl(banner.imageDesktop.url, 1100)
    : '';
  const mobileImageUrl = banner.imageMobile?.url
    ? optimizedImageUrl(banner.imageMobile.url, 760)
    : desktopImageUrl;
  const imageAlt =
    banner.imageDesktop?.alt ||
    banner.imageMobile?.alt ||
    title ||
    subtitle ||
    'Ofertas y descuentos de Poroto Petshop';
  const ctaLabel = String(banner.buttonText || '').trim();
  const ctaUrl = String(banner.link || '').trim();

  return {
    title,
    titleHighlight,
    subtitle,
    text,
    badgeText,
    offer,
    offerLines,
    highlights,
    desktopImageUrl,
    mobileImageUrl,
    imageAlt,
    hasImage: Boolean(desktopImageUrl || mobileImageUrl),
    ctaLabel,
    ctaUrl,
    hasCta: Boolean(ctaLabel && ctaUrl),
  };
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
  const [consent, setConsent] = useState(false);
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

  const templateId = normalizePopupTemplate(banner.popupTemplate);
  const Template = POPUP_TEMPLATE_COMPONENTS[templateId] || POPUP_TEMPLATE_COMPONENTS.club;
  const content = buildContent(banner);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'loading') return;

    const target = email.trim().toLowerCase();
    if (!target) {
      setStatus('error');
      setErrorMessage('Ingresá tu email para recibir las ofertas.');
      return;
    }
    if (!consent) {
      setStatus('error');
      setErrorMessage('Marcá la casilla para confirmar que querés recibir ofertas por email.');
      return;
    }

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

  const formProps = {
    email,
    onEmailChange: (value) => {
      setEmail(value);
      if (status === 'error') {
        setStatus('idle');
        setErrorMessage('');
      }
    },
    consent,
    onConsentChange: (checked) => {
      setConsent(checked);
      if (status === 'error' && checked) {
        setStatus('idle');
        setErrorMessage('');
      }
    },
    status,
    errorMessage,
    successMessage,
    onSubmit: handleSubmit,
    ctaLabel: content.hasCta ? content.ctaLabel : '',
    ctaUrl: content.hasCta ? content.ctaUrl : '',
    onCtaClick: () => setOpen(false),
    dismissible,
    onDismiss: dismissPopup,
  };

  return (
    <div
      className="promo-popup-overlay fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto overscroll-contain bg-brand-ink/60 px-3 py-4 backdrop-blur-sm sm:px-6 sm:py-6"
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
        className="pointer-events-none my-auto flex w-full min-w-0 justify-center outline-none"
      >
        <Template
          content={content}
          formProps={formProps}
          dismissible={dismissible}
          onClose={dismissPopup}
        />
      </div>
    </div>
  );
}
