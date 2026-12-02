import Link from 'next/link';
import JsonLd from '@/components/seo/json-ld';
import { formatCurrency } from '@/lib/format';
import { buildFaqJsonLd } from '@/lib/seo';
import { getPublicSettings } from '@/lib/settings';
import { getStoreSubscriptions } from '@/lib/storefront';

export const metadata = {
  title: 'Suscripciones de alimento y arena para gatos a domicilio',
  description:
    'Club de reposición para perros y gatos: alimento balanceado a domicilio, piedras sanitarias y snacks cada 1, 2, 4, 6 u 8 semanas. Pausá, saltá o cancelá cuando quieras.',
  keywords: [
    'arena para gatos a domicilio',
    'alimento balanceado a domicilio',
    'suscripción alimento mascotas',
    'suscripción piedras sanitarias',
    'club de reposición petshop',
  ],
  alternates: {
    canonical: '/suscripcion',
  },
  openGraph: {
    title: 'Suscripciones de alimento y arena para gatos a domicilio',
    description:
      'Recibí alimento, piedras sanitarias y snacks en la puerta de tu casa, con la frecuencia que elijas.',
    url: '/suscripcion',
    type: 'website',
  },
};

export const dynamic = 'force-dynamic';

const FAQS = [
  {
    question: '¿Qué incluye una suscripción?',
    answer:
      'Cada plan combina alimento, piedras sanitarias y snacks o juguetes. Podés elegir el plan que mejor se adapte a tu mascota y ajustar los productos con nosotros antes de la primera entrega.',
  },
  {
    question: '¿Cada cuánto recibo mi reposición?',
    answer:
      'Las frecuencias disponibles son cada 1, 2, 4, 6 u 8 semanas. Si tu mascota consume más o menos de lo previsto, podés cambiarla hasta 48 horas antes del armado.',
  },
  {
    question: '¿Cómo se cobra la suscripción?',
    answer:
      'El cobro es anticipado, entre 3 y 5 días antes del armado de cada ciclo. El precio se calcula con la lista vigente ese día y te avisamos si cambia más de lo previsto.',
  },
  {
    question: '¿Puedo pausar, saltear o cancelar?',
    answer:
      'Sí. Podés pausar, saltear un envío, cambiar la frecuencia o cancelar sin penalidad hasta 48 horas antes del armado. La baja también es simple y visible desde tu cuenta.',
  },
  {
    question: '¿El envío tiene costo?',
    answer:
      'El envío es gratis dentro del radio configurado por el petshop. Si estás más lejos, cotizamos el costo según la distancia antes de confirmar cada entrega.',
  },
  {
    question: '¿El plan Fundadores sigue disponible?',
    answer:
      'El plan Fundadores tiene cupos limitados y un beneficio extra de por vida para los primeros suscriptores. Si el cupo está agotado, podés sumarte a cualquier otro plan.',
  },
  {
    question: '¿Esto reemplaza una consulta veterinaria?',
    answer:
      'No. Es un servicio de cuidado y nutrición: te ayudamos a reponer los productos que ya usa tu mascota, pero no realizamos diagnósticos ni indicaciones clínicas.',
  },
];

function whatsappLink(whatsapp, message) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function priceLabel(plan) {
  return Number(plan.price) > 0 ? formatCurrency(plan.price) : 'A cotizar';
}

function frequencyLabel(plan) {
  const frequencies = (plan.frequencies || []).map(Number).filter(Boolean).sort((a, b) => a - b);
  if (!frequencies.length) return 'Frecuencia a elección';
  if (frequencies.length === 1) return `Cada ${frequencies[0]} semana${frequencies[0] === 1 ? '' : 's'}`;
  return `Cada ${frequencies.slice(0, -1).join(', ')} u ${frequencies.at(-1)} semanas`;
}

