'use client';

import Link from 'next/link';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';

const STATUS_META = {
  pending: { label: 'Pendiente de pago', tone: 'bg-brand-sun text-brand-ink' },
  active: { label: 'Activa', tone: 'bg-brand-mint text-brand-teal' },
  paused: { label: 'Pausada', tone: 'bg-brand-lilac text-brand-purple' },
  past_due: { label: 'Pago pendiente', tone: 'bg-brand-rose text-brand-coral' },
  cancelled: { label: 'Cancelada', tone: 'bg-brand-ink/10 text-brand-ink/60' },
};

const DELIVERY_STATUS_LABELS = {
  scheduled: 'Programada',
  paid: 'Paga',
  preparing: 'En preparación',
  out_for_delivery: 'En camino',
  delivered: 'Entregada',
  failed: 'Fallida',
  skipped: 'Salteada',
};

function PawIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="7" cy="8" r="1.7" />
      <circle cx="12" cy="6.5" r="1.7" />
      <circle cx="17" cy="8" r="1.7" />
      <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
    </svg>
  );
}

function ArrowIcon({ className = 'h-3.5 w-3.5' }) {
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
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function frequencyLabel(weeks) {
  const value = Number(weeks) || 1;
  if (value === 1) return '1 BOX por semana · 4 entregas al mes';
  return `1 BOX cada ${value} semanas`;
}

function itemQuantityLabel(item) {
  if (item.modality === 'kilo') {
    return `${formatNumber(item.quantity, { maximumFractionDigits: 2 })} kg`;
  }
  if (item.modality === 'amount') return formatCurrency(item.amount);
  return `${Number(item.quantity) || 0} u.`;
}

function addressLine(address) {
  if (!address) return '';
  const street = [address.street, address.number].filter(Boolean).join(' ');
  const city = [address.city, address.province].filter(Boolean).join(', ');
  return [street, address.floor, city, address.postalCode ? `CP ${address.postalCode}` : '']
    .filter(Boolean)
    .join(' · ');
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-white bg-white/80 px-3 py-2.5 shadow-[0_12px_28px_-26px_rgba(23,33,43,0.55)]">
      <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/45">
        {label}
      </p>
      <p className="mt-1 text-[13px] font-black leading-snug text-brand-ink">{value}</p>
    </div>
  );
}

