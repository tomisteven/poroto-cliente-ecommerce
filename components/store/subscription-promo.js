import Link from 'next/link';
import { formatNumber } from '@/lib/format';
import { getStoreSubscriptions } from '@/lib/storefront';

const COPY = {
  default: {
    title: 'Todo lo de tu gato, siempre a mano.',
    text: 'Suscripción al Club Poroto: con tu plan mensual recibís 1 BOX por semana (4 entregas al mes), sin volver a pedirlo.',
  },
  product: {
    title: '¿Este producto lo usás todas las semanas?',
    text: 'Pasalo a suscripción y recibilo en tu puerta cada semana. Armá tu BOX a medida con la frecuencia que elijas y ahorrá {discount}% en cada entrega.',
  },
  listing: {
    title: '¿Comprás siempre lo mismo?',
    text: 'Con una suscripción mensual recibís tu BOX 1 vez por semana (4 entregas al mes). En el BOX a medida elegís la frecuencia: cada 1, 2, 4, 6 u 8 semanas.',
  },
  blog: {
    title: 'Que nunca le falte lo esencial',
    text: 'Recibí su alimento y sus piedritas cada semana en tu BOX. El precio es mensual y podés cancelar cuando quieras sin costo adicional.',
  },
  article: {
    title: '¿Sabías que podés recibirlo todas las semanas?',
    text: 'Armá tu BOX con los productos que ya usás y ahorrá {discount}% en cada entrega. Vos elegís la frecuencia: cada 1, 2, 4, 6 u 8 semanas.',
  },
  footer: {
    title: 'Sumate al Club Poroto',
    text: 'Todo lo de tu gato en tu puerta, en un BOX semanal. Suscripción mensual con 4 entregas al mes o la frecuencia que elijas en el BOX a medida.',
  },
  cart: {
    title: '¿Ya sabés que lo querés todas las semanas?',
    text: 'Convertilo en suscripción y recibilo en tu BOX semanal (o en la frecuencia que elijas) con {discount}% OFF en el BOX a medida.',
  },
};

function PromoIcon({ className = 'h-5 w-5' }) {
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
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </svg>
  );
}

function ArrowIcon({ className = 'h-4 w-4' }) {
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
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function PromoLink({ href, children, tone = 'primary', className = '' }) {
  const styles =
    tone === 'primary'
      ? 'bg-white text-brand-orange-ink hover:bg-brand-cream'
      : 'border border-white/35 bg-brand-orange-ink/15 text-white hover:border-white/60 hover:bg-brand-orange-ink/25';
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-between gap-2 rounded-full px-4 py-3 text-sm font-extrabold transition ${styles} ${className}`}
    >
      <span>{children}</span>
      <ArrowIcon className="h-4 w-4 shrink-0" />
    </Link>
  );
}

export default async function SubscriptionPromo({
  context = 'default',
  variant = 'band',
  className = '',
}) {
  const data = await getStoreSubscriptions();
  const settings = data?.settings || {};
  if (settings.comingSoon) return null;

  const plans = data?.plans || [];
  const customPlan = plans.find((plan) => plan.isCustom);
  const discount =
    Number(customPlan?.discountPercent) || Number(settings.customDiscountPercent) || 25;
  const freeShippingMin = Number(settings.freeShippingMin) || 30000;
  const deliveryDays = (settings.deliveryDays || []).filter(Boolean);
  const deliveryLabel = deliveryDays.length ? deliveryDays.join(' o ') : 'Lunes o Viernes';
  const footerDeliveryLabel = deliveryLabel.charAt(0).toUpperCase() + deliveryLabel.slice(1).toLowerCase();
  const isFooter = context === 'footer';
  const bandEyebrow = isFooter ? 'BOX semanal · 4 entregas al mes' : 'Suscripción al Club Poroto';
  const copy = COPY[context] || COPY.default;
  const text = String(copy.text || '').replace('{discount}', String(discount));

  if (variant === 'compact') {
    return (
      <section
        className={`relative overflow-hidden rounded-[1.8rem] border border-brand-purple/15 bg-brand-lilac/55 p-5 shadow-soft sm:p-6 ${className}`}
      >
        <div
          className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-white/50 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-purple text-white">
              <PromoIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-purple-ink">
                Suscripción al Club Poroto
              </p>
              <h2 className="mt-1 text-xl font-black leading-tight text-brand-ink sm:text-2xl">
                {copy.title}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-brand-ink/70">{text}</p>
              <p className="mt-2 text-[11px] font-bold text-brand-ink/70">
                1 BOX por semana · {discount}% OFF en el BOX a medida · Envío gratis desde $
                {formatNumber(freeShippingMin)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:w-56">
            <Link
              href="/suscripcion"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-purple-ink"
            >
              Ver planes
              <ArrowIcon className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/suscripcion/personalizada"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-ink/10 bg-white px-4 py-2.5 text-xs font-extrabold text-brand-ink transition hover:border-brand-purple hover:text-brand-purple-ink"
            >
              Armar mi BOX a medida
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`relative overflow-hidden rounded-[2rem] bg-brand-orange p-6 text-white shadow-lift sm:p-8 lg:p-10 ${className}`}
    >
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-brand-sun/30 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative grid gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-orange-ink">
            <PromoIcon className="h-3.5 w-3.5" />
            {bandEyebrow}
          </span>
          <h2 className="mt-3 max-w-2xl text-2xl font-black leading-tight text-white sm:text-3xl lg:text-4xl">
            {copy.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">{text}</p>
          <ul className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-white">
            <li className="rounded-full border border-white/30 bg-brand-orange-ink/15 px-3 py-1.5">
              Suscripción mensual: 1 BOX por semana
            </li>
            <li className="rounded-full border border-white/30 bg-brand-orange-ink/15 px-3 py-1.5">
              {discount}% OFF en el BOX a medida
            </li>
            <li className="rounded-full border border-white/30 bg-brand-orange-ink/15 px-3 py-1.5">
              Envío gratis desde ${formatNumber(freeShippingMin)} por mes
            </li>
            <li className="rounded-full border border-white/30 bg-brand-orange-ink/15 px-3 py-1.5">
              {isFooter ? footerDeliveryLabel : `Entrega semanal: ${deliveryLabel}`}
            </li>
            <li className="rounded-full border border-white/30 bg-brand-orange-ink/15 px-3 py-1.5">
              BOX a medida: frecuencia a elección
            </li>
            <li className="rounded-full border border-white/30 bg-brand-orange-ink/15 px-3 py-1.5">
              Cancela la suscripción cuando quieras sin costo adicional
            </li>
          </ul>
        </div>

        <div className="rounded-[1.5rem] border border-white/30 bg-brand-orange-ink/15 p-4 backdrop-blur sm:p-5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/85">
            Elegí tu plan
          </p>
          <p className="mt-1 text-lg font-black leading-tight text-white">
            Piedritas, combo con comida o tu BOX a medida.
          </p>
          <p className="mt-2 text-xs leading-5 text-white/90">
            Precio mensual con 1 BOX por semana (4 entregas al mes). En el BOX a medida elegís la
            frecuencia: cada 1, 2, 4, 6 u 8 semanas.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <PromoLink href="/suscripcion">
              {isFooter ? 'Ver planes' : 'Ver planes y precios'}
            </PromoLink>
            <PromoLink href="/suscripcion/personalizada" tone="secondary">
              Armar mi BOX a medida con {discount}% OFF
            </PromoLink>
          </div>
        </div>
      </div>
    </section>
  );
}