function ComingSoonPanel({ settings = {}, whatsapp = null }) {
  return (
    <div className="relative overflow-hidden rounded-card border border-primary/25 bg-text p-7 text-white shadow-card md:p-10">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-secondary/20 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" />
          {settings.comingSoonBadge || 'Próximamente'}
        </span>
        <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">
          {settings.comingSoonTitle || 'Estamos preparando el club de suscripciones'}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 md:text-base">
          {settings.comingSoonText ||
            'Muy pronto vas a poder elegir tu plan, armar tu caja y recibir tu reposición en la puerta de tu casa.'}
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="btn bg-primary text-primary-contrast hover:brightness-95"
            >
              Quiero que me avisen
            </a>
          ) : (
            <Link href="/contacto" className="btn bg-primary text-primary-contrast hover:brightness-95">
              Quiero que me avisen
            </Link>
          )}
          <Link
            href="/productos"
            className="btn border border-white/25 text-white hover:bg-white/10"
          >
            Mientras tanto, ver productos
          </Link>
        </div>
        <div className="mt-7 grid gap-2 text-xs text-white/65 sm:grid-cols-3">
          <p className="rounded-base border border-white/10 bg-white/5 px-3 py-2">Planes a medida</p>
          <p className="rounded-base border border-white/10 bg-white/5 px-3 py-2">25% de descuento recurrente</p>
          <p className="rounded-base border border-white/10 bg-white/5 px-3 py-2">Envío coordinado</p>
        </div>
      </div>
    </div>
  );
}

