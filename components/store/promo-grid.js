import Link from 'next/link';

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
    className: 'bg-brand-teal text-white',
    iconClass: 'bg-white/15 text-white',
    ctaClass: 'bg-white text-brand-teal hover:bg-brand-cream',
    decoration: 'bg-white/10',
    big: true,
  },
  {
    key: 'club',
    eyebrow: 'BOX a medida',
    title: '25% OFF en tu BOX a medida',
    text: 'Elegí productos, cantidades y frecuencia: todas las semanas o cada 2, 4, 6 u 8 semanas.',
    cta: 'Armar mi BOX',
    href: '/suscripcion/personalizada',
    icon: 'repeat',
    className: 'bg-brand-purple text-white',
    iconClass: 'bg-white/15 text-white',
    ctaClass: 'bg-white text-brand-purple hover:bg-brand-lilac',
    decoration: 'bg-white/10',
  },
  {
    key: 'envio',
    eyebrow: 'Envíos',
    title: 'Llegamos a tu zona',
    text: 'Coordinamos la entrega puerta a puerta.',
    cta: 'Ver zonas',
    href: '/envios',
    icon: 'truck',
    className: 'bg-brand-sky text-brand-ink',
    iconClass: 'bg-white/40 text-brand-ink',
    ctaClass: 'bg-brand-ink text-white hover:bg-brand-ink/90',
    decoration: 'bg-white/30',
  },
  {
    key: 'retiro',
    eyebrow: 'Retiro en local',
    title: 'Pasá a buscarlo sin costo',
    text: 'Preparamos tu pedido y te avisamos.',
    cta: 'Cómo llegar',
    href: '/contacto',
    icon: 'store',
    className: 'bg-brand-sun text-brand-ink',
    iconClass: 'bg-white/40 text-brand-ink',
    ctaClass: 'bg-brand-ink text-white hover:bg-brand-ink/90',
    decoration: 'bg-white/30',
  },
  {
    key: 'asesoria',
    eyebrow: 'Asesoramiento',
    title: 'Te ayudamos a elegir',
    text: 'Contanos sobre tu mascota y armamos la recomendación.',
    cta: 'Escribinos',
    href: '/contacto',
    icon: 'heart',
    className: 'bg-brand-rose text-brand-ink',
    iconClass: 'bg-white/60 text-brand-coral',
    ctaClass: 'bg-brand-coral text-white hover:bg-brand-coral/90',
    decoration: 'bg-white/40',
  },
];

function FallbackCard({ promo }) {
  return (
    <Link
      href={promo.href}
      className={`group relative flex flex-col overflow-hidden rounded-[1.75rem] p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-6 ${
        promo.className
      } ${promo.big ? 'min-h-[260px] justify-between sm:col-span-2 lg:col-span-6 lg:row-span-2' : 'min-h-[170px] lg:col-span-3'}`}
    >
      <span
        className={`pointer-events-none absolute -right-10 -top-10 rounded-full blur-2xl ${promo.big ? 'h-48 w-48' : 'h-32 w-32'} ${promo.decoration}`}
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-8 -right-4 select-none opacity-[0.12] transition duration-500 group-hover:scale-110 group-hover:opacity-20"
        aria-hidden="true"
      >
        <PromoIcon name={promo.icon} className={promo.big ? 'h-40 w-40' : 'h-24 w-24'} />
      </span>

      <span
        className={`relative flex h-11 w-11 items-center justify-center rounded-2xl backdrop-blur ${promo.iconClass}`}
      >
        <PromoIcon name={promo.icon} className="h-5 w-5" />
      </span>

      <div className="relative mt-4">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] opacity-80">
          {promo.eyebrow}
        </p>
        <h3
          className={`mt-1.5 font-black leading-tight ${
            promo.big ? 'max-w-sm text-2xl sm:text-3xl' : 'text-base sm:text-lg'
          }`}
        >
          {promo.title}
        </h3>
        <p className={`mt-2 max-w-sm leading-6 ${promo.big ? 'text-sm' : 'text-xs'} opacity-80`}>
          {promo.text}
        </p>
      </div>

      <span
        className={`relative mt-5 inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition group-hover:gap-3 ${promo.ctaClass}`}
      >
        {promo.cta}
        <ArrowIcon className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}

const BANNER_TONES = [
  'bg-brand-teal text-white',
  'bg-brand-purple text-white',
  'bg-brand-sky text-brand-ink',
  'bg-brand-sun text-brand-ink',
  'bg-brand-rose text-brand-ink',
];

function BannerCard({ banner, index }) {
  const tone = BANNER_TONES[index % BANNER_TONES.length];
  const isLight = index % 5 === 2 || index % 5 === 3 || index % 5 === 4;
  const ctaClass = isLight
    ? 'bg-brand-ink text-white hover:bg-brand-ink/90'
    : 'bg-white text-brand-ink hover:bg-brand-cream';
  const [desktop, mobile] = [banner.imageDesktop?.url, banner.imageMobile?.url];
  const image = desktop || mobile;

  return (
    <Link
      href={banner.link || '/productos'}
      className={`group relative flex min-h-[190px] flex-col justify-end overflow-hidden rounded-[1.75rem] p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-6 ${
        index === 0 ? 'sm:col-span-2 lg:col-span-6 lg:row-span-2' : 'lg:col-span-3'
      } ${tone}`}
    >
      {image ? (
        <>
          <img
            src={image}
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

      <div className={`relative ${image ? 'text-white' : ''}`}>
        {banner.subtitle ? (
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] opacity-80">
            {banner.subtitle}
          </p>
        ) : null}
        <h3
          className={`mt-1.5 font-black leading-tight ${
            index === 0 ? 'max-w-md text-2xl sm:text-3xl' : 'text-base sm:text-lg'
          }`}
        >
          {banner.title || 'Promoción Poroto'}
        </h3>
        {banner.text ? (
          <p className={`mt-2 max-w-md leading-6 opacity-80 ${index === 0 ? 'text-sm' : 'text-xs'}`}>
            {banner.text}
          </p>
        ) : null}
        {banner.buttonText ? (
          <span
            className={`mt-4 inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition group-hover:gap-3 ${ctaClass}`}
          >
            {banner.buttonText}
            <ArrowIcon className="h-3.5 w-3.5" />
          </span>
        ) : null}
      </div>
    </Link>
  );
}

export default function PromoGrid({ section }) {
  const banners = (section?.data?.banners || []).filter((banner) => banner?.title);
  const content = section?.content || {};
  const useBanners = banners.length > 0;

  return (
    <section className="container-page py-10 md:py-14">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">
            {content.eyebrow || 'Comprá como te gusta'}
          </p>
          <h2 className="mt-2 max-w-2xl text-2xl font-black text-balance md:text-3xl">
            {content.title || 'Más fácil, más rico, más Poroto'}
          </h2>
          {content.text ? (
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{content.text}</p>
          ) : null}
        </div>
        <Link
          href="/productos"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink shadow-sm transition hover:border-brand-orange hover:text-brand-orange"
        >
          Ver todo el catálogo
          <ArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12">
        {useBanners
          ? banners.slice(0, 5).map((banner, index) => (
              <BannerCard key={banner.id || banner._id || index} banner={banner} index={index} />
            ))
          : FALLBACK_PROMOS.map((promo) => <FallbackCard key={promo.key} promo={promo} />)}
      </div>
    </section>
  );
}
