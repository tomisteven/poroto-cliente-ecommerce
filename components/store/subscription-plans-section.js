import Link from 'next/link';
import { formatCurrency } from '@/lib/format';

function planPrice(plan) {
  return Number(plan.price) > 0 ? formatCurrency(plan.price) : 'A cotizar';
}

function frequencyLabel(plan) {
  const frequencies = (plan.frequencies || []).map(Number).filter(Boolean).sort((a, b) => a - b);
  if (!frequencies.length) return 'Frecuencia a elección';
  if (frequencies.length === 1) {
    return `Cada ${frequencies[0]} semana${frequencies[0] === 1 ? '' : 's'}`;
  }
  return `Cada ${frequencies.slice(0, -1).join(', ')} u ${frequencies.at(-1)} semanas`;
}

function planItems(plan) {
  const included = (plan.includedItems || []).filter(Boolean);
  if (included.length) return included;
  return (plan.templateItems || []).map((item) => item.label).filter(Boolean);
}

function SubscriptionPlanCard({ plan }) {
  const items = planItems(plan);

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-card border-2 border-primary/35 bg-background shadow-card transition hover:-translate-y-0.5 hover:border-primary hover:shadow-lg">
      <div className="flex items-center justify-between gap-2 bg-primary/10 px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-primary-contrast">
          ↻ Suscripción
        </span>
        {plan.isFeatured ? (
          <span className="text-[10px] font-bold uppercase tracking-wide text-primary">
            Más elegido
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-3">
          {plan.image?.url ? (
            <img
              src={plan.image.url}
              alt={plan.image.alt || plan.name}
              className="h-12 w-12 shrink-0 rounded-base border border-border object-cover"
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-base bg-surface text-xl">
              🐾
            </span>
          )}
          <div>
            <h3 className="text-lg font-extrabold leading-6">{plan.name}</h3>
            <p className="mt-0.5 text-[11px] font-semibold text-muted">{frequencyLabel(plan)}</p>
          </div>
        </div>

        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-muted">
          {plan.description}
        </p>

        <div className="mt-3 rounded-base bg-surface p-3">
          <p className="text-xl font-extrabold">{planPrice(plan)}</p>
          <p className="text-[11px] text-muted">
            {Number(plan.price) > 0 ? 'por ciclo de entrega' : 'Te cotizamos según los productos'}
          </p>
        </div>

        {items.length ? (
          <ul className="mt-3 flex-1 space-y-1 text-xs leading-5">
            {items.slice(0, 4).map((item) => (
              <li key={item} className="flex gap-1.5">
                <span className="text-success">✓</span>
                <span>{item}</span>
              </li>
            ))}
            {items.length > 4 ? (
              <li className="text-[11px] font-semibold text-muted">+{items.length - 4} más</li>
            ) : null}
          </ul>
        ) : null}

        <Link
          href={`/suscripcion?plan=${encodeURIComponent(plan.slug)}#planes`}
          className="btn-primary mt-4 w-full px-3 py-2 text-xs"
        >
          Ver plan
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
      <section className="container-page py-10">
        <div className="relative overflow-hidden rounded-card border border-primary/25 bg-text p-7 text-white shadow-card md:p-10">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/25 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" />
                {settings.comingSoonBadge || 'Próximamente'}
              </span>
              <h2 className="mt-4 text-2xl font-extrabold md:text-4xl">
                {settings.comingSoonTitle || 'Estamos preparando el club de suscripciones'}
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/70">
                {settings.comingSoonText ||
                  'Muy pronto vas a poder elegir tu plan y recibir tu reposición en casa.'}
              </p>
            </div>
            <Link
              href="/suscripcion"
              className="btn shrink-0 bg-primary text-primary-contrast hover:brightness-95"
            >
              Ver novedades
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="container-page py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Club de reposición</p>
          <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">
            {content.title || 'Suscripciones'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            {content.text ||
              'Recibí alimento, piedras sanitarias y snacks en la puerta de tu casa, con la frecuencia que elijas.'}
          </p>
        </div>
        <Link href="/suscripcion" className="btn-outline shrink-0 px-4 py-2 text-xs">
          Conocer el club
        </Link>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {standardPlans.slice(0, limit).map((plan) => (
          <SubscriptionPlanCard key={plan.id || plan.slug} plan={plan} />
        ))}
      </div>

      {customPlan ? (
        <Link
          href="/suscripcion/personalizada"
          className="mt-4 flex flex-col gap-3 rounded-card border-2 border-primary/35 bg-text p-5 text-white transition hover:border-primary sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              {Number(customPlan.discountPercent) || 25}% OFF recurrente
            </p>
            <h3 className="mt-1 text-lg font-extrabold">{customPlan.name}</h3>
            <p className="mt-1 text-sm leading-6 text-white/75">
              Elegí vos los productos, las cantidades y la frecuencia.
            </p>
          </div>
          <span className="shrink-0 rounded-button bg-primary px-4 py-2 text-xs font-bold text-primary-contrast">
            Armar mi suscripción
          </span>
        </Link>
      ) : null}
    </section>
  );
}
