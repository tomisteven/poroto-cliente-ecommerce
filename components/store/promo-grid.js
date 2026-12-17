import Link from 'next/link';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';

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

function PromoIcon({ name, className = 'h-7 w-7' }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': 'true',
  };

  switch (name) {
    case 'truck':
      return (
        <svg {...common}>
          <path d="M3 6.5h11v9H3z" />
          <path d="M14 9.5h3.6l3.4 3.2v2.8h-7z" />
          <circle cx="7" cy="18" r="1.6" />
          <circle cx="17.5" cy="18" r="1.6" />
        </svg>
      );
    case 'store':
      return (
        <svg {...common}>
          <path d="M4 10v10h16V10" />
          <path d="M3 10 5 4h14l2 6" />
          <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
          <path d="M10 20v-5h4v5" />
        </svg>
      );
    case 'repeat':
      return (
        <svg {...common}>
          <path d="M4 10a6 6 0 0 1 10.4-4.1L17 8" />
          <path d="M20 14a6 6 0 0 1-10.4 4.1L7 16" />
          <path d="M17 4v4h-4" />
          <path d="M7 20v-4h4" />
        </svg>
      );
    case 'scale':
      return (
        <svg {...common}>
          <path d="M12 4v16" />
          <path d="M6 8h12" />
          <path d="m6 8-3 7h6z" />
          <path d="m18 8-3 7h6z" />
          <path d="M8 20h8" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7a4.1 4.1 0 0 1 7 3.6C19 15.6 12 20 12 20Z" />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...common}>
          <path d="M5 19c8 1 14-4 14-14-8 0-14 4-14 11 0 1 .3 2 .3 2" />
          <path d="M5 19c2-4 5-7 9-9" />
        </svg>
      );
    case 'paw':
      return (
        <svg {...common}>
          <circle cx="7" cy="8" r="1.7" />
          <circle cx="12" cy="6.5" r="1.7" />
          <circle cx="17" cy="8" r="1.7" />
          <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
        </svg>
      );
    case 'spark':
    default:
      return (
        <svg {...common}>
          <path d="m12 3 2.2 6.4L21 12l-6.8 2.6L12 21l-2.2-6.4L3 12l6.8-2.6z" />
        </svg>
      );
  }
}

const FALLBACK_PROMOS = [
  {
    key: 'kilo',
    eyebrow: 'Venta por kilo',
    title: 'Alimento fresco, la cantidad que necesitás',
    text: 'Elegí los kilos exactos para tu mascota, sin comprar de más.',
    cta: 'Elegir kilos',
    href: '/productos',
    icon: 'scale',
    className: 'bg-brand-teal-ink text-white',
    iconClass: 'bg-white/15 text-white',
    ctaClass: 'border border-white/30 bg-white/15 text-white hover:bg-white/25',
    decoration: 'bg-white/10',
    big: true,
  },
  {
    key: 'envio',
    eyebrow: 'Envíos',
    title: 'Llegamos a tu zona',
    text: 'Coordinamos la entrega puerta a puerta.',
    cta: 'Ver zonas',
    href: '/envios',
    icon: 'truck',
    className: 'bg-brand-blue text-white',
    iconClass: 'bg-white/15 text-white',
    ctaClass: 'border border-white/30 bg-white/15 text-white hover:bg-white/25',
    decoration: 'bg-white/10',
  },
  {
    key: 'retiro',
    eyebrow: 'Retiro en local',
    title: 'Pasá a buscarlo sin costo',
    text: 'Preparamos tu pedido y te avisamos.',
    cta: 'Cómo llegar',
    href: '/contacto',
    icon: 'store',
    className: 'bg-brand-orange-ink text-white',
    iconClass: 'bg-white/15 text-white',
    ctaClass: 'border border-white/30 bg-white/15 text-white hover:bg-white/25',
    decoration: 'bg-white/10',
  },
  {
    key: 'asesoria',
    eyebrow: 'Asesoramiento',
    title: 'Te ayudamos a elegir',
    text: 'Contanos sobre tu mascota y armamos la recomendación.',
    cta: 'Escribinos',
    href: '/contacto',
    icon: 'heart',
    className: 'bg-brand-coral-ink text-white',
    iconClass: 'bg-white/15 text-white',
    ctaClass: 'border border-white/30 bg-white/15 text-white hover:bg-white/25',
    decoration: 'bg-white/10',
  },
];

