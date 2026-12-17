import Link from 'next/link';
import { formatCurrency } from '@/lib/format';

function ArrowUpRightIcon({ className = 'h-4 w-4' }) {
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
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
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
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}

function planPrice(plan) {
  const fixed = Number(plan.price) || 0;
  if (fixed > 0) return formatCurrency(fixed);
  const variantPrices = (plan.priceVariants || [])
    .map((variant) => Number(variant.price) || 0)
    .filter((value) => value > 0);
  if (variantPrices.length) return `Desde ${formatCurrency(Math.min(...variantPrices))}`;
  return 'A cotizar';
}

function isWeeklyFixedPlan(plan) {
  const frequencies = (plan.frequencies || []).map(Number).filter(Boolean);
  const frequency =
    Number(plan.deliveryFrequencyWeeks) ||
    (frequencies.length === 1 ? frequencies[0] : 0);
  return (
    !plan.isCustom &&
    (plan.billingPeriod || 'monthly') === 'monthly' &&
    frequency === 1
  );
}

function isMonthlyBilledPlan(plan) {
  return !plan.isCustom && (plan.billingPeriod || 'monthly') === 'monthly';
}

function frequencyLabel(plan) {
  if (isWeeklyFixedPlan(plan)) return 'BOX semanal · 4 entregas al mes';
  const frequencies = (plan.frequencies || []).map(Number).filter(Boolean).sort((a, b) => a - b);
  if (!frequencies.length) return 'Frecuencia a elección';
  if (frequencies.length === 1) {
    return `Cada ${frequencies[0]} semana${frequencies[0] === 1 ? '' : 's'}`;
  }
  return `Cada ${frequencies.slice(0, -1).join(', ')} u ${frequencies.at(-1)} semanas`;
}

function pricePeriodLabel(plan) {
  return isMonthlyBilledPlan(plan) ? 'por mes' : 'por entrega';
}

function planItems(plan) {
  const included = (plan.includedItems || []).filter(Boolean);
  if (included.length) return included;
  return (plan.templateItems || []).map((item) => item.label).filter(Boolean);
}

function planBadge(plan) {
  if (plan.slug === 'piedras-premium') return 'Mejor precio por kilo';
  if (plan.slug === 'piedras-comida-premium') return 'Recomendado';
  return plan.isFeatured ? 'Recomendado' : '';
}

function categoryDot(categorySlug = '') {
  if (categorySlug.includes('piedras-comida')) return 'bg-brand-orange';
  if (categorySlug.includes('piedras')) return 'bg-brand-teal';
  return 'bg-brand-purple';
}

