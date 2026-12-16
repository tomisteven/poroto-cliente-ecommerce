import Link from 'next/link';
import { formatNumber } from '@/lib/format';

function ArrowIcon({ className = 'h-4 w-4' }) {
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

function RepeatIcon({ className = 'h-6 w-6' }) {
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
      <path d="M4 10a6 6 0 0 1 10.4-4.1L17 8" />
      <path d="M20 14a6 6 0 0 1-10.4 4.1L7 16" />
      <path d="M17 4v4h-4" />
      <path d="M7 20v-4h4" />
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

export default function SubscriptionSpotlight({ section }) {
  const content = section.content || {};
  const settings = section.data?.settings || {};
  if (settings.comingSoon) return null;

  const discount = Number(settings.customDiscountPercent) || 25;
  const freeShippingMin = Number(settings.freeShippingMin) || 30000;

  return (
    <section className="container-page pb-2 pt-5 md:pb-3 md:pt-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-orange via-brand-orange to-brand-coral px-5 py-6 text-white shadow-lift sm:px-7 sm:py-7 lg:px-10 lg:py-8">
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-brand-sun/35 blur-3xl"
          aria-hidden="true"
        />
        <PawIcon className="pointer-events-none absolute -bottom-6 right-[38%] hidden h-32 w-32 rotate-[-18deg] text-white/10 lg:block" />

        <div className="relative grid gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white backdrop-blur sm:text-[11px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" aria-hidden="true" />
              {content.eyebrow || 'Suscripción al Club Poroto'}
            </p>

            <h2 className="mt-3 max-w-2xl text-3xl font-black leading-[1.02] tracking-[-0.03em] text-balance text-white sm:text-4xl lg:text-[2.6rem]">
              {content.title || 'Suscripción mensual: recibí tu BOX todas las semanas'}
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base sm:leading-7">
              {content.text ||
                'Un BOX por semana en la puerta de tu casa: 4 entregas al mes con precio mensual. Ideal para tener siempre a mano las piedritas, la comida y los accesorios de tu gato.'}
            </p>

            <ul className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-white">
              <li className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5">
                1 BOX por semana · 4 entregas al mes
              </li>
              <li className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5">
                Envío gratis desde ${formatNumber(freeShippingMin)} por mes
              </li>
              <li className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5">
                BOX a medida con {discount}% OFF
              </li>
              <li className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5">
                Pausá o cancelá cuando quieras
              </li>
            </ul>
          </div>

          <div className="rounded-[1.6rem] border border-white/25 bg-white/12 p-4 backdrop-blur-sm sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-orange shadow-sm">
                <RepeatIcon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/80">
                  Club Poroto
                </p>
                <p className="text-lg font-black leading-tight text-white">
                  Tu gato siempre abastecido
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-white/90">
              Elegí un plan mensual o armá tu BOX a medida con la frecuencia que vos quieras.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/suscripcion"
                className="group inline-flex items-center justify-between gap-3 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-brand-orange shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-cream"
              >
                Ver planes y precios
                <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/suscripcion/personalizada"
                className="group inline-flex items-center justify-between gap-3 rounded-full border border-white/35 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/20"
              >
                Armar mi BOX a medida
                <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