function SubscriptionCard({ subscription, site }) {
  const meta = STATUS_META[subscription.status] || {
    label: subscription.status,
    tone: 'bg-brand-cream text-brand-ink/70',
  };
  const isCancelled = subscription.status === 'cancelled';
  const monthlyAmount =
    Number(subscription.billingPlan?.monthlyAmount) ||
    Number(subscription.totals?.total) ||
    0;
  const whatsappUrl = buildWhatsAppUrl(
    site,
    `Hola, quiero consultar por mi suscripción ${subscription.subscriptionNumber} (${subscription.planName}).`
  );
  const nextDeliveryLabel = isCancelled ? 'Cancelada el' : 'Próxima entrega';
  const nextDeliveryValue = isCancelled
    ? formatDate(subscription.cancelledAt)
    : [formatDate(subscription.nextDeliveryDate), subscription.preferredDeliveryDay]
        .filter(Boolean)
        .join(' · ');

  return (
    <article className="overflow-hidden rounded-[2rem] border border-brand-ink/5 bg-white shadow-soft">
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-lilac/80 via-white to-brand-cream px-5 py-5 sm:px-6 sm:py-6">
        <div
          className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-brand-sun/30 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-purple">
              <PawIcon className="h-3 w-3 text-brand-orange" />
              Suscripción al Club Poroto
            </p>
            <h3 className="mt-2 text-xl font-black leading-tight tracking-[-0.02em] text-brand-ink sm:text-2xl">
              {subscription.planName || 'Tu suscripción'}
            </h3>
            <p className="mt-1 text-xs font-semibold text-brand-ink/50">
              N.º {subscription.subscriptionNumber}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide ${meta.tone}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
            {meta.label}
          </span>
        </div>

        <div className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <Stat label="Frecuencia" value={frequencyLabel(subscription.frequencyWeeks)} />
          </div>
          <Stat label={nextDeliveryLabel} value={nextDeliveryValue || 'A coordinar'} />
          <Stat label="Total mensual" value={formatCurrency(monthlyAmount)} />
        </div>
      </div>

      <div className="px-5 py-4 sm:px-6 sm:py-5">
        {subscription.status === 'pending' ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-brand-sun/60 bg-brand-sun/20 px-3.5 py-3 text-xs leading-5 text-brand-ink/70">
            <span aria-hidden="true">💬</span>
            <p>
              Estamos coordinando el pago y la primera entrega. Escribinos por WhatsApp con tu
              número de suscripción para avanzar.
            </p>
          </div>
        ) : null}
        {subscription.status === 'paused' ? (
          <p className="rounded-2xl border border-brand-purple/15 bg-brand-lilac/50 px-3.5 py-3 text-xs leading-5 text-brand-purple">
            Tu suscripción está pausada
            {subscription.pausedUntil ? ` hasta el ${formatDate(subscription.pausedUntil)}` : ''}.
            Escribinos si querés reactivarla.
          </p>
        ) : null}
        {subscription.status === 'past_due' ? (
          <p className="rounded-2xl border border-brand-coral/20 bg-brand-rose/60 px-3.5 py-3 text-xs leading-5 text-brand-coral">
            Hay un pago pendiente en tu suscripción. Escribinos por WhatsApp para regularizarlo.
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-brand-purple"
            >
              Consultar por WhatsApp
              <ArrowIcon className="h-3.5 w-3.5" />
            </a>
          ) : (
            <Link
              href="/contacto"
              className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-purple"
            >
              Consultar por mi suscripción
              <ArrowIcon className="h-3.5 w-3.5" />
            </Link>
          )}
          {subscription.address ? (
            <p className="min-w-0 text-[11px] leading-4 text-brand-ink/50">
              Entrega en {addressLine(subscription.address)}
            </p>
          ) : null}
        </div>

        <details className="group mt-4 rounded-2xl border border-brand-ink/5 bg-brand-cream/40 px-3.5 py-3 text-xs sm:px-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-extrabold text-brand-ink">
            Ver productos y detalle de entrega
            <span
              className="text-brand-orange transition group-open:rotate-180"
              aria-hidden="true"
            >
              ▾
            </span>
          </summary>
          <div className="mt-3 space-y-3">
            {subscription.items?.length ? (
              <ul className="space-y-2">
                {subscription.items.map((item, index) => (
                  <li
                    key={item.id || `${item.name}-${index}`}
                    className="flex items-start justify-between gap-3"
                  >
                    <span className="min-w-0 leading-5 text-brand-ink/70">
                      <strong className="font-extrabold text-brand-ink">
                        {itemQuantityLabel(item)}
                      </strong>{' '}
                      · {item.name}
                      {item.variant ? ` (${item.variant})` : ''}
                    </span>
                    <span className="shrink-0 font-bold text-brand-ink/70">
                      {formatCurrency(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            {subscription.address ? (
              <p className="rounded-xl bg-white/80 px-3 py-2 text-[11px] leading-5 text-brand-ink/60">
                <strong className="font-bold text-brand-ink">Dirección de entrega:</strong>{' '}
                {addressLine(subscription.address)}
                {subscription.address.references ? ` · ${subscription.address.references}` : ''}
              </p>
            ) : null}

            {subscription.deliveryWindow ? (
              <p className="text-[11px] leading-5 text-brand-ink/55">
                <strong className="font-bold text-brand-ink">Franja horaria:</strong>{' '}
                {subscription.deliveryWindow}
              </p>
            ) : null}

            {subscription.deliveries?.length ? (
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/45">
                  Últimas entregas
                </p>
                <ul className="mt-1.5 divide-y divide-brand-ink/5">
                  {subscription.deliveries.map((delivery, index) => (
                    <li
                      key={delivery.id || `${delivery.scheduledDate}-${index}`}
                      className="flex items-center justify-between gap-2 py-1.5 text-[11px] text-brand-ink/60"
                    >
                      <span>
                        {delivery.cycleLabel || formatDate(delivery.scheduledDate)} ·{' '}
                        {DELIVERY_STATUS_LABELS[delivery.status] || delivery.status}
                      </span>
                      <span className="font-bold">{formatCurrency(delivery.total)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </details>
      </div>
    </article>
  );
}

export default function AccountSubscriptions({ items = [], status = 'idle', site = {}, onRetry }) {
  if (status === 'loading' || status === 'idle') {
    return (
      <div className="space-y-4">
        <div className="h-56 animate-pulse rounded-[2rem] border border-brand-ink/5 bg-white shadow-soft" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="rounded-[2rem] border border-brand-ink/5 bg-white p-6 text-center shadow-soft sm:p-8">
        <h2 className="text-lg font-black text-brand-ink">No pudimos cargar tus suscripciones</h2>
        <p className="mt-1 text-sm text-brand-ink/55">
          Revisá tu conexión o intentá de nuevo en unos segundos.
        </p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-white px-5 py-2.5 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange"
          >
            Reintentar
          </button>
        ) : null}
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="rounded-[2rem] border border-brand-ink/5 bg-white p-7 text-center shadow-soft sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-lilac text-brand-purple">
          <PawIcon className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-xl font-black text-brand-ink sm:text-2xl">
          Todavía no tenés suscripciones
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-ink/60">
          Cuando te suscribas usando tu DNI, teléfono o email, tu BOX va a aparecer acá con su
          próxima entrega y todos los detalles.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/suscripcion"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3 text-sm font-black text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral"
          >
            Ver planes del Club
            <ArrowIcon />
          </Link>
          <Link
            href="/suscripcion/personalizada"
            className="inline-flex items-center justify-center rounded-full border border-brand-purple/20 bg-brand-lilac/50 px-5 py-3 text-sm font-extrabold text-brand-purple transition hover:bg-brand-lilac"
          >
            Armar mi BOX a medida
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((subscription) => (
        <SubscriptionCard
          key={subscription.id || subscription.subscriptionNumber}
          subscription={subscription}
          site={site}
        />
      ))}
    </div>
  );
}