function SubscriptionPlanCard({ plan }) {
  const items = planItems(plan);
  const badge = planBadge(plan);
  const featured = Boolean(plan.isFeatured || badge);
  const hasPrice = Number(plan.price) > 0 || Boolean(plan.priceVariants?.length);
  const dot = categoryDot(plan.category?.slug || '');

  return (
    <article
      className={`relative flex h-full flex-col rounded-[1.75rem] border bg-white p-6 transition duration-300 hover:-translate-y-1 ${
        featured
          ? 'border-brand-orange/45 shadow-[0_24px_60px_-34px_rgba(252,139,44,0.65)] ring-1 ring-brand-orange/10'
          : 'border-brand-ink/10 shadow-[0_18px_45px_-34px_rgba(23,33,43,0.35)] hover:border-brand-ink/20 hover:shadow-lift'
      }`}
    >
      {badge ? (
        <span className="absolute -top-3 left-6 z-10 rounded-full bg-brand-orange-ink px-3 py-1 text-[9px] font-extrabold uppercase tracking-wide text-white shadow-sm">
          {badge}
        </span>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-ink/70">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
          {plan.category?.name || 'Suscripción'}
        </p>
      </div>
      <h3 className="mt-3 min-h-[3.25rem] text-xl font-black leading-tight tracking-[-0.02em] text-brand-ink">
        {plan.name}
      </h3>
      <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-ink/70">
        {frequencyLabel(plan)}
      </p>

      <p className="mt-3 min-h-[3rem] text-sm leading-6 text-brand-ink/70">{plan.description}</p>

      <div className="mt-4">
        <p className="text-[2rem] font-black leading-none tracking-[-0.03em] text-brand-ink">
          {planPrice(plan)}
        </p>
        <p className="mt-1.5 text-xs font-semibold text-brand-ink/70">
          {hasPrice ? pricePeriodLabel(plan) : 'Te cotizamos según los productos'}
        </p>
      </div>

      <div className="my-5 h-px w-full bg-brand-ink/10" aria-hidden="true" />

      {items.length ? (
        <ul className="flex-1 space-y-2.5 text-[13px] leading-5 text-brand-ink/75">
          {items.map((item) => (
            <li key={item} className="flex gap-2.5">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-mint text-brand-teal-ink">
                <CheckIcon className="h-2.5 w-2.5" />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <Link
        href={`/suscripcion/plan/${encodeURIComponent(plan.slug)}`}
        className={`group/btn mt-6 inline-flex w-full items-center justify-between gap-3 rounded-full px-5 py-3 text-sm font-extrabold transition ${
          featured
            ? 'bg-brand-orange text-brand-ink hover:bg-brand-orange/90'
            : 'bg-brand-ink text-white hover:bg-brand-orange-ink'
        }`}
      >
        <span>Quiero este plan</span>
        <span className="sr-only">: {plan.name}</span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 transition group-hover/btn:bg-white/25">
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </span>
      </Link>
    </article>
  );
}

export default function SubscriptionPlansSection({ section, plans = [], settings = {} }) {
  const content = section?.content || {};
  const comingSoon = Boolean(settings?.comingSoon);
  if (!plans.length && !comingSoon) return null;
  const customPlan = plans.find((plan) => plan.isCustom);
  const standardPlans = plans.filter((plan) => !plan.isCustom);
  const limit = Math.min(Number(content.limit) || 4, standardPlans.length);

  if (comingSoon) {
    return (
      <section className="container-page py-12 md:py-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-orange p-6 text-brand-ink shadow-lift md:p-10">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-brand-sun/30 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
                {settings.comingSoonBadge || 'Próximamente'}
              </span>
              <h2 className="mt-4 text-2xl font-black text-balance text-brand-ink md:text-4xl">
                {settings.comingSoonTitle || 'Estamos preparando la Suscripción al Club Poroto'}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-brand-ink/80">
                {settings.comingSoonText ||
                  'Muy pronto vas a poder elegir tu plan y recibir tu pedido en casa.'}
              </p>
            </div>
            <Link
              href="/suscripcion"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-brand-orange-ink transition hover:-translate-y-0.5 hover:bg-brand-cream"
            >
              Ver novedades
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const discount = Number(customPlan?.discountPercent) || Number(settings.customDiscountPercent) || 25;

  return (
    <section className="container-page py-12 md:py-16">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-orange/20 bg-white/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
            BOX semanal · 4 entregas al mes
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-[-0.03em] text-brand-ink md:text-4xl">
            {content.title || 'Suscripción al Club Poroto'}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-brand-ink/70 md:text-base">
            {content.text || 'Un BOX por semana en tu puerta: 4 entregas al mes con precio mensual.'}
          </p>
        </div>
        <Link
          href="/suscripcion"
          className="group inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-brand-ink py-2 pl-5 pr-2 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-brand-ink/90"
        >
          Ver planes
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-sun text-brand-ink transition group-hover:ml-0.5">
            <ArrowUpRightIcon className="h-4 w-4" />
          </span>
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-2 rounded-[1.5rem] bg-brand-orange px-5 py-4 text-brand-ink shadow-soft sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm font-extrabold sm:text-base">
          Suscripción mensual = 1 BOX por semana (4 entregas al mes)
        </p>
        <p className="text-xs font-semibold leading-5 text-brand-ink/80 sm:max-w-md sm:text-right">
          El precio es mensual y las cantidades de cada plan son por semana. En el BOX a medida
          elegís la frecuencia: cada 1, 2, 4, 6 u 8 semanas.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {standardPlans.slice(0, limit).map((plan) => (
          <SubscriptionPlanCard key={plan.id || plan.slug} plan={plan} />
        ))}
      </div>

      {customPlan ? (
        <Link
          href="/suscripcion/personalizada"
          className="group mt-4 flex flex-col gap-5 rounded-[1.75rem] border border-brand-ink/10 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-orange/30 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div className="flex items-start gap-4">
            <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-sun text-brand-ink sm:flex">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-orange/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-orange-ink">
                  {discount}% OFF
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-ink/70">
                  A tu medida
                </span>
              </div>
              <h3 className="mt-2 text-lg font-black leading-tight text-brand-ink sm:text-xl">
                ¿Tu gato tiene gustos propios? Armale su BOX a medida.
              </h3>
              <p className="mt-1 text-sm leading-6 text-brand-ink/70">
                Elegí productos y cantidades, con {discount}% OFF en cada entrega. Vos elegís la
                frecuencia: cada 1, 2, 4, 6 u 8 semanas.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-brand-ink px-5 py-2.5 text-xs font-extrabold text-white transition group-hover:bg-brand-orange-ink sm:self-auto">
            Armar su BOX a medida
            <ArrowUpRightIcon className="h-4 w-4" />
          </span>
        </Link>
      ) : null}
    </section>
  );
}

function SparklesIcon({ className = 'h-5 w-5' }) {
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