export default async function SubscriptionsPage() {
  const [settingsData, subscriptionsData] = await Promise.all([
    getPublicSettings(),
    getStoreSubscriptions(),
  ]);

  const site = settingsData?.site || {};
  const business = site.business || {};
  const plans = (subscriptionsData?.plans || []).filter((plan) => plan.isActive !== false);
  const customPlan = plans.find((plan) => plan.isCustom);
  const standardPlans = plans.filter((plan) => !plan.isCustom);
  const settings = subscriptionsData?.settings || {};
  const faqJsonLd = buildFaqJsonLd([{ category: 'Suscripciones', items: FAQS }]);
  const generalWhatsapp = whatsappLink(
    site.whatsapp,
    'Hola, quiero información sobre las suscripciones de Poroto Petshop.'
  );
  const foundersRemaining = Number(settings.foundersRemaining) || 0;
  const showFounders = Boolean(settings.foundersEnabled);
  const comingSoon = Boolean(settings.comingSoon);
  const comingSoonWhatsapp = whatsappLink(
    site.whatsapp,
    'Hola, quiero que me avisen cuando esté disponible el club de suscripciones.'
  );

  return (
    <div className="bg-background">
      <JsonLd data={faqJsonLd} />

      <section className="relative overflow-hidden bg-primary text-primary-contrast">
        <div className="container-page grid gap-10 py-14 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-20">
          <div className="animate-fade-up">
            <p className="inline-flex rounded-button bg-black/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wide">
              Club de reposición
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
              Tu alimento y la arena de tu gato, siempre a mano.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-primary-contrast/80 md:text-lg">
              Suscripción de alimento balanceado a domicilio, arena para gatos y snacks para perros.
              Elegís el plan y la frecuencia; nosotros coordinamos la entrega y vos te olvidás de
              volver a pedir.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {comingSoon ? (
                <>
                  <span className="btn cursor-default border border-white/30 bg-white/15 text-white">
                    {settings.comingSoonBadge || 'Próximamente'}
                  </span>
                  {comingSoonWhatsapp ? (
                    <a
                      href={comingSoonWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn bg-white text-primary hover:brightness-95"
                    >
                      Quiero que me avisen
                    </a>
                  ) : (
                    <Link href="/contacto" className="btn bg-white text-primary hover:brightness-95">
                      Quiero que me avisen
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <a href="#planes" className="btn bg-white text-primary hover:brightness-95">
                    Ver planes
                  </a>
                  <Link
                    href="/suscripcion/personalizada"
                    className="btn bg-primary-contrast text-white hover:brightness-110"
                  >
                    Armar mi suscripción
                  </Link>
                  {generalWhatsapp ? (
                    <a
                      href={generalWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn border border-primary-contrast/30 text-primary-contrast hover:bg-black/10"
                    >
                      Quiero suscribirme
                    </a>
                  ) : (
                    <Link
                      href="/contacto"
                      className="btn border border-primary-contrast/30 text-primary-contrast hover:bg-black/10"
                    >
                      Quiero suscribirme
                    </Link>
                  )}
                </>
              )}
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-primary-contrast/80">
              <span>✓ Sin permanencia</span>
              <span>✓ Pausá o saltá cuando quieras</span>
              <span>✓ Envío coordinado</span>
            </div>
          </div>

          <div className="rounded-card border border-primary-contrast/15 bg-white/70 p-5 shadow-card backdrop-blur md:p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-primary">Pensado para tu rutina</p>
            <div className="mt-4 grid gap-3">
              {[
                ['Alimento', 'Balanceado, por kilo o en bolsa cerrada.'],
                ['Piedras sanitarias', 'Para que el arenero nunca falte.'],
                ['Snacks y juguetes', 'Un extra para variar cada ciclo.'],
                ['Entrega coordinada', 'Elegís día y ventana horaria.'],
              ].map(([title, text]) => (
                <div key={title} className="rounded-base bg-white/80 p-3">
                  <p className="text-sm font-extrabold">{title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-primary-contrast/70">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {showFounders && !comingSoon ? (
        <section className="container-page pt-8">
          <div className="flex flex-col gap-4 rounded-card border border-secondary/30 bg-secondary/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-secondary">Plan Fundadores</p>
              <h2 className="mt-1 text-xl font-extrabold">
                {foundersRemaining > 0
                  ? `Quedan ${foundersRemaining} cupos con beneficio de por vida`
                  : 'Cupo de Fundadores completo'}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
                {settings.foundersBenefit ||
                  'Los primeros suscriptores se quedan con un beneficio exclusivo de por vida.'}
              </p>
            </div>
            {generalWhatsapp && foundersRemaining > 0 ? (
              <a
                href={whatsappLink(
                  site.whatsapp,
                  'Hola, quiero reservar un cupo del Plan Fundadores de suscripciones.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary shrink-0"
              >
                Reservar mi cupo
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      <section id="planes" className="container-page scroll-mt-24 py-12 md:py-16">
        {comingSoon ? (
          <ComingSoonPanel settings={settings} whatsapp={comingSoonWhatsapp} />
        ) : (
          <>
        <header className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Nuestros planes</p>
          <h2 className="mt-1 text-3xl font-extrabold md:text-4xl">Elegí cómo querés reponer</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Todos los planes incluyen entrega a domicilio coordinada y la posibilidad de pausar,
            saltear o cancelar antes del cierre de cada ciclo.
          </p>
        </header>

        {!plans.length ? (
          <div className="surface-card mt-8 p-8 text-center">
            <h3 className="text-xl font-extrabold">Estamos preparando los planes</h3>
            <p className="mt-2 text-sm text-muted">
              Escribinos y te contamos las opciones disponibles para tu mascota.
            </p>
            {generalWhatsapp ? (
              <a
                href={generalWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-5"
              >
                Consultar por WhatsApp
              </a>
            ) : null}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {standardPlans.map((plan) => {
              const discountValue =
                Number(plan.price) > 0 ? 0 : Number(plan.discountPercent) || 0;
              const included = (plan.includedItems || []).filter(Boolean);
              const items = included.length
                ? included
                : (plan.templateItems || []).map((item) => item.label).filter(Boolean);
              const planWhatsapp = whatsappLink(
                site.whatsapp,
                `Hola, quiero suscribirme al plan ${plan.name}.`
              );

              return (
                <article
                  key={plan.id || plan.slug}
                  className={`surface-card flex flex-col overflow-hidden p-5 transition hover:-translate-y-1 hover:shadow-lg ${
                    plan.isFeatured ? 'border-primary ring-2 ring-primary/20' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap gap-1.5">
                        {plan.isFeatured ? (
                          <span className="rounded-button bg-primary px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-primary-contrast">
                            Más elegido
                          </span>
                        ) : null}
                        {discountValue > 0 ? (
                          <span className="rounded-button bg-success/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-success">
                            {discountValue}% off
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-2 text-xl font-extrabold">{plan.name}</h3>
                    </div>
                    {plan.image?.url ? (
                      <img
                        src={plan.image.url}
                        alt={plan.image.alt || plan.name}
                        className="h-14 w-14 shrink-0 rounded-base border border-border object-cover"
                      />
                    ) : null}
                  </div>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-muted">{plan.description}</p>

                  <div className="mt-4 rounded-base bg-surface p-3">
                    <p className="text-2xl font-extrabold text-text">{priceLabel(plan)}</p>
                    <p className="text-xs text-muted">
                      {Number(plan.price) > 0 ? 'por ciclo de entrega' : 'Te cotizamos según los productos'}
                    </p>
                  </div>

                  {items.length ? (
                    <div className="mt-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted">Incluye</p>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        {items.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="mt-0.5 text-success">✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="mt-4 border-t border-border pt-3 text-xs text-muted">
                    <p>{frequencyLabel(plan)}</p>
                    {settings.freeShippingRadiusKm > 0 ? (
                      <p className="mt-1">Envío gratis hasta {settings.freeShippingRadiusKm} km.</p>
                    ) : null}
                    {settings.cutoffHours > 0 ? (
                      <p className="mt-1">Cambios hasta {settings.cutoffHours} hs antes del armado.</p>
                    ) : null}
                  </div>

                  <div className="mt-auto pt-5">
                    {planWhatsapp ? (
                      <a
                        href={planWhatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary w-full"
                      >
                        Quiero este plan
                      </a>
                    ) : (
                      <Link href="/contacto" className="btn-primary w-full">
                        Quiero este plan
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
          </>
        )}
      </section>

      {customPlan && !comingSoon ? (
        <section className="container-page py-10">
          <div className="flex flex-col gap-6 rounded-card bg-text p-7 text-white md:flex-row md:items-center md:justify-between md:p-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-primary">
                {Number(customPlan.discountPercent) || 25}% OFF recurrente
              </p>
              <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">{customPlan.name}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
                {customPlan.description}
              </p>
              {(customPlan.includedItems || []).length ? (
                <ul className="mt-4 grid gap-1.5 text-xs text-white/80 sm:grid-cols-2">
                  {customPlan.includedItems.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-primary">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <Link
              href="/suscripcion/personalizada"
              className="btn shrink-0 bg-primary text-primary-contrast hover:brightness-95"
            >
              Armar mi suscripción
            </Link>
          </div>
        </section>
      ) : null}

      <section className="bg-surface py-12 md:py-16">
        <div className="container-page">
          <header className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wide text-primary">Cómo funciona</p>
            <h2 className="mt-1 text-3xl font-extrabold md:text-4xl">Reponer es simple</h2>
          </header>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['1', 'Elegí tu plan', 'Esencial, Completo Gato, Completo Perro o Multi-mascota.'],
              ['2', 'Contanos de tu mascota', 'Edad, peso, marca actual y restricciones para armar la caja.'],
              ['3', 'Coordinamos la entrega', 'Elegís día, ventana horaria y dirección dentro de la zona.'],
              ['4', 'Recibí y ajustá', 'Pausá, saltá o cambiá la frecuencia cuando lo necesites.'],
            ].map(([step, title, text]) => (
              <article key={step} className="surface-card p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-contrast">
                  {step}
                </span>
                <h3 className="mt-3 text-lg font-extrabold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 md:py-16">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-card bg-primary p-6 text-primary-contrast md:p-8">
            <h2 className="text-3xl font-extrabold">Elegí tu ritmo</h2>
            <p className="mt-2 text-sm leading-6 text-primary-contrast/80">
              No todos los hogares consumen al mismo ritmo. Por eso podés elegir la frecuencia que
              mejor se adapte a tu mascota.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-2 text-center sm:grid-cols-5">
              {[1, 2, 4, 6, 8].map((frequency) => (
                <div key={frequency} className="rounded-base bg-white/70 p-3">
                  <p className="text-2xl font-extrabold">{frequency}</p>
                  <p className="text-[11px] font-semibold text-primary-contrast/70">
                    semana{frequency === 1 ? '' : 's'}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-xs leading-5 text-primary-contrast/70">
              El cobro es anticipado y se realiza entre {settings.billingLeadDays || 4} días antes del
              armado. Si el total cambia más del {settings.priceChangeThresholdPercent || 5}%, te
              avisamos con {settings.priceChangeNoticeDays || 7} días de anticipación.
            </p>
          </div>

          <div className="surface-card p-6 md:p-8">
            <h2 className="text-3xl font-extrabold">Pensado para cuidar tu rutina</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ['Sin permanencia', 'Podés cancelar sin penalidad antes del cierre del ciclo.'],
                ['Cambios simples', 'Frecuencia, ítems o dirección hasta 48 hs antes del armado.'],
                ['Envío coordinado', 'Dentro del radio de envío gratis o cotizado por distancia.'],
                ['Atención directa', 'Te acompañamos por WhatsApp para ajustar tu plan.'],
              ].map(([title, text]) => (
                <div key={title} className="rounded-base border border-border p-4">
                  <h3 className="text-sm font-extrabold">{title}</h3>
                  <p className="mt-1 text-xs leading-5 text-muted">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-base bg-surface p-4 text-xs leading-5 text-muted">
              El servicio de suscripción es de cuidado y nutrición. No reemplaza una consulta
              veterinaria ni incluye diagnósticos o tratamientos.
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-12 md:py-16">
        <div className="container-page max-w-4xl">
          <header>
            <p className="text-xs font-bold uppercase tracking-wide text-primary">Preguntas frecuentes</p>
            <h2 className="mt-1 text-3xl font-extrabold md:text-4xl">Todo sobre tu suscripción</h2>
          </header>
          <div className="mt-6 space-y-2">
            {FAQS.map((faq) => (
              <details key={faq.question} className="surface-card p-4">
                <summary className="cursor-pointer font-bold">{faq.question}</summary>
                <p className="mt-2 text-sm leading-6 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 md:py-16">
        <div className="flex flex-col gap-5 rounded-card bg-text p-7 text-white md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              {comingSoon ? settings.comingSoonBadge || 'Próximamente' : 'Empezá hoy'}
            </p>
            <h2 className="mt-1 text-3xl font-extrabold">
              {comingSoon
                ? 'Muy pronto vas a poder sumarte.'
                : 'Que nunca falte alimento ni arena para gatos.'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
              {comingSoon
                ? settings.comingSoonText ||
                  'Dejanos tus datos y te avisamos cuando el club esté disponible.'
                : 'Contanos qué usa tu mascota y armamos tu plan. También podés consultarnos por el Plan Fundadores si todavía quedan cupos.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {comingSoon ? (
              comingSoonWhatsapp ? (
                <a
                  href={comingSoonWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn bg-primary text-primary-contrast hover:brightness-95"
                >
                  Quiero que me avisen
                </a>
              ) : (
                <Link href="/contacto" className="btn bg-primary text-primary-contrast hover:brightness-95">
                  Quiero que me avisen
                </Link>
              )
            ) : generalWhatsapp ? (
              <a
                href={generalWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn bg-primary text-primary-contrast hover:brightness-95"
              >
                Hablar por WhatsApp
              </a>
            ) : (
              <Link href="/contacto" className="btn bg-primary text-primary-contrast hover:brightness-95">
                Contactanos
              </Link>
            )}
            <Link
              href="/terminos-y-condiciones"
              className="btn border border-white/30 text-white hover:bg-white/10"
            >
              Términos y condiciones
            </Link>
          </div>
        </div>
        {business.name ? (
          <p className="mt-4 text-center text-xs text-muted">
            {business.name} · {business.city || 'Buenos Aires'}
          </p>
        ) : null}
      </section>
    </div>
  );
}
