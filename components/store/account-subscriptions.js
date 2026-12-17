'use client';

import Link from 'next/link';
import { Fragment, useState } from 'react';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';

const STATUS_META = {
  pending: { label: 'Pendiente de pago', tone: 'bg-brand-sun text-brand-ink' },
  active: { label: 'Activa', tone: 'bg-brand-mint text-brand-teal-ink' },
  paused: { label: 'Pausada', tone: 'bg-brand-lilac text-brand-purple-ink' },
  past_due: { label: 'Pago pendiente', tone: 'bg-brand-rose text-brand-coral-ink' },
  cancelled: { label: 'Cancelada', tone: 'bg-brand-ink/10 text-brand-ink/70' },
};

const STATUS_HINTS = {
  pending: 'Coordinar pago',
  paused: 'Pausada',
  past_due: 'Regularizar pago',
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

function WhatsAppIcon({ className = 'h-3.5 w-3.5' }) {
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
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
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
  return value === 1 ? '1 BOX por semana' : `Cada ${value} semanas`;
}

function frequencyHint(weeks) {
  const value = Number(weeks) || 1;
  return value === 1 ? '4 entregas al mes' : '1 BOX por entrega';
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

function PanelHeader({ count, status }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 sm:px-6">
      <div>
        <h2 className="text-lg font-black text-brand-ink">Mis suscripciones</h2>
        <p className="mt-0.5 text-xs text-brand-ink/70">
          Tus BOX, la próxima entrega y el detalle de cada plan.
        </p>
      </div>
      {status === 'ready' && count != null ? (
        <span className="rounded-full bg-brand-cream px-2.5 py-1 text-[11px] font-extrabold text-brand-orange-ink">
          {count} suscripción{count === 1 ? '' : 'es'}
        </span>
      ) : null}
    </div>
  );
}

function StatusNote({ status, pausedUntil }) {
  if (status === 'pending') {
    return (
      <div className="rounded-xl border border-brand-sun/60 bg-brand-sun/20 px-3 py-2.5 text-xs leading-5 text-brand-ink/70">
        Estamos coordinando el pago y la primera entrega. Escribinos por WhatsApp con tu número de
        suscripción para avanzar.
      </div>
    );
  }
  if (status === 'paused') {
    return (
      <div className="rounded-xl border border-brand-purple/15 bg-brand-lilac/50 px-3 py-2.5 text-xs leading-5 text-brand-purple-ink">
        Tu suscripción está pausada
        {pausedUntil ? ` hasta el ${formatDate(pausedUntil)}` : ''}. Escribinos si querés
        reactivarla.
      </div>
    );
  }
  if (status === 'past_due') {
    return (
      <div className="rounded-xl border border-brand-coral/20 bg-brand-rose/60 px-3 py-2.5 text-xs leading-5 text-brand-coral-ink">
        Hay un pago pendiente en tu suscripción. Escribinos por WhatsApp para regularizarlo.
      </div>
    );
  }
  return null;
}

function SubscriptionDetailRow({ subscription }) {
  const hasNote = ['pending', 'paused', 'past_due'].includes(subscription.status);
  const address = subscription.address;

  return (
    <tr className="bg-brand-cream/25">
      <td colSpan={6} className="px-4 pb-5 pt-1 sm:px-6">
        <div className="grid gap-4 rounded-2xl border border-brand-ink/5 bg-white p-4 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-ink/70">
              Productos de tu BOX
            </p>
            {subscription.items?.length ? (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full min-w-[320px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-brand-ink/5 text-[10px] uppercase tracking-wide text-brand-ink/70">
                      <th className="py-1.5 pr-3 font-extrabold">Producto</th>
                      <th className="py-1.5 pr-3 font-extrabold">Cantidad</th>
                      <th className="py-1.5 text-right font-extrabold">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-ink/5">
                    {subscription.items.map((item, index) => (
                      <tr key={item.id || `${item.name}-${index}`}>
                        <td className="py-2 pr-3 font-bold text-brand-ink">
                          {item.name}
                          {item.variant ? ` (${item.variant})` : ''}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 text-brand-ink/70">
                          {itemQuantityLabel(item)}
                        </td>
                        <td className="whitespace-nowrap py-2 text-right font-bold text-brand-ink">
                          {formatCurrency(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-2 text-xs text-brand-ink/70">Sin productos detallados.</p>
            )}
          </div>

          <div className="space-y-3">
            {hasNote ? (
              <StatusNote status={subscription.status} pausedUntil={subscription.pausedUntil} />
            ) : null}

            <div className="rounded-xl bg-brand-cream/60 px-3 py-2.5 text-xs leading-5 text-brand-ink/65">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
                Entrega
              </p>
              {address ? (
                <p className="mt-1">
                  <strong className="font-bold text-brand-ink">Dirección:</strong>{' '}
                  {addressLine(address)}
                  {address.references ? ` · ${address.references}` : ''}
                </p>
              ) : (
                <p className="mt-1">Dirección a coordinar.</p>
              )}
              {subscription.preferredDeliveryDay ? (
                <p>
                  <strong className="font-bold text-brand-ink">Día preferido:</strong>{' '}
                  {subscription.preferredDeliveryDay}
                </p>
              ) : null}
              {subscription.deliveryWindow ? (
                <p>
                  <strong className="font-bold text-brand-ink">Franja horaria:</strong>{' '}
                  {subscription.deliveryWindow}
                </p>
              ) : null}
            </div>

            {subscription.deliveries?.length ? (
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
                  Últimas entregas
                </p>
                <div className="mt-1.5 overflow-x-auto">
                  <table className="w-full min-w-[280px] text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-brand-ink/5 text-[10px] uppercase tracking-wide text-brand-ink/70">
                        <th className="py-1 pr-2 font-extrabold">Entrega</th>
                        <th className="py-1 pr-2 font-extrabold">Estado</th>
                        <th className="py-1 text-right font-extrabold">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-ink/5">
                      {subscription.deliveries.map((delivery, index) => (
                        <tr key={delivery.id || `${delivery.scheduledDate}-${index}`}>
                          <td className="py-1.5 pr-2 text-brand-ink/65">
                            {delivery.cycleLabel || formatDate(delivery.scheduledDate)}
                          </td>
                          <td className="py-1.5 pr-2 text-brand-ink/65">
                            {DELIVERY_STATUS_LABELS[delivery.status] || delivery.status}
                          </td>
                          <td className="whitespace-nowrap py-1.5 text-right font-bold text-brand-ink">
                            {formatCurrency(delivery.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </td>
    </tr>
  );
}

export default function AccountSubscriptions({ items = [], status = 'idle', site = {}, onRetry }) {
  const [expandedId, setExpandedId] = useState('');

  if (status === 'loading' || status === 'idle') {
    return (
      <section className="rounded-[2rem] border border-brand-ink/5 bg-white shadow-soft">
        <PanelHeader status={status} />
        <div className="space-y-3 border-t border-brand-ink/5 p-5 sm:p-6">
          <div className="h-12 animate-pulse rounded-xl bg-brand-cream/70" />
          <div className="h-12 animate-pulse rounded-xl bg-brand-cream/70" />
          <div className="h-12 animate-pulse rounded-xl bg-brand-cream/70" />
        </div>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section className="rounded-[2rem] border border-brand-ink/5 bg-white shadow-soft">
        <PanelHeader status={status} />
        <div className="border-t border-brand-ink/5 p-6 text-center sm:p-8">
          <h3 className="text-base font-black text-brand-ink">
            No pudimos cargar tus suscripciones
          </h3>
          <p className="mt-1 text-sm text-brand-ink/70">
            Revisá tu conexión o intentá de nuevo en unos segundos.
          </p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-white px-5 py-2.5 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink"
            >
              Reintentar
            </button>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-[2rem] border border-brand-ink/5 bg-white shadow-soft">
      <PanelHeader count={items.length} status={status} />

      {!items.length ? (
        <div className="border-t border-brand-ink/5 p-6 sm:p-10">
          <div className="mx-auto max-w-md text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-lilac text-brand-purple-ink">
              <PawIcon className="h-6 w-6" />
            </span>
            <h3 className="mt-3 text-lg font-black text-brand-ink">
              Todavía no tenés suscripciones
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-brand-ink/70">
              Cuando te suscribas usando tu DNI, teléfono o email, tu BOX va a aparecer acá con su
              próxima entrega y todos los detalles.
            </p>
            <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
              <Link
                href="/suscripcion"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3 text-sm font-black text-brand-ink shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral"
              >
                Ver planes del Club
                <ArrowIcon />
              </Link>
              <Link
                href="/suscripcion/personalizada"
                className="inline-flex items-center justify-center rounded-full border border-brand-purple/20 bg-brand-lilac/50 px-5 py-3 text-sm font-extrabold text-brand-purple-ink transition hover:bg-brand-lilac"
              >
                Armar mi BOX a medida
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <>
          <p className="border-t border-brand-ink/5 px-5 py-2 text-[11px] text-brand-ink/70 sm:hidden">
            Deslizá la tabla para ver todas las columnas.
          </p>
          <div className="overflow-x-auto border-t border-brand-ink/5 sm:border-t">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="bg-brand-cream/50 text-[10px] uppercase tracking-[0.1em] text-brand-ink/70">
                  <th className="px-4 py-3 font-extrabold sm:px-6">Plan</th>
                  <th className="px-4 py-3 font-extrabold">Estado</th>
                  <th className="px-4 py-3 font-extrabold">Frecuencia</th>
                  <th className="px-4 py-3 font-extrabold">Próxima entrega</th>
                  <th className="px-4 py-3 font-extrabold">Total mensual</th>
                  <th className="px-4 py-3 text-right font-extrabold sm:px-6">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-ink/5">
                {items.map((subscription) => {
                  const id = subscription.id || subscription.subscriptionNumber;
                  const meta = STATUS_META[subscription.status] || {
                    label: subscription.status,
                    tone: 'bg-brand-cream text-brand-ink/70',
                  };
                  const isCancelled = subscription.status === 'cancelled';
                  const isOpen = expandedId === id;
                  const monthlyAmount =
                    Number(subscription.billingPlan?.monthlyAmount) ||
                    Number(subscription.totals?.total) ||
                    0;
                  const whatsappUrl = buildWhatsAppUrl(
                    site,
                    `Hola, quiero consultar por mi suscripción ${subscription.subscriptionNumber} (${subscription.planName}).`
                  );
                  const deliveryValue = isCancelled
                    ? formatDate(subscription.cancelledAt)
                    : formatDate(subscription.nextDeliveryDate) || 'A coordinar';
                  const deliveryHint = isCancelled
                    ? 'Suscripción cancelada'
                    : [
                        subscription.preferredDeliveryDay,
                        subscription.deliveryWindow,
                      ]
                        .filter(Boolean)
                        .join(' · ');

                  return (
                    <Fragment key={id}>
                      <tr className="align-middle transition hover:bg-brand-cream/25">
                        <td className="px-4 py-3.5 sm:px-6">
                          <p className="font-black leading-tight text-brand-ink">
                            {subscription.planName || 'Tu suscripción'}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-brand-ink/70">
                            N.º {subscription.subscriptionNumber}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${meta.tone}`}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-current opacity-70"
                              aria-hidden="true"
                            />
                            {meta.label}
                          </span>
                          {STATUS_HINTS[subscription.status] ? (
                            <p className="mt-1 text-[11px] font-semibold text-brand-ink/70">
                              {STATUS_HINTS[subscription.status]}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-brand-ink">
                            {frequencyLabel(subscription.frequencyWeeks)}
                          </p>
                          <p className="mt-0.5 text-xs text-brand-ink/70">
                            {frequencyHint(subscription.frequencyWeeks)}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-brand-ink">
                            {isCancelled ? `Cancelada el ${deliveryValue}` : deliveryValue}
                          </p>
                          {deliveryHint ? (
                            <p className="mt-0.5 text-xs text-brand-ink/70">{deliveryHint}</p>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <p className="font-black text-brand-ink">
                            {formatCurrency(monthlyAmount)}
                          </p>
                          {subscription.discountApplied ? (
                            <p className="mt-0.5 text-xs text-brand-teal-ink">
                              {subscription.discountApplied}% OFF aplicado
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3.5 sm:px-6">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setExpandedId(isOpen ? '' : id)}
                              aria-expanded={isOpen}
                              className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/10 bg-white px-3 py-1.5 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink"
                            >
                              {isOpen ? 'Ocultar' : 'Ver detalle'}
                            </button>
                            {whatsappUrl ? (
                              <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full bg-brand-mint px-3 py-1.5 text-xs font-extrabold text-brand-teal-ink transition hover:bg-brand-mint/75"
                              >
                                <WhatsAppIcon />
                                WhatsApp
                              </a>
                            ) : (
                              <Link
                                href="/contacto"
                                className="inline-flex items-center gap-1.5 rounded-full bg-brand-mint px-3 py-1.5 text-xs font-extrabold text-brand-teal-ink transition hover:bg-brand-mint/75"
                              >
                                Consultar
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                      {isOpen ? <SubscriptionDetailRow subscription={subscription} /> : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
