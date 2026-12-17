import Link from 'next/link';
import JsonLd from '@/components/seo/json-ld';
import CustomSubscriptionWizard from '@/components/store/custom-subscription-wizard';
import {
  buildBreadcrumbJsonLd,
  buildMetadata,
  buildWebPageJsonLd,
  uniqueKeywords,
} from '@/lib/seo';
import { getPublicSettings } from '@/lib/settings';
import {
  getStoreCustomSubscription,
  getStoreSubscriptionCatalog,
  getStoreSubscriptions,
} from '@/lib/storefront';

export async function generateMetadata() {
  const data = await getStoreCustomSubscription();
  const plan = data?.plan;
  const seo = plan?.seo || {};
  return buildMetadata({
    title: seo.metaTitle || 'BOX a medida: suscripción con la frecuencia que elijas',
    description:
      seo.metaDescription ||
      'Armá tu BOX a medida con los productos y cantidades que elijas. Elegí la frecuencia de entrega: todas las semanas o cada 2, 4, 6 u 8 semanas. 25% de descuento en cada entrega.',
    path: seo.canonical || '/suscripcion/personalizada',
    keywords: uniqueKeywords(
      'BOX a medida',
      'suscripción personalizada para mascotas',
      'suscripción a gusto del cliente',
      'BOX semanal para gatos',
      'suscripción con frecuencia a elección',
      'petshop en Caballito',
      'Poroto Petshop'
    ),
    robots: seo.noindex ? { index: false, follow: false } : undefined,
  });
}

function whatsappLink(whatsapp, message) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function ArrowUpRightIcon({ className = 'h-4 w-4' }) {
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
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function BagIcon({ className = 'h-5 w-5' }) {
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
      <path d="M5.5 8h13l-1 12h-11l-1-12Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      <path d="M9 12h6" />
    </svg>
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

function PawIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="7" cy="8" r="1.7" />
      <circle cx="12" cy="6.5" r="1.7" />
      <circle cx="17" cy="8" r="1.7" />
      <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
    </svg>
  );
}

function TruckIcon({ className = 'h-5 w-5' }) {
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
      <path d="M3 7h11v9H3z" />
      <path d="M14 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="18" cy="18" r="1.6" />
    </svg>
  );
}

function CheckIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}

function PawPattern() {
  return (
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.04]"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 24 24' fill='%2317212b'%3E%3Ccircle cx='7' cy='8' r='1.7'/%3E%3Ccircle cx='12' cy='6.5' r='1.7'/%3E%3Ccircle cx='17' cy='8' r='1.7'/%3E%3Cpath d='M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z'/%3E%3C/svg%3E\")",
        backgroundSize: '96px 96px',
      }}
      aria-hidden="true"
    />
  );
}

