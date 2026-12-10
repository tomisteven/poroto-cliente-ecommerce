import Link from 'next/link';
import { formatCurrency } from '@/lib/format';

const PLAN_PALETTES = [
  {
    card: 'bg-white',
    top: 'bg-brand-sun text-brand-ink',
    badge: 'bg-brand-ink text-white',
    price: 'bg-brand-cream',
    check: 'text-brand-orange',
    button: 'bg-brand-orange text-white hover:bg-brand-orange/90',
  },
  {
    card: 'bg-white',
    top: 'bg-brand-mint text-brand-teal',
    badge: 'bg-brand-teal text-white',
    price: 'bg-brand-mint/60',
    check: 'text-brand-teal',
    button: 'bg-brand-teal text-white hover:bg-brand-teal/90',
  },
  {
    card: 'bg-white',
    top: 'bg-brand-lilac text-brand-purple',
    badge: 'bg-brand-purple text-white',
    price: 'bg-brand-lilac/60',
    check: 'text-brand-purple',
    button: 'bg-brand-purple text-white hover:bg-brand-purple/90',
  },
  {
    card: 'bg-white',
    top: 'bg-brand-rose text-brand-coral',
    badge: 'bg-brand-coral text-white',
    price: 'bg-brand-rose/60',
    check: 'text-brand-coral',
    button: 'bg-brand-coral text-white hover:bg-brand-coral/90',
  },
];

function planPrice(plan) {
  const fixed = Number(plan.price) || 0;
  if (fixed > 0) return formatCurrency(fixed);
  const variantPrices = (plan.priceVariants || [])
    .map((variant) => Number(variant.price) || 0)
    .filter((value) => value > 0);
  if (variantPrices.length) return `Desde ${formatCurrency(Math.min(...variantPrices))}`;
  return 'A cotizar';
}

function frequencyLabel(plan) {
  if (isMonthlyPlan(plan)) return 'Entrega mensual';
  const frequencies = (plan.frequencies || []).map(Number).filter(Boolean).sort((a, b) => a - b);
  if (!frequencies.length) return 'Frecuencia a elección';
  if (frequencies.length === 1) {
    return `Cada ${frequencies[0]} semana${frequencies[0] === 1 ? '' : 's'}`;
  }
  return `Cada ${frequencies.slice(0, -1).join(', ')} u ${frequencies.at(-1)} semanas`;
}

function isMonthlyPlan(plan) {
  const frequencies = (plan.frequencies || []).map(Number).filter(Boolean);
  return !frequencies.length || (frequencies.length === 1 && frequencies[0] === 4);
}

function pricePeriodLabel(plan) {
  return isMonthlyPlan(plan) ? 'por mes' : 'por entrega';
}

function levelLabel(level) {
  return { basico: 'Básico', premium: 'Premium', completo: 'Completo' }[level] || '';
}

function planItems(plan) {
  const included = (plan.includedItems || []).filter(Boolean);
  if (included.length) return included;
  return (plan.templateItems || []).map((item) => item.label).filter(Boolean);
}

