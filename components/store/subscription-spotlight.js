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

function TruckIcon({ className = 'h-4 w-4' }) {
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
      <path d="M3 6.5h11v9H3z" />
      <path d="M14 9.5h3.6l3.4 3.2v2.8h-7z" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17.5" cy="18" r="1.6" />
    </svg>
  );
}

function BoxIcon({ className = 'h-4 w-4' }) {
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
      <path d="M21 8.5 12 3 3 8.5v7L12 21l9-5.5z" />
      <path d="m3 8.5 9 5.5 9-5.5" />
      <path d="M12 14v7" />
    </svg>
  );
}

function PauseIcon({ className = 'h-4 w-4' }) {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M10 9v6M14 9v6" />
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

const BENEFIT_ICONS = {
  repeat: RepeatIcon,
  truck: TruckIcon,
  box: BoxIcon,
  pause: PauseIcon,
};

export default function SubscriptionSpotlight({ section }) {
  const content = section.content || {};
  const settings = section.data?.settings || {};
  if (settings.comingSoon) return null;

  const discount = Number(settings.customDiscountPercent) || 25;
  const freeShippingMin = Number(settings.freeShippingMin) || 30000;

  const rawTitle = String(
    content.title || 'Suscripción mensual: recibí tu BOX todas las semanas'
  ).trim();
  const colonIndex = rawTitle.indexOf(':');
  const titleLead = colonIndex > 0 ? rawTitle.slice(0, colonIndex).trim() : rawTitle;
  const titleRest = colonIndex > 0 ? rawTitle.slice(colonIndex + 1).trim() : '';

  const benefits = [
    {
      icon: 'repeat',
      label: '1 BOX por semana · 4 entregas al mes',
      tone: 'bg-brand-sun text-brand-ink',
    },
    {
      icon: 'truck',
      label: `Envío gratis desde $${formatNumber(freeShippingMin)} por mes`,
      tone: 'bg-brand-mint text-brand-teal',
    },
    {
      icon: 'box',
      label: `BOX a medida con ${discount}% OFF`,
      tone: 'bg-brand-lilac text-brand-purple',
    },
    {
      icon: 'pause',
      label: 'Pausá o cancelá cuando quieras',
      tone: 'bg-brand-rose text-brand-coral',
    },
  ];

  return (
    <section className="container-page pb-3 pt-5 md:pb-4 md:pt-6">
      <div className="relative overflow-hidden rounded-[2rem] border border-white bg-gradient-to-br from-brand-lilac via-white to-brand-cream p-2.5 shadow-[0_30px_70px_-38px_rgba(91,63,214,0.45)] sm:p-4 lg:rounded-[2.5rem] lg:p-5">
        <div
          className="pointer-events-none absolute -left-16 -top-16 h-52 w-52 rounded-full bg-brand-purple/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-1/4 h-60 w-60 rounded-full bg-brand-sun/30 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid gap-3 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch lg:gap-5">
          <div className="px-3 pb-4 pt-4 sm:px-5 sm:pb-5 sm:pt-5 lg:px-6 lg:py-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-purple/15 bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-purple shadow-sm sm:text-[11px]">
              <PawIcon className="h-3 w-3 text-brand-orange" />
              {content.eyebrow || 'Suscripción al Club Poroto'}
            </p>

            <h2 className="mt-3.5 text-[2rem] font-black leading-[1.02] tracking-[-0.035em] text-brand-ink sm:text-[2.5rem] lg:text-[2.85rem]">
              <span className="block text-balance">{titleLead}</span>
              {titleRest ? (
                <span className="mt-1 block text-balance text-brand-purple">{titleRest}</span>
              ) : null}
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-ink/65 sm:text-[15px] sm:leading-7">
              {content.text ||
                'Un BOX por semana en la puerta de tu casa: 4 entregas al mes con precio mensual. Ideal para tener siempre a mano las piedritas, la comida y los accesorios de tu gato.'}
            </p>

            <ul className="mt-4 grid gap-2 sm:mt-5 sm:grid-cols-2">
              {benefits.map((benefit) => {
                const Icon = BENEFIT_ICONS[benefit.icon] || BoxIcon;
                return (
                  <li
                    key={benefit.label}
                    className="flex items-center gap-2.5 rounded-2xl border border-brand-ink/5 bg-white/85 px-2.5 py-2 shadow-[0_12px_30px_-26px_rgba(23,33,43,0.55)] sm:px-3 sm:py-2.5"
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${benefit.tone}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-bold leading-snug text-brand-ink sm:text-xs">
                      {benefit.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-[#5b3fd6] via-[#6b4aee] to-brand-purple p-5 text-white shadow-[0_26px_60px_-30px_rgba(91,63,214,0.85)] sm:p-6 lg:rounded-[2rem] lg:p-7">
            <div
              className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-brand-sun/35 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-brand-coral/25 blur-2xl"
              aria-hidden="true"
            />
            <PawIcon className="pointer-events-none absolute -bottom-5 -right-3 h-32 w-32 rotate-[18deg] text-white/[0.08]" />

            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-sun text-brand-ink shadow-[0_14px_28px_-14px_rgba(255,210,63,0.95)] sm:h-12 sm:w-12">
                  <RepeatIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/70">
                    Club Poroto
                  </p>
                  <p className="text-lg font-black leading-tight text-white sm:text-xl">
                    Tu gato siempre abastecido
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-white/85">
                Elegí un plan mensual o armá tu BOX a medida con la frecuencia que vos quieras.
              </p>
            </div>

            <div className="relative mt-5 flex flex-col gap-2">
              <Link
                href="/suscripcion"
                className="group inline-flex w-full items-center justify-between gap-3 rounded-full bg-brand-sun px-5 py-3 text-sm font-black text-brand-ink shadow-[0_16px_34px_-18px_rgba(255,210,63,0.95)] transition hover:-translate-y-0.5 hover:bg-[#ffdc63]"
              >
                Ver planes y precios
                <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/suscripcion/personalizada"
                className="group inline-flex w-full items-center justify-between gap-3 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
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