function CustomVisual({ discountPercent = 25 }) {
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <div className="absolute -inset-3 rotate-2 rounded-[2.9rem] bg-brand-lilac sm:-inset-4" aria-hidden="true" />
      <div className="pointer-events-none absolute -inset-1 -rotate-1 rounded-[2.7rem] border border-brand-purple/25" aria-hidden="true" />

      <div className="relative rounded-[2.2rem] border-[6px] border-white bg-white p-4 shadow-lift sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-purple-ink">
            Tu suscripción
          </p>
          <span className="rounded-full bg-brand-lilac px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand-purple-ink">
            A tu medida
          </span>
        </div>

        <div className="mt-4 space-y-2">
          {[
            {
              title: 'Elegís los productos',
              text: 'Alimento, piedritas, snacks o juguetes.',
              icon: <BagIcon className="h-5 w-5" />,
              tone: 'bg-brand-sun/70 text-brand-ink',
            },
            {
              title: 'Ajustás las cantidades',
              text: 'Por unidad o por kilo, como necesites.',
              icon: <SparklesIcon className="h-5 w-5" />,
              tone: 'bg-brand-mint text-brand-teal-ink',
            },
            {
              title: 'Elegís la frecuencia',
              text: 'Cada 1, 2, 4, 6 u 8 semanas. Precio mensual.',
              icon: <PawIcon className="h-4 w-4" />,
              tone: 'bg-brand-lilac text-brand-purple-ink',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center gap-3 rounded-2xl border border-brand-ink/5 bg-brand-cream/55 px-3 py-2.5"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}>
                {item.icon}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-black text-brand-ink">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-brand-ink/70">{item.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-2xl bg-brand-purple-ink p-4 text-white">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/80">
                Descuento recurrente
              </p>
              <p className="mt-1 text-3xl font-black leading-none">{discountPercent}% OFF</p>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold text-white">
              en cada entrega
            </span>
          </div>
        </div>

        <div className="mt-3 rounded-2xl bg-brand-ink px-4 py-3 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-brand-sun">
              <TruckIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/70">
                Entrega
              </p>
              <p className="text-xs font-black">En la frecuencia que elijas</p>
            </div>
          </div>
          <p className="mt-2 border-t border-white/10 pt-2 text-center text-[10px] font-bold leading-4 text-brand-sun">
            Cancela la suscripción cuando quieras sin costo adicional
          </p>
        </div>
      </div>
    </div>
  );
}

export default async function CustomSubscriptionPage() {
  const [settingsData, planData, catalogData, subscriptionsData] = await Promise.all([
    getPublicSettings(),
    getStoreCustomSubscription(),
    getStoreSubscriptionCatalog(),
    getStoreSubscriptions(),
  ]);

  const site = settingsData?.site || {};
  const plan = planData?.plan;
  const catalog = catalogData?.items || [];
  const subscriptionSettings = subscriptionsData?.settings || {};
  const comingSoon = Boolean(subscriptionSettings.comingSoon);
  const whatsapp = whatsappLink(
    site.whatsapp,
    'Hola, quiero armar una suscripción a gusto del cliente.'
  );
  const waitlistWhatsapp = whatsappLink(
    site.whatsapp,
    'Hola, quiero que me avisen cuando esté disponible la suscripción a gusto del cliente.'
  );
  const discountPercent = Number(plan?.discountPercent) || 25;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Suscripciones', url: '/suscripcion' },
    { name: 'BOX a medida', url: '/suscripcion/personalizada' },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    name: 'BOX a medida: suscripción con la frecuencia que elijas',
    description:
      'Armá tu BOX a medida con los productos, cantidades y frecuencia de entrega que elijas.',
    url: '/suscripcion/personalizada',
  });

  return (
    <div className="bg-brand-cream">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={pageJsonLd} />
      <section className="relative overflow-hidden bg-brand-cream">
        <PawPattern />
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-lilac blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 top-16 h-80 w-80 rounded-full bg-brand-teal/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-brand-coral/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-page relative py-8 sm:py-10 lg:py-14">
          <Link
            href="/suscripcion"
            className="inline-flex items-center gap-2 text-xs font-extrabold text-brand-ink/70 transition hover:text-brand-purple-ink"
          >
            ← Volver a suscripciones
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-white/80 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-ink/65 shadow-sm backdrop-blur sm:text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-purple" aria-hidden="true" />
                Programa de suscripciones
              </p>

              <h1 className="mt-5 text-[2.3rem] font-black leading-[0.98] tracking-[-0.03em] text-brand-ink sm:text-5xl lg:text-[3.4rem]">
                Una suscripción
                <span className="block text-brand-purple-ink">100% a tu medida.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-brand-ink/65 sm:text-lg">
                Elegí los productos, las cantidades de cada BOX y la frecuencia de entrega: todas
                las semanas o cada 2, 4, 6 u 8 semanas. Al ser recurrente, aplicamos un{' '}
                <strong className="text-brand-ink">{discountPercent}% de descuento</strong> en cada
                entrega sobre el subtotal. El total que ves es el equivalente mensual (4 semanas).
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  `${discountPercent}% OFF en cada entrega`,
                  'Elegís la frecuencia: cada 1, 2, 4, 6 u 8 semanas',
                  'Cantidades por BOX',
                  'Precio mensual equivalente',
                  'Cancela la suscripción cuando quieras sin costo adicional',
                ].map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-brand-purple/15 bg-white/70 px-3 py-1 text-[10px] font-bold text-brand-purple-ink"
                  >
                    {label}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {comingSoon ? (
                  waitlistWhatsapp ? (
                    <a
                      href={waitlistWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-3 rounded-full bg-brand-ink py-1.5 pl-6 pr-1.5 text-sm font-bold text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-brand-ink/90"
                    >
                      Quiero que me avisen
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-sun text-brand-ink transition group-hover:bg-white">
                        <ArrowUpRightIcon className="h-4 w-4" />
                      </span>
                    </a>
                  ) : (
                    <Link
                      href="/contacto"
                      className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-bold text-white"
                    >
                      Quiero que me avisen
                    </Link>
                  )
                ) : (
                  <a
                    href="#armar"
                    className="group inline-flex items-center gap-3 rounded-full bg-brand-ink py-1.5 pl-6 pr-1.5 text-sm font-bold text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-brand-ink/90"
                  >
                    Armar mi BOX a medida
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-sun text-brand-ink transition group-hover:bg-white">
                      <ArrowUpRightIcon className="h-4 w-4" />
                    </span>
                  </a>
                )}
                <Link
                  href="/suscripcion#planes"
                  className="inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-white/70 px-5 py-3 text-sm font-bold text-brand-ink/65 transition hover:border-brand-ink/20 hover:text-brand-ink"
                >
                  Ver los planes
                  <span className="text-brand-purple-ink" aria-hidden="true">
                    →
                  </span>
                </Link>
              </div>
            </div>

            <CustomVisual discountPercent={discountPercent} />
          </div>
        </div>
      </section>

      {comingSoon ? (
        <section className="container-page pb-14 pt-4 sm:pb-16">
          <div className="relative overflow-hidden rounded-[2rem] border border-brand-purple/15 bg-white p-6 shadow-soft sm:p-8">
            <div
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-lilac blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-brand-purple/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-purple-ink">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-purple" aria-hidden="true" />
                  {subscriptionSettings.comingSoonBadge || 'Próximamente'}
                </span>
                <h2 className="mt-4 text-2xl font-black leading-tight text-brand-ink sm:text-3xl">
                  {subscriptionSettings.comingSoonTitle ||
                    'Estamos preparando el club de suscripciones'}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-brand-ink/70">
                  {subscriptionSettings.comingSoonText ||
                    'Muy pronto vas a poder armar tu BOX a medida, con los productos y la frecuencia que quieras.'}
                </p>

                <div className="mt-5 grid gap-2 text-xs text-brand-ink/65 sm:grid-cols-3">
                  {[
                    'Elegís los productos',
                    'Ajustás las cantidades',
                    'Definís la frecuencia',
                  ].map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 rounded-2xl bg-brand-cream px-3 py-2 font-bold"
                    >
                      <CheckIcon className="h-3.5 w-3.5 shrink-0 text-brand-purple-ink" />
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
                {waitlistWhatsapp ? (
                  <a
                    href={waitlistWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-brand-ink/90"
                  >
                    Quiero que me avisen
                    <ArrowUpRightIcon className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    href="/contacto"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white"
                  >
                    Quiero que me avisen
                  </Link>
                )}
                <Link
                  href="/suscripcion"
                  className="inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-brand-cream/60 px-5 py-3 text-sm font-extrabold text-brand-ink/70 transition hover:bg-brand-cream"
                >
                  Conocer el club
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : plan ? (
        <section id="armar" className="container-page scroll-mt-24 pb-16 pt-6">
          <div className="max-w-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
              Armá tu BOX a medida
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-[-0.02em] text-brand-ink md:text-4xl">
              Elegí productos, cantidades y frecuencia de entrega
            </h2>
            <p className="mt-3 text-sm leading-6 text-brand-ink/70">
              Elegí los productos y las cantidades de cada BOX. Vos elegís la frecuencia: todas las
              semanas o cada 2, 4, 6 u 8 semanas. El descuento del {discountPercent}% se aplica en
              cada entrega sobre el subtotal de productos. El total mensual es equivalente a 4
              semanas y puede ajustarse si cambia el costo de envío o el precio de algún producto.
            </p>
          </div>

          <div className="mt-7">
            <CustomSubscriptionWizard
              plan={plan}
              catalog={catalog}
              settings={site}
              subscriptionSettings={subscriptionSettings}
            />
          </div>

          {whatsapp ? (
            <p className="mt-6 text-center text-xs text-brand-ink/70">
              ¿Preferís que lo armemos juntos?{' '}
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-brand-purple-ink hover:underline"
              >
                Escribinos por WhatsApp
              </a>
              .
            </p>
          ) : null}
        </section>
      ) : (
        <section className="container-page pb-16">
          <div className="rounded-[2rem] border border-brand-ink/5 bg-white p-8 text-center shadow-soft">
            <span className="inline-flex rounded-full bg-brand-purple/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-brand-purple-ink">
              Próximamente
            </span>
            <h2 className="mt-4 text-2xl font-black text-brand-ink">
              Estamos preparando esta opción
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-brand-ink/70">
              Escribinos y te armamos una suscripción a medida.
            </p>
            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white"
              >
                Consultar por WhatsApp
                <ArrowUpRightIcon className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}