function SubscriptionPlanCard({ plan, index = 0 }) {
  const items = planItems(plan);
  const palette = PLAN_PALETTES[index % PLAN_PALETTES.length];

  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-brand-ink/5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift ${palette.card}`}
    >
      <div className={`flex items-center justify-between gap-2 px-4 py-2.5 ${palette.top}`}>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${palette.badge}`}
        >
          {plan.category?.name || 'Suscripción'}
        </span>
        <div className="flex items-center gap-2">
          {plan.level ? (
            <span className="text-[10px] font-extrabold uppercase tracking-wide">
              {levelLabel(plan.level)}
            </span>
          ) : null}
          {plan.isFeatured ? (
            <span className="text-[10px] font-extrabold uppercase tracking-wide">Más elegido</span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-3">
          {plan.image?.url ? (
            <img
              src={plan.image.url}
              alt={plan.image.alt || plan.name}
              className="h-12 w-12 shrink-0 rounded-xl border border-white object-cover shadow-sm"
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-cream text-xl">
              🐾
            </span>
          )}
          <div>
            <h3 className="text-lg font-black leading-6 text-brand-ink">{plan.name}</h3>
            <p className="mt-0.5 text-[11px] font-semibold text-muted">{frequencyLabel(plan)}</p>
          </div>
        </div>

        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-muted">
          {plan.description}
        </p>

        <div className={`mt-3 rounded-xl p-3 ${palette.price}`}>
          <p className="text-xl font-black text-brand-ink">{planPrice(plan)}</p>
          <p className="text-[11px] text-brand-ink/55">
            {Number(plan.price) > 0 || plan.priceVariants?.length
              ? pricePeriodLabel(plan)
              : 'Te cotizamos según los productos'}
          </p>
        </div>

        {items.length ? (
          <ul className="mt-3 flex-1 space-y-1 text-xs leading-5 text-brand-ink/75">
            {items.slice(0, 4).map((item) => (
              <li key={item} className="flex gap-1.5">
                <span className={`font-black ${palette.check}`}>✓</span>
                <span>{item}</span>
              </li>
            ))}
            {items.length > 4 ? (
              <li className="text-[11px] font-semibold text-muted">+{items.length - 4} más</li>
            ) : null}
          </ul>
        ) : null}

        <Link
          href={`/suscripcion/plan/${encodeURIComponent(plan.slug)}`}
          className={`mt-4 inline-flex w-full items-center justify-center rounded-full px-3 py-2.5 text-xs font-extrabold transition ${palette.button}`}
        >
          Elegir plan
        </Link>
      </div>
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
      <section className="container-page py-10 md:py-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-ink p-6 text-white shadow-lift md:p-10">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-purple/35 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-brand-orange/25 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-sun/30 bg-brand-sun/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-brand-sun">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-sun" aria-hidden="true" />
                {settings.comingSoonBadge || 'Próximamente'}
              </span>
              <h2 className="mt-4 text-2xl font-black text-balance md:text-4xl">
                {settings.comingSoonTitle || 'Estamos preparando el club de suscripciones'}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">
                {settings.comingSoonText ||
                  'Muy pronto vas a poder elegir tu plan y recibir tu reposición en casa.'}
              </p>
            </div>
            <Link
              href="/suscripcion"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-sun px-5 py-3 text-sm font-extrabold text-brand-ink transition hover:-translate-y-0.5"
            >
              Ver novedades
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="container-page py-10 md:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-purple">Club de reposición</p>
          <h2 className="mt-2 text-2xl font-black text-balance text-brand-ink md:text-3xl">
            {content.title || 'Suscripciones'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            {content.text ||
              'Recibí alimento, piedras sanitarias y snacks en la puerta de tu casa, con la frecuencia que elijas.'}
          </p>
        </div>
        <Link
          href="/suscripcion"
          className="inline-flex w-fit shrink-0 items-center rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink shadow-sm transition hover:border-brand-purple hover:text-brand-purple"
        >
          Conocer el club
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {standardPlans.slice(0, limit).map((plan, index) => (
          <SubscriptionPlanCard key={plan.id || plan.slug} plan={plan} index={index} />
        ))}
      </div>

      {customPlan ? (
        <Link
          href="/suscripcion/personalizada"
          className="group mt-4 flex flex-col gap-3 overflow-hidden rounded-[1.6rem] bg-gradient-to-r from-brand-purple via-brand-purple to-brand-teal p-5 text-white shadow-lift transition hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand-sun">
              {Number(customPlan.discountPercent) || 25}% OFF todos los meses
            </p>
            <h3 className="mt-1 text-lg font-black">{customPlan.name}</h3>
            <p className="mt-1 text-sm leading-6 text-white/75">
              Elegí los productos, las cantidades y el ritmo de entrega. El total es mensual.
            </p>
          </div>
          <span className="shrink-0 self-start rounded-full bg-brand-sun px-4 py-2 text-xs font-extrabold text-brand-ink transition group-hover:gap-3 sm:self-auto">
            Armar mi suscripción
          </span>
        </Link>
      ) : null}
    </section>
  );
}
