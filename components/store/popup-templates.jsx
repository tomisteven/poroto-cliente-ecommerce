import Link from 'next/link';
import Spinner from '@/components/ui/spinner';

function CloseIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function ArrowRightIcon({ className = 'h-4 w-4' }) {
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
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function MailIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function LockIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="5" y="10.5" width="14" height="10" rx="2.2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  );
}

function CheckIcon({ className = 'h-3 w-3' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function PawIcon({ className = 'h-7 w-9' }) {
  return (
    <svg viewBox="0 0 64 48" fill="currentColor" className={className} aria-hidden="true">
      <ellipse cx="16" cy="16" rx="6" ry="8.5" transform="rotate(-22 16 16)" />
      <ellipse cx="27" cy="9.5" rx="5.5" ry="8" />
      <ellipse cx="39" cy="9.5" rx="5.5" ry="8" />
      <ellipse cx="50" cy="16" rx="6" ry="8.5" transform="rotate(22 50 16)" />
      <path d="M12 33.5c0-7 8-13.5 17-14.5 2.2-.3 4.2.2 6 1.3 1.8-1.1 3.8-1.6 6-1.3 9 1 17 7.5 17 14.5 0 6.8-7 9.2-14 8.1-4.2-.7-6.5-1.6-9-1.6s-4.8.9-9 1.6c-7 1.1-14-1.3-14-8.1Z" />
    </svg>
  );
}

function SparkleIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1.8c.5 5.9 3.3 8.7 9.2 9.2-5.9.5-8.7 3.3-9.2 9.2-.5-5.9-3.3-8.7-9.2-9.2 5.9-.5 8.7-3.3 9.2-9.2Z" />
    </svg>
  );
}

function PopupImage({ desktopUrl, mobileUrl, alt, className }) {
  const fallback = mobileUrl || desktopUrl;
  if (!fallback) return null;
  return (
    <picture className="contents">
      {desktopUrl && mobileUrl && mobileUrl !== desktopUrl ? (
        <source media="(min-width: 768px)" srcSet={desktopUrl} />
      ) : null}
      <img src={fallback} alt={alt} className={className} loading="eager" />
    </picture>
  );
}

function isInternalLink(value) {
  return /^\/(?!\/)/.test(value);
}