function FallbackCard({ promo }) {
  return (
    <article
      className={`group relative flex min-h-[158px] flex-col overflow-hidden rounded-[1.4rem] p-4 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift ${promo.className}`}
    >
      <span
        className={`pointer-events-none absolute -right-8 -top-8 rounded-full blur-2xl ${promo.big ? 'h-32 w-32' : 'h-24 w-24'} ${promo.decoration}`}
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-6 -right-3 select-none opacity-[0.12] transition duration-500 group-hover:scale-110 group-hover:opacity-20"
        aria-hidden="true"
      >
        <PromoIcon name={promo.icon} className="h-20 w-20" />
      </span>

      <span
        className={`relative flex h-9 w-9 items-center justify-center rounded-xl backdrop-blur ${promo.iconClass}`}
      >
        <PromoIcon name={promo.icon} className="h-4 w-4" />
      </span>

      <div className="relative mt-2.5 text-white">
        <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-white">
          {promo.eyebrow}
        </p>
        <h3
          className={`mt-1 font-black leading-tight text-white ${
            promo.big ? 'text-base sm:text-[17px]' : 'text-sm sm:text-[15px]'
          }`}
        >
          {promo.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[11px] leading-[1.4] text-white">{promo.text}</p>
      </div>

      <span
        className={`relative mt-3 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold transition group-hover:gap-2.5 ${promo.ctaClass}`}
      >
        {promo.cta}
        <ArrowIcon className="h-3 w-3" />
      </span>
      <Link
        href={promo.href}
        className="absolute inset-0 z-10 rounded-[1.4rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        aria-label={`${promo.cta}: ${promo.title}`}
      >
        <span className="sr-only">
          {promo.cta}: {promo.title}
        </span>
      </Link>
    </article>
  );
}

const BANNER_TONES = [
  'bg-brand-teal-ink text-white',
  'bg-brand-purple-ink text-white',
  'bg-brand-blue text-white',
  'bg-brand-orange-ink text-white',
  'bg-brand-coral-ink text-white',
];

function BannerCard({ banner, index }) {
  const tone = BANNER_TONES[index % BANNER_TONES.length];
  const ctaClass =
    'border border-white/30 bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm';
  const [desktop, mobile] = [banner.imageDesktop?.url, banner.imageMobile?.url];
  const image = desktop || mobile;

  return (
    <article
      className={`group relative flex min-h-[170px] flex-col justify-end overflow-hidden rounded-[1.4rem] p-4 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift ${tone}`}
    >
      {image ? (
        <>
          <img
            src={optimizedImageUrl(image, 800)}
            srcSet={optimizedImageSrcSet(image, [400, 800])}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 240px"
            alt={banner.imageDesktop?.alt || banner.imageMobile?.alt || banner.title || ''}
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
          <span
            className="absolute inset-0 bg-gradient-to-t from-brand-ink/85 via-brand-ink/35 to-transparent"
            aria-hidden="true"
          />
        </>
      ) : (
        <>
          <span
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/15 blur-2xl"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -bottom-10 -left-6 select-none opacity-[0.12]"
            aria-hidden="true"
          >
            <PromoIcon name="paw" className="h-40 w-40" />
          </span>
        </>
      )}

      <div className="relative text-white">
        {banner.subtitle ? (
          <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-white">
            {banner.subtitle}
          </p>
        ) : null}
        <h3 className="mt-1.5 text-base font-black leading-tight text-white sm:text-[17px]">
          {banner.title || 'Promoción Poroto'}
        </h3>
        {banner.text ? (
          <p className="mt-1.5 line-clamp-2 text-[11px] leading-[1.4] text-white">
            {banner.text}
          </p>
        ) : null}
        {banner.buttonText ? (
          <span
            className={`mt-3 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold transition group-hover:gap-2.5 ${ctaClass}`}
          >
            {banner.buttonText}
            <ArrowIcon className="h-3 w-3" />
          </span>
        ) : null}
      </div>
      <Link
        href={banner.link || '/productos'}
        className="absolute inset-0 z-10 rounded-[1.4rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        aria-label={`${banner.buttonText || 'Ver promoción'}: ${banner.title || 'Promoción Poroto'}`}
      >
        <span className="sr-only">
          {banner.buttonText || 'Ver promoción'}: {banner.title || 'Promoción Poroto'}
        </span>
      </Link>
    </article>
  );
}

export default function PromoGrid({ section }) {
  const banners = (section?.data?.banners || []).filter((banner) => banner?.title);
  const content = section?.content || {};
  const useBanners = banners.length > 0;

  return (
    <section className="container-page py-6 md:py-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
            {content.eyebrow || 'Comprá como te gusta'}
          </p>
          <h2 className="mt-1 max-w-2xl text-xl font-black text-balance md:text-2xl">
            {content.title || 'Más fácil, más rico, más Poroto'}
          </h2>
          {content.text ? (
            <p className="mt-1 hidden max-w-2xl text-xs leading-5 text-muted sm:block">
              {content.text}
            </p>
          ) : null}
        </div>
        <Link
          href="/productos"
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-brand-ink/10 bg-white px-3.5 py-2 text-[11px] font-extrabold text-brand-ink shadow-sm transition hover:border-brand-orange hover:text-brand-orange-ink"
        >
          Ver catálogo completo
          <ArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div
        className={`grid gap-2.5 sm:grid-cols-2 ${
          useBanners ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
        }`}
      >
        {useBanners
          ? banners.slice(0, 5).map((banner, index) => (
              <BannerCard key={banner.id || banner._id || index} banner={banner} index={index} />
            ))
          : FALLBACK_PROMOS.map((promo) => <FallbackCard key={promo.key} promo={promo} />)}
      </div>
    </section>
  );
}