function SubscribeForm({
  email,
  onEmailChange,
  consent,
  onConsentChange,
  status,
  errorMessage,
  successMessage,
  onSubmit,
  ctaLabel,
  ctaUrl,
  onCtaClick,
  dismissible,
  onDismiss,
  dismissLabel = 'Ahora no, gracias',
  classes,
}) {
  const loading = status === 'loading';
  const hasCta = Boolean(ctaLabel && ctaUrl);
  const ctaClassName = classes.cta || '';
  const ctaNode = hasCta ? (
    isInternalLink(ctaUrl) ? (
      <Link href={ctaUrl} onClick={onCtaClick} className={ctaClassName}>
        {ctaLabel}
        <ArrowRightIcon className="h-3.5 w-3.5" />
      </Link>
    ) : (
      <a
        href={ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onCtaClick}
        className={ctaClassName}
      >
        {ctaLabel}
        <ArrowRightIcon className="h-3.5 w-3.5" />
      </a>
    )
  ) : null;

  return (
    <div>
      <div aria-live="polite">
        {status === 'success' ? (
          <div className={classes.success} role="status">
            <p className={classes.successTitle}>
              <span className={classes.successIcon}>
                <CheckIcon className="h-3.5 w-3.5" />
              </span>
              ¡Listo! Ya estás en la lista
            </p>
            <p className={classes.successText}>{successMessage}</p>
          </div>
        ) : (
          <form onSubmit={onSubmit}>
            <label htmlFor="promo-popup-email" className={classes.label || 'sr-only'}>
              Tu email
            </label>
            <div className={classes.field}>
              <div className={classes.inputWrap}>
                <MailIcon className={classes.inputIcon} />
                <input
                  id="promo-popup-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => onEmailChange(event.target.value)}
                  placeholder="tu@email.com"
                  disabled={loading}
                  className={classes.input}
                />
              </div>
              <button type="submit" disabled={loading} className={classes.button}>
                {loading ? <Spinner className="h-4 w-4" /> : null}
                {loading ? 'Enviando...' : 'Quiero recibir ofertas'}
                {!loading ? <ArrowRightIcon className={classes.buttonIcon || 'h-4 w-4'} /> : null}
              </button>
            </div>

            <label className={classes.consentWrap}>
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => onConsentChange(event.target.checked)}
                disabled={loading}
                aria-required="true"
                className={classes.checkbox}
              />
              <span className={classes.consentText}>
                Quiero recibir ofertas y descuentos por email.
              </span>
            </label>

            {status === 'error' && errorMessage ? (
              <p role="alert" className={classes.error}>
                {errorMessage}
              </p>
            ) : null}

            <p className={classes.microcopy}>
              {classes.showLock !== false ? <LockIcon className={classes.lockIcon} /> : null}
              <span>
                Sin spam. Podés darte de baja cuando quieras.{' '}
                <Link
                  href="/politica-de-privacidad"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classes.link}
                >
                  Política de privacidad
                </Link>
                .
              </span>
            </p>
          </form>
        )}
      </div>

      {ctaNode || status === 'success' || dismissible ? (
        <div className={classes.footer}>
          {ctaNode}
          {status === 'success' ? (
            <button type="button" onClick={onDismiss} className={classes.dismiss}>
              Cerrar
            </button>
          ) : dismissible ? (
            <button type="button" onClick={onDismiss} className={classes.dismiss}>
              {dismissLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CloseButton({ onClose, className }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Cerrar popup de ofertas"
      className={`absolute z-30 flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/60 ${className}`}
    >
      <CloseIcon />
    </button>
  );
}

function HighlightList({ highlights, iconClass, titleClass, textClass, itemClass }) {
  if (!highlights?.length) return null;
  return (
    <ul className={itemClass}>
      {highlights.map((item, index) => (
        <li key={`${item.title || item.text}-${index}`} className="flex items-start gap-2.5">
          <span className={iconClass} aria-hidden="true">
            <CheckIcon />
          </span>
          <span className="min-w-0">
            {item.title ? <span className={titleClass}>{item.title}</span> : null}
            {item.text ? <span className={textClass}>{item.text}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Oferta Club (estilo adjunto)                                             */
/* -------------------------------------------------------------------------- */

export function PopupClubTemplate({ content, formProps, dismissible, onClose }) {
  const hasOffer = Boolean(content.offer);
  const showRightHeading = hasOffer;
  const offerNoteLines = content.offerLines || [];
  const noteScript = hasOffer ? offerNoteLines[0] || '' : '';
  const noteRest = hasOffer ? offerNoteLines.slice(1) : [];
  const fallbackTitle = content.title || 'Ofertas y descuentos';

  const classes = {
    field: 'mt-5 flex flex-col gap-2.5',
    inputWrap: 'relative',
    inputIcon: 'pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6a7f75]',
    input:
      'w-full rounded-xl border border-[#c9d4cd] bg-white py-3.5 pl-11 pr-4 text-sm font-semibold text-[#143c2d] shadow-sm outline-none transition placeholder:font-medium placeholder:text-[#8a9a92] focus:border-[#0d3b2b] focus:ring-2 focus:ring-[#0d3b2b]/15',
    button:
      'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f5b942] px-5 py-3.5 text-sm font-black text-[#143c2d] shadow-[0_12px_26px_-14px_rgba(245,185,66,0.95)] transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70',
    buttonIcon: 'h-4 w-4',
    consentWrap: 'mt-4 flex cursor-pointer items-start gap-2.5 text-[13px] leading-5 text-[#143c2d]',
    checkbox: 'mt-0.5 h-4 w-4 shrink-0 rounded border-[#9fb0a6] accent-[#0d3b2b]',
    consentText: 'select-none',
    error:
      'mt-2.5 rounded-lg border border-[#b4532a]/25 bg-[#b4532a]/10 px-3 py-2 text-xs font-bold leading-5 text-[#9c3f1c]',
    success: 'mt-5 rounded-2xl border border-[#0d3b2b]/15 bg-white p-4 text-left shadow-sm',
    successTitle: 'flex items-center gap-2 text-sm font-black text-[#143c2d]',
    successIcon:
      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0d3b2b] text-[#f5b942]',
    successText: 'mt-1.5 text-sm leading-6 text-[#50665b]',
    microcopy:
      'mt-3.5 flex items-start justify-center gap-1.5 text-center text-[11px] leading-4 text-[#5d7267]',
    showLock: true,
    lockIcon: 'mt-[1px] h-3.5 w-3.5 shrink-0',
    link: 'font-bold text-[#143c2d] underline decoration-[#143c2d]/30 underline-offset-2 hover:text-[#a84a25]',
    footer: 'mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs',
    cta: 'inline-flex items-center gap-1.5 font-extrabold text-[#143c2d] underline decoration-[#143c2d]/30 underline-offset-2 hover:text-[#a84a25]',
    dismiss:
      'font-bold text-[#5d7267] underline decoration-[#5d7267]/40 underline-offset-2 transition hover:text-[#143c2d]',
  };

  return (
    <div className="promo-popup-card pointer-events-auto relative w-full min-w-0 max-w-[920px] overflow-hidden rounded-[1.75rem] bg-[#fbf5e8] shadow-2xl">
      {dismissible ? (
        <CloseButton
          onClose={onClose}
          className="right-3.5 top-3.5 border border-[#143c2d]/15 bg-[#fbf5e8]/95 text-[#143c2d] hover:bg-white"
        />
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-[1.02fr_1fr]">
        <div className="relative overflow-hidden bg-[#0d3b2b] bg-[radial-gradient(circle_at_18%_0%,#1c5a44_0%,#0d3528_55%,#08261d_100%)] px-6 pb-6 pt-7 text-white sm:px-8 md:flex md:flex-col md:justify-between md:pb-8 md:pt-9">
          <SparkleIcon className="absolute right-8 top-16 hidden h-6 w-6 text-[#f5b942] md:block" />
          <SparkleIcon className="absolute right-16 top-10 hidden h-3 w-3 text-[#f5b942]/80 md:block" />

          <div className="relative z-10">
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-2 text-white">
                <span className="h-px w-5 bg-white/60" aria-hidden="true" />
                <PawIcon className="h-7 w-9 text-white" />
                <span className="h-px w-5 bg-white/60" aria-hidden="true" />
              </div>
              <p className="font-popup-display mt-1 text-[1.7rem] leading-none tracking-[0.02em] text-white">
                POROTO
              </p>
              <p className="mt-0.5 text-[9px] font-extrabold uppercase tracking-[0.42em] text-white/85">
                Petshop
              </p>
            </div>

            <div className="mt-5 flex items-end gap-3">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#f5b942]">
                  <span className="inline-block h-1.5 w-1.5 bg-[#f5b942]" aria-hidden="true" />
                  Oferta del Club
                </p>

                {hasOffer ? (
                  <>
                    <p className="font-popup-display mt-2 break-words text-[3rem] uppercase leading-[0.86] text-[#f5b942] sm:text-[4rem] md:text-[4.5rem]">
                      {content.offer}
                    </p>
                    {noteScript ? (
                      <p className="font-popup-script mt-1 text-[1.6rem] leading-tight text-white sm:text-3xl">
                        {noteScript}
                      </p>
                    ) : null}
                    {noteRest.length ? (
                      <div className="mt-1.5 space-y-0.5">
                        {noteRest.map((line, index) => (
                          <p
                            key={`${line}-${index}`}
                            className={
                              index === 0
                                ? 'text-sm font-extrabold leading-snug text-white'
                                : 'text-[11px] font-semibold leading-snug text-white/75'
                            }
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <h2 id="promo-popup-title" className="mt-2">
                    {content.title ? (
                      <span className="font-popup-display block text-[2.4rem] uppercase leading-[0.9] text-white sm:text-[3rem]">
                        {content.title}
                      </span>
                    ) : null}
                    {content.title && content.titleHighlight ? ' ' : null}
                    {content.titleHighlight ? (
                      <span className="font-popup-script mt-1 block text-[1.9rem] leading-tight text-[#f5b942]">
                        {content.titleHighlight}
                      </span>
                    ) : (
                      <span className="sr-only">Ofertas y descuentos de Poroto Petshop</span>
                    )}
                  </h2>
                )}
              </div>

              {content.hasImage ? (
                <PopupImage
                  desktopUrl={content.desktopImageUrl}
                  mobileUrl={content.mobileImageUrl}
                  alt={content.imageAlt}
                  className="h-32 w-28 shrink-0 object-contain object-bottom drop-shadow-[0_16px_22px_rgba(0,0,0,0.35)] md:hidden"
                />
              ) : null}
            </div>

            <HighlightList
              highlights={content.highlights}
              itemClass="relative z-10 mt-5 space-y-2.5 md:max-w-[64%]"
              iconClass="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f5b942] text-[#143c2d]"
              titleClass="block text-[13px] font-extrabold leading-[1.35] text-white"
              textClass="mt-0.5 block text-[11px] leading-snug text-white/70"
            />
          </div>

          {content.hasImage ? (
            <PopupImage
              desktopUrl={content.desktopImageUrl}
              mobileUrl={content.mobileImageUrl}
              alt={content.imageAlt}
              className="pointer-events-none absolute bottom-0 right-0 hidden h-[52%] max-h-[260px] w-[40%] object-contain object-bottom drop-shadow-[0_18px_26px_rgba(0,0,0,0.4)] md:block"
            />
          ) : null}
        </div>

        <div className="relative flex flex-col justify-center px-6 pb-7 pt-7 sm:px-8 md:px-9 md:py-9">
          {content.badgeText ? (
            <p className="inline-flex w-fit max-w-[calc(100%-3rem)] items-center rounded-full bg-[#b4532a] px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-white">
              {content.badgeText}
            </p>
          ) : null}

          {showRightHeading ? (
            <h2 id="promo-popup-title" className="mt-4 text-[#143c2d]">
              {hasOffer && content.title ? (
                <span className="font-popup-display block text-[2.1rem] uppercase leading-[0.9] sm:text-[2.5rem] md:text-[2.6rem]">
                  {content.title}
                </span>
              ) : null}
              {hasOffer && content.title && content.titleHighlight ? ' ' : null}
              {hasOffer && content.titleHighlight ? (
                <span className="font-popup-script mt-1 block text-[2rem] font-semibold normal-case italic leading-[0.95] text-[#a84a25] sm:text-[2.3rem]">
                  {content.titleHighlight}
                </span>
              ) : null}
              {!hasOffer && content.title ? (
                <span className="sr-only">{fallbackTitle}</span>
              ) : null}
              {!content.title && !content.titleHighlight ? (
                <span className="sr-only">Ofertas y descuentos de Poroto Petshop</span>
              ) : null}
            </h2>
          ) : null}

          {content.subtitle ? (
            <p className="mt-2.5 text-sm font-extrabold leading-5 text-[#3e5c4f]">
              {content.subtitle}
            </p>
          ) : null}
          {content.text ? (
            <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-[#385247]">
              {content.text}
            </p>
          ) : null}

          <SubscribeForm {...formProps} classes={classes} />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Split moderno                                                            */
/* -------------------------------------------------------------------------- */

export function PopupSplitTemplate({ content, formProps, dismissible, onClose }) {
  const classes = {
    field: 'mt-5 flex flex-col gap-2 sm:flex-row',
    inputWrap: 'relative min-w-0 flex-1',
    inputIcon: 'pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted',
    input:
      'w-full rounded-full border border-brand-ink/15 bg-white py-3.5 pl-11 pr-4 text-sm font-semibold text-brand-ink shadow-sm outline-none transition placeholder:font-medium placeholder:text-muted/70 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20',
    button:
      'inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70',
    buttonIcon: 'h-4 w-4',
    consentWrap: 'mt-3.5 flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-brand-ink/80',
    checkbox: 'mt-0.5 h-4 w-4 shrink-0 rounded border-brand-ink/25 accent-brand-orange',
    consentText: 'select-none',
    error: 'mt-2.5 rounded-xl bg-brand-rose/70 px-3 py-2 text-xs font-semibold leading-5 text-brand-coral-ink',
    success: 'mt-5 rounded-2xl border border-brand-teal/25 bg-brand-mint/70 p-4',
    successTitle: 'flex items-center gap-2 text-sm font-extrabold text-brand-teal-ink',
    successIcon: 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white',
    successText: 'mt-1.5 text-sm leading-6 text-brand-ink/80',
    microcopy: 'mt-3 flex items-start gap-1.5 text-[11px] leading-4 text-muted',
    showLock: true,
    lockIcon: 'mt-[1px] h-3.5 w-3.5 shrink-0',
    link: 'font-bold text-brand-ink underline decoration-brand-orange/60 underline-offset-2 hover:text-brand-orange-ink',
    footer: 'mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm',
    cta: 'inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-orange-ink underline underline-offset-4 hover:text-brand-ink',
    dismiss: 'text-xs font-bold text-muted underline underline-offset-2 hover:text-brand-ink',
  };

  return (
    <div
      className={`pointer-events-auto promo-popup-card relative w-full min-w-0 overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-2xl ${
        content.hasImage ? 'max-w-[900px]' : 'max-w-[600px]'
      }`}
    >
      {dismissible ? (
        <CloseButton
          onClose={onClose}
          className="right-4 top-4 border border-brand-ink/10 bg-white/95 text-brand-ink shadow-card hover:text-brand-orange-ink"
        />
      ) : null}

      <div className={content.hasImage ? 'grid grid-cols-1 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]' : ''}>
        {content.hasImage ? (
          <div className="relative order-first flex min-h-[210px] items-center justify-center overflow-hidden bg-[#f6eadb] bg-[radial-gradient(circle_at_25%_15%,#ffe3b8_0%,#ffd09a_45%,#ffb36b_100%)] p-5 md:order-last md:min-h-[520px] md:p-7">
            <div
              className="pointer-events-none absolute -left-16 -top-16 h-52 w-52 rounded-full bg-white/40 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-20 -right-12 h-56 w-56 rounded-full bg-brand-orange/30 blur-2xl"
              aria-hidden="true"
            />
            {content.offer ? (
              <p className="font-popup-display absolute left-4 top-4 z-10 -rotate-6 rounded-2xl bg-brand-ink px-4 py-2 text-2xl leading-none text-white shadow-lg md:left-6 md:top-6">
                {content.offer}
              </p>
            ) : null}
            <PopupImage
              desktopUrl={content.desktopImageUrl}
              mobileUrl={content.mobileImageUrl}
              alt={content.imageAlt}
              className="relative max-h-[230px] w-full object-contain drop-shadow-[0_22px_30px_rgba(23,33,43,0.18)] md:max-h-[400px]"
            />
          </div>
        ) : null}

        <div className="relative flex flex-col justify-center p-6 sm:p-8 md:p-9">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-brand-sun/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            {content.badgeText ? (
              <p className="inline-flex w-fit max-w-[calc(100%-3rem)] items-center gap-1.5 rounded-full bg-brand-orange/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
                {content.badgeText}
              </p>
            ) : null}

            <h2
              id="promo-popup-title"
              className={
                content.title || content.titleHighlight
                  ? 'mt-3 text-3xl font-black leading-[1.04] tracking-[-0.02em] text-brand-ink sm:text-4xl'
                  : 'sr-only'
              }
            >
              {content.title ? <span>{content.title}</span> : null}
              {content.title && content.titleHighlight ? ' ' : null}
              {content.titleHighlight ? (
                <span className="text-brand-orange-ink">{content.titleHighlight}</span>
              ) : null}
              {!content.title && !content.titleHighlight
                ? 'Ofertas y descuentos de Poroto Petshop'
                : null}
            </h2>

            {content.subtitle ? (
              <p className="mt-2 text-sm font-extrabold leading-5 text-brand-teal-ink">
                {content.subtitle}
              </p>
            ) : null}
            {content.text ? (
              <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-muted">
                {content.text}
              </p>
            ) : null}

            {content.highlights.length ? (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {content.highlights.map((item, index) => (
                  <li
                    key={`${item.title || item.text}-${index}`}
                    className="flex items-start gap-2 rounded-xl bg-brand-cream px-3 py-2"
                  >
                    <span
                      className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white"
                      aria-hidden="true"
                    >
                      <CheckIcon className="h-2.5 w-2.5" />
                    </span>
                    <span className="min-w-0">
                      {item.title ? (
                        <span className="block text-xs font-extrabold leading-4 text-brand-ink">
                          {item.title}
                        </span>
                      ) : null}
                      {item.text ? (
                        <span className="mt-0.5 block text-[11px] leading-4 text-muted">
                          {item.text}
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            <SubscribeForm {...formProps} classes={classes} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Postal                                                                   */
/* -------------------------------------------------------------------------- */

export function PopupPostalTemplate({ content, formProps, dismissible, onClose }) {
  const classes = {
    field: 'mt-4 flex flex-col gap-2.5',
    inputWrap: 'relative',
    inputIcon: 'pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-teal-ink/70',
    input:
      'w-full rounded-2xl border border-brand-ink/15 bg-white py-3.5 pl-11 pr-4 text-sm font-semibold text-brand-ink shadow-sm outline-none transition placeholder:font-medium placeholder:text-muted/70 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20',
    button:
      'inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-teal px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_14px_28px_-16px_rgba(15,166,151,0.95)] transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70',
    buttonIcon: 'h-4 w-4',
    consentWrap: 'mt-3.5 flex cursor-pointer items-start gap-2.5 text-left text-xs leading-5 text-brand-ink/80',
    checkbox: 'mt-0.5 h-4 w-4 shrink-0 rounded border-brand-ink/25 accent-brand-teal',
    consentText: 'select-none',
    error: 'mt-2.5 rounded-xl bg-brand-rose/70 px-3 py-2 text-xs font-semibold leading-5 text-brand-coral-ink',
    success: 'mt-4 rounded-2xl border border-brand-teal/25 bg-brand-mint/70 p-4 text-left',
    successTitle: 'flex items-center gap-2 text-sm font-extrabold text-brand-teal-ink',
    successIcon: 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white',
    successText: 'mt-1.5 text-sm leading-6 text-brand-ink/80',
    microcopy: 'mt-3 flex items-start justify-center gap-1.5 text-center text-[11px] leading-4 text-muted',
    showLock: true,
    lockIcon: 'mt-[1px] h-3.5 w-3.5 shrink-0',
    link: 'font-bold text-brand-ink underline decoration-brand-teal/60 underline-offset-2 hover:text-brand-teal-ink',
    footer: 'mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm',
    cta: 'inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-teal-ink underline underline-offset-4 hover:text-brand-ink',
    dismiss: 'text-xs font-bold text-muted underline underline-offset-2 hover:text-brand-ink',
  };

  return (
    <div className="pointer-events-auto promo-popup-card relative w-full min-w-0 max-w-[500px] overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-2xl">
      {dismissible ? (
        <CloseButton
          onClose={onClose}
          className="right-4 top-4 border border-white/70 bg-white/95 text-brand-ink shadow-card hover:text-brand-teal-ink"
        />
      ) : null}

      <div className="relative flex h-52 items-center justify-center overflow-hidden bg-brand-teal bg-[radial-gradient(circle_at_20%_15%,#d9f7ef_0%,#7ddcd0_45%,#0fa697_100%)] sm:h-60">
        <div
          className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/25 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 right-8 h-44 w-44 rounded-full bg-[#ffd23f]/30 blur-2xl"
          aria-hidden="true"
        />
        {content.hasImage ? (
          <PopupImage
            desktopUrl={content.desktopImageUrl}
            mobileUrl={content.mobileImageUrl}
            alt={content.imageAlt}
            className="relative h-full w-full max-h-[240px] object-contain p-5 drop-shadow-[0_20px_26px_rgba(8,65,58,0.25)]"
          />
        ) : (
          <PawIcon className="relative h-20 w-24 text-white/60" />
        )}

        {content.badgeText ? (
          <p className="absolute left-4 top-4 z-10 max-w-[calc(100%-5rem)] truncate rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-brand-teal-ink shadow-sm">
            {content.badgeText}
          </p>
        ) : null}

        {content.offer ? (
          <p className="font-popup-display absolute bottom-4 right-4 z-10 -rotate-6 rounded-2xl bg-[#ffd23f] px-4 py-2 text-2xl leading-none text-brand-ink shadow-lg">
            {content.offer}
          </p>
        ) : null}
      </div>

      <div className="relative -mt-6 rounded-t-[2rem] bg-white px-5 pb-7 pt-6 text-center sm:px-8">
        <h2
          id="promo-popup-title"
          className={
            content.title || content.titleHighlight
              ? 'text-2xl font-black leading-[1.08] text-brand-ink sm:text-[1.85rem]'
              : 'sr-only'
          }
        >
          {content.title ? <span className="block">{content.title}</span> : null}
          {content.title && content.titleHighlight ? ' ' : null}
          {content.titleHighlight ? (
            <span className="mt-0.5 block text-brand-teal-ink">{content.titleHighlight}</span>
          ) : null}
          {!content.title && !content.titleHighlight
            ? 'Ofertas y descuentos de Poroto Petshop'
            : null}
        </h2>

        {content.subtitle ? (
          <p className="mt-2 text-sm font-extrabold leading-5 text-brand-orange-ink">
            {content.subtitle}
          </p>
        ) : null}
        {content.text ? (
          <p className="mx-auto mt-2.5 max-w-sm whitespace-pre-line text-sm leading-6 text-muted">
            {content.text}
          </p>
        ) : null}

        {content.highlights.length ? (
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {content.highlights.map((item, index) => (
              <li
                key={`${item.title || item.text}-${index}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-brand-cream px-3 py-1.5 text-[11px] font-bold leading-4 text-brand-ink"
              >
                <span
                  className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white"
                  aria-hidden="true"
                >
                  <CheckIcon className="h-2 w-2" />
                </span>
                <span className="min-w-0">
                  {item.title || item.text}
                  {item.title && item.text ? (
                    <span className="font-medium text-muted"> · {item.text}</span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="text-left">
          <SubscribeForm {...formProps} classes={classes} />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Flyer                                                                    */
/* -------------------------------------------------------------------------- */

export function PopupFlyerTemplate({ content, formProps, dismissible, onClose }) {
  const classes = {
    field: 'mt-4 flex flex-col gap-2 sm:flex-row',
    inputWrap: 'relative min-w-0 flex-1',
    inputIcon: 'pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted',
    input:
      'w-full rounded-xl border border-brand-ink/15 bg-white py-3.5 pl-11 pr-4 text-sm font-semibold text-brand-ink shadow-sm outline-none transition placeholder:font-medium placeholder:text-muted/70 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20',
    button:
      'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-orange px-6 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70',
    buttonIcon: 'h-4 w-4',
    consentWrap: 'mt-3 flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-brand-ink/80',
    checkbox: 'mt-0.5 h-4 w-4 shrink-0 rounded border-brand-ink/25 accent-brand-orange',
    consentText: 'select-none',
    error: 'mt-2.5 rounded-xl bg-brand-rose/70 px-3 py-2 text-xs font-semibold leading-5 text-brand-coral-ink',
    success: 'mt-4 rounded-2xl border border-brand-teal/25 bg-brand-mint/70 p-4',
    successTitle: 'flex items-center gap-2 text-sm font-extrabold text-brand-teal-ink',
    successIcon: 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white',
    successText: 'mt-1.5 text-sm leading-6 text-brand-ink/80',
    microcopy: 'mt-3 flex items-start gap-1.5 text-[11px] leading-4 text-muted',
    showLock: true,
    lockIcon: 'mt-[1px] h-3.5 w-3.5 shrink-0',
    link: 'font-bold text-brand-ink underline decoration-brand-orange/60 underline-offset-2 hover:text-brand-orange-ink',
    footer: 'mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm',
    cta: 'inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-orange-ink underline underline-offset-4 hover:text-brand-ink',
    dismiss: 'text-xs font-bold text-muted underline underline-offset-2 hover:text-brand-ink',
  };

  return (
    <div className="pointer-events-auto promo-popup-card relative w-full min-w-0 max-w-[560px] overflow-hidden rounded-[1.75rem] border border-white/70 bg-white shadow-2xl">
      {dismissible ? (
        <CloseButton
          onClose={onClose}
          className="right-4 top-4 border border-brand-ink/10 bg-white/95 text-brand-ink shadow-card hover:text-brand-orange-ink"
        />
      ) : null}

      <div className="relative bg-[#fff8ec] bg-[radial-gradient(circle_at_50%_0%,#fff8ec_0%,#ffe6c7_100%)]">
        {content.hasImage ? (
          <PopupImage
            desktopUrl={content.desktopImageUrl}
            mobileUrl={content.mobileImageUrl}
            alt={content.imageAlt}
            className="mx-auto max-h-[48dvh] w-full object-contain sm:max-h-[470px]"
          />
        ) : (
          <div className="flex h-52 flex-col items-center justify-center gap-3 px-6 text-center">
            <PawIcon className="h-14 w-16 text-brand-orange/80" />
            <p className="font-popup-display text-3xl uppercase leading-none text-brand-ink">
              Ofertas y descuentos
            </p>
          </div>
        )}

        {content.badgeText ? (
          <p className="absolute left-4 top-4 z-10 max-w-[calc(100%-5rem)] truncate rounded-full bg-brand-ink/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white backdrop-blur">
            {content.badgeText}
          </p>
        ) : null}

        {content.offer ? (
          <p className="font-popup-display absolute bottom-4 left-4 z-10 rounded-2xl bg-brand-orange px-4 py-2 text-2xl leading-none text-white shadow-lg">
            {content.offer}
          </p>
        ) : null}
      </div>

      <div className="relative bg-white px-5 pb-6 pt-5 sm:px-7">
        <h2
          id="promo-popup-title"
          className={
            content.title || content.titleHighlight
              ? 'text-lg font-black leading-tight text-brand-ink sm:text-xl'
              : 'sr-only'
          }
        >
          {content.title ? <span>{content.title}</span> : null}
          {content.title && content.titleHighlight ? ' ' : null}
          {content.titleHighlight ? (
            <span className="text-brand-orange-ink">{content.titleHighlight}</span>
          ) : null}
          {!content.title && !content.titleHighlight
            ? 'Ofertas y descuentos de Poroto Petshop'
            : null}
        </h2>

        {content.subtitle ? (
          <p className="mt-1 text-xs font-extrabold leading-4 text-brand-teal-ink">
            {content.subtitle}
          </p>
        ) : null}
        {content.text ? (
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">{content.text}</p>
        ) : null}

        {content.highlights.length ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {content.highlights.map((item, index) => (
              <li
                key={`${item.title || item.text}-${index}`}
                className="inline-flex items-center gap-1 rounded-full bg-brand-cream px-2.5 py-1 text-[11px] font-bold leading-4 text-brand-ink"
              >
                <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white" aria-hidden="true">
                  <CheckIcon className="h-2 w-2" />
                </span>
                {item.title || item.text}
              </li>
            ))}
          </ul>
        ) : null}

        <SubscribeForm {...formProps} classes={classes} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Ticket de oferta                                                         */
/* -------------------------------------------------------------------------- */

export function PopupTicketTemplate({ content, formProps, dismissible, onClose }) {
  const classes = {
    field: 'mt-5 flex flex-col gap-2 sm:flex-row',
    inputWrap: 'relative min-w-0 flex-1',
    inputIcon: 'pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted',
    input:
      'w-full rounded-xl border border-brand-ink/15 bg-white py-3.5 pl-11 pr-4 text-sm font-semibold text-brand-ink shadow-sm outline-none transition placeholder:font-medium placeholder:text-muted/70 focus:border-brand-ink focus:ring-2 focus:ring-brand-ink/10',
    button:
      'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-ink px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-brand-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70',
    buttonIcon: 'h-4 w-4',
    consentWrap: 'mt-3.5 flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-brand-ink/80',
    checkbox: 'mt-0.5 h-4 w-4 shrink-0 rounded border-brand-ink/25 accent-brand-ink',
    consentText: 'select-none',
    error: 'mt-2.5 rounded-xl bg-brand-rose/70 px-3 py-2 text-xs font-semibold leading-5 text-brand-coral-ink',
    success: 'mt-5 rounded-2xl border border-brand-teal/25 bg-brand-mint/70 p-4',
    successTitle: 'flex items-center gap-2 text-sm font-extrabold text-brand-teal-ink',
    successIcon: 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white',
    successText: 'mt-1.5 text-sm leading-6 text-brand-ink/80',
    microcopy: 'mt-3 flex items-start gap-1.5 text-[11px] leading-4 text-muted',
    showLock: true,
    lockIcon: 'mt-[1px] h-3.5 w-3.5 shrink-0',
    link: 'font-bold text-brand-ink underline decoration-brand-orange/60 underline-offset-2 hover:text-brand-orange-ink',
    footer: 'mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm',
    cta: 'inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-orange-ink underline underline-offset-4 hover:text-brand-ink',
    dismiss: 'text-xs font-bold text-muted underline underline-offset-2 hover:text-brand-ink',
  };

  return (
    <div className="pointer-events-auto promo-popup-card relative w-full min-w-0 max-w-[840px] overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-[#fffdf8] shadow-2xl">
      {dismissible ? (
        <CloseButton
          onClose={onClose}
          className="right-4 top-4 border border-brand-ink/10 bg-white/95 text-brand-ink shadow-sm hover:text-brand-orange-ink"
        />
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_230px]">
        <div className="relative flex flex-col justify-center p-6 sm:p-8 md:p-9">
          {content.badgeText ? (
            <p className="inline-flex w-fit max-w-[calc(100%-3.25rem)] items-center gap-1.5 rounded-full bg-brand-orange/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink md:max-w-full">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
              {content.badgeText}
            </p>
          ) : null}

          <h2
            id="promo-popup-title"
            className={
              content.title || content.titleHighlight
                ? 'mt-3 text-2xl font-black leading-[1.05] tracking-[-0.01em] text-brand-ink sm:text-3xl'
                : 'sr-only'
            }
          >
            {content.title ? <span>{content.title}</span> : null}
            {content.title && content.titleHighlight ? ' ' : null}
            {content.titleHighlight ? (
              <span className="text-brand-orange-ink">{content.titleHighlight}</span>
            ) : null}
            {!content.title && !content.titleHighlight
              ? 'Ofertas y descuentos de Poroto Petshop'
              : null}
          </h2>

          {content.subtitle ? (
            <p className="mt-2 text-sm font-extrabold leading-5 text-brand-teal-ink">
              {content.subtitle}
            </p>
          ) : null}
          {content.text ? (
            <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-muted">
              {content.text}
            </p>
          ) : null}

          {content.highlights.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {content.highlights.map((item, index) => (
                <li
                  key={`${item.title || item.text}-${index}`}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-brand-ink/10 bg-brand-cream px-3 py-1.5 text-[11px] font-bold leading-4 text-brand-ink"
                >
                  <span
                    className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white"
                    aria-hidden="true"
                  >
                    <CheckIcon className="h-2 w-2" />
                  </span>
                  {item.title || item.text}
                </li>
              ))}
            </ul>
          ) : null}

          <SubscribeForm {...formProps} classes={classes} />
        </div>

        <div className="relative flex items-center justify-center gap-4 border-t-2 border-dashed border-brand-ink/15 bg-[#ffd23f] bg-[radial-gradient(circle_at_20%_20%,#ffe680_0%,#ffd23f_55%,#fcaf31_100%)] p-5 md:flex-col md:border-l-2 md:border-t-0 md:p-6">
          <span
            className="pointer-events-none absolute -top-3 left-0 h-6 w-6 -translate-x-1/2 rounded-full bg-brand-ink/60 md:hidden"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -top-3 right-0 h-6 w-6 translate-x-1/2 rounded-full bg-brand-ink/60 md:hidden"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -left-3 top-0 hidden h-6 w-6 -translate-y-1/2 rounded-full bg-brand-ink/60 md:block"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -left-3 bottom-0 hidden h-6 w-6 translate-y-1/2 rounded-full bg-brand-ink/60 md:block"
            aria-hidden="true"
          />

          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white/90 bg-white shadow-lg sm:h-32 sm:w-32 md:h-36 md:w-36">
            {content.hasImage ? (
              <PopupImage
                desktopUrl={content.desktopImageUrl}
                mobileUrl={content.mobileImageUrl}
                alt={content.imageAlt}
                className="h-full w-full object-cover"
              />
            ) : (
              <PawIcon className="h-14 w-16 text-brand-orange" />
            )}
          </div>

          <div className="text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-brand-ink/70">
              Oferta
            </p>
            {content.offer ? (
              <p className="font-popup-display mt-0.5 text-[2rem] leading-none text-brand-ink sm:text-[2.2rem]">
                {content.offer}
              </p>
            ) : (
              <p className="font-popup-display mt-0.5 text-xl leading-none text-brand-ink">
                Poroto Petshop
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export const POPUP_TEMPLATE_COMPONENTS = {
  club: PopupClubTemplate,
  split: PopupSplitTemplate,
  postal: PopupPostalTemplate,
  flyer: PopupFlyerTemplate,
  ticket: PopupTicketTemplate,
};
