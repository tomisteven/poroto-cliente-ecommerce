import Link from 'next/link';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';

const TEMPLATE_IDS = new Set([
  'onda',
  'bloques',
  'editorial',
  'impacto',
  'animal-onda',
  'animal-circulo',
  'animal-escenario',
]);

const DEFAULT_CONTENT = {
  template: 'onda',
  subtitle: 'TODO PARA TU MASCOTA',
  title: 'Alimento de calidad',
  titleHighlight: 'para tu mejor amigo',
  text: 'Alimento de calidad para tu mejor amigo: bolsas cerradas o fraccionadas por Kg y Club de Suscripción mensual.',
  buttonText: 'Ver alimentos',
  link: '/productos',
  badgeText: 'CALIDAD POROTO',
  highlights: [
    { title: 'Envío gratis', text: 'En compras desde $200.000' },
    { title: 'Retiro sin costo', text: 'En el local de Caballito' },
    { title: 'Compra protegida', text: 'Coordinamos pago y entrega' },
  ],
};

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

function PawIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="7" cy="8" r="1.7" />
      <circle cx="12" cy="6.5" r="1.7" />
      <circle cx="17" cy="8" r="1.7" />
      <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
    </svg>
  );
}

function HighlightIcon({ name, className = 'h-4 w-4' }) {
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
  if (name === 'truck') {
    return (
      <svg {...common}>
        <path d="M3 6.5h11v9H3z" />
        <path d="M14 9.5h3.6l3.4 3.2v2.8h-7z" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17.5" cy="18" r="1.6" />
      </svg>
    );
  }
  if (name === 'store') {
    return (
      <svg {...common}>
        <path d="M4 9.5V19h16V9.5" />
        <path d="M3 9.5 5 4h14l2 5.5" />
        <path d="M3 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
        <path d="M10 19v-4h4v4" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 3 5 6v5c0 4.4 3 8 7 10 4-2 7-5.6 7-10V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

const HIGHLIGHT_ICONS = ['truck', 'store', 'shield'];

function normalizeBanner(banner) {
  if (!banner) return { ...DEFAULT_CONTENT, image: null };
  const highlights = (Array.isArray(banner.highlights) ? banner.highlights : [])
    .map((item) => ({
      title: String(item?.title || '').trim(),
      text: String(item?.text || '').trim(),
    }))
    .filter((item) => item.title || item.text)
    .slice(0, 3);
  const title = String(banner.title || '').trim();
  const titleHighlight = String(banner.titleHighlight || '').trim();
  const image = banner.imageDesktop?.url || banner.imageMobile?.url || null;

  return {
    template: TEMPLATE_IDS.has(banner.template) ? banner.template : 'onda',
    subtitle: String(banner.subtitle || '').trim(),
    title: title || (!titleHighlight ? DEFAULT_CONTENT.title : ''),
    titleHighlight: titleHighlight || (!title ? DEFAULT_CONTENT.titleHighlight : ''),
    text: String(banner.text || '').trim(),
    buttonText: String(banner.buttonText || '').trim(),
    link: String(banner.link || '').trim() || '/productos',
    badgeText: String(banner.badgeText || '').trim(),
    highlights,
    image,
    imageAlt:
      banner.imageDesktop?.alt ||
      banner.imageMobile?.alt ||
      [title, titleHighlight].filter(Boolean).join(' ') ||
      'Poroto Petshop',
  };
}

function DoodleArrow({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 10c18 4 30 16 34 38"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1 1"
      />
      <path
        d="m31 42 11 8 7-13"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DoodleHeart({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7a4.1 4.1 0 0 1 7 3.6C19 15.6 12 20 12 20Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DoodleSpark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M20 3v10M20 27v10M3 20h10M27 20h10M8 8l7 7M25 25l7 7M32 8l-7 7M15 25l-7 7"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HeroImage({ image, alt, className = '' }) {
  if (image) {
    return (
      <img
        src={optimizedImageUrl(image, 1400)}
        srcSet={optimizedImageSrcSet(image, [800, 1400])}
        sizes="(max-width: 1024px) 100vw, 55vw"
        alt={alt}
        className={`h-full w-full object-cover ${className}`}
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
    );
  }
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-sun via-brand-orange to-brand-coral text-brand-ink ${className}`}
      aria-hidden="true"
    >
      <PawIcon className="h-24 w-24 opacity-40 sm:h-32 sm:w-32" />
    </div>
  );
}

function CutoutPet({ image, alt, className = '' }) {
  if (!image) {
    return (
      <div className={`relative flex items-end justify-center ${className}`} aria-hidden="true">
        <div className="flex aspect-[4/5] h-[82%] max-w-[82%] items-center justify-center rounded-[45%_55%_46%_54%/52%_44%_56%_48%] bg-white/55 text-brand-orange-ink/75 shadow-inner">
          <PawIcon className="h-24 w-24 sm:h-32 sm:w-32" />
        </div>
      </div>
    );
  }
  return (
    <div className={`relative flex items-end justify-center ${className}`}>
      <span
        className="pointer-events-none absolute bottom-1 left-1/2 h-6 w-[58%] -translate-x-1/2 rounded-[100%] bg-brand-ink/20 blur-md sm:h-8"
        aria-hidden="true"
      />
      <img
        src={optimizedImageUrl(image, 1000)}
        srcSet={optimizedImageSrcSet(image, [500, 1000])}
        sizes="(max-width: 1024px) 80vw, 480px"
        alt={alt}
        className="relative z-10 h-full w-full object-contain object-bottom drop-shadow-[0_28px_28px_rgba(23,33,43,0.28)]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, #000 0%, #000 calc(100% - 36px), transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, #000 0%, #000 calc(100% - 36px), transparent 100%)',
        }}
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
    </div>
  );
}

function HeroBadge({ text, className = '' }) {
  if (!text) return null;
  return (
    <div
      className={`flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-full px-3 text-center shadow-lift ring-4 ring-white sm:h-28 sm:w-28 ${className}`}
    >
      <PawIcon className="h-5 w-5 sm:h-6 sm:w-6" />
      <span className="line-clamp-2 text-[9px] font-black uppercase leading-[1.15] tracking-[0.08em] sm:text-[10px]">
        {text}
      </span>
    </div>
  );
}

function OndaTemplate({ data }) {
  return (
    <section className="relative overflow-hidden bg-brand-cream">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-sun/30 blur-3xl" />
        <div className="absolute -right-16 top-8 h-80 w-80 rounded-full bg-brand-coral/10 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-brand-teal/10 blur-3xl" />
      </div>

      <div className="container-page relative grid grid-cols-1 items-center gap-8 py-8 sm:gap-10 sm:py-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-12">
        <div className="relative z-10 min-w-0">
          {data.subtitle ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-white/85 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-ink shadow-sm backdrop-blur sm:text-[11px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" aria-hidden="true" />
              {data.subtitle}
            </p>
          ) : null}

          <h1 className="mt-4 text-4xl font-black leading-[0.96] tracking-[-0.04em] text-brand-ink sm:text-5xl lg:text-[3.55rem] xl:text-[4rem]">
            {data.title ? <span className="block">{data.title}</span> : null}{' '}
            {data.titleHighlight ? (
              <span className="mt-1 block text-brand-orange-ink">{data.titleHighlight}</span>
            ) : null}
          </h1>

          {data.text ? (
            <p className="mt-5 max-w-xl text-base font-medium leading-7 text-brand-ink/65 sm:text-lg sm:leading-8">
              {data.text}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href={data.link}
              className="group inline-flex items-center gap-3 rounded-full bg-brand-orange py-2 pl-7 pr-2.5 text-base font-black uppercase tracking-[0.04em] text-brand-ink shadow-[0_20px_45px_-16px_rgba(252,139,44,0.95)] transition duration-300 hover:-translate-y-0.5 hover:bg-brand-coral"
            >
              {data.buttonText || 'Ver productos'}
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-orange-ink shadow-sm transition group-hover:scale-105">
                <ArrowUpRightIcon className="h-5 w-5" />
              </span>
            </Link>
            <DoodleArrow className="hidden h-14 w-14 -rotate-12 text-brand-teal-ink sm:block" />
          </div>

          {data.highlights.length ? (
            <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
              {data.highlights.map((item, index) => (
                <div key={`${item.title}-${index}`} className="flex items-start gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-orange-ink shadow-sm">
                    <HighlightIcon name={HIGHLIGHT_ICONS[index] || 'shield'} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black uppercase leading-tight tracking-[0.04em] text-brand-ink">
                      {item.title}
                    </p>
                    {item.text ? (
                      <p className="mt-0.5 text-[10px] leading-snug text-brand-ink/70">{item.text}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative min-w-0">
          <div
            className="pointer-events-none absolute -right-3 -top-4 h-[88%] w-[92%] rotate-3 rounded-[2.8rem] bg-brand-sun/75 sm:-right-4 sm:-top-5"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -left-3 bottom-4 h-40 w-40 rounded-full bg-brand-coral/25 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2.4rem] border-[6px] border-white bg-brand-sand shadow-lift sm:aspect-[5/4] lg:aspect-[4/5] lg:max-h-[550px] lg:rounded-l-[8.5rem] lg:rounded-r-[2.4rem]">
            <HeroImage image={data.image} alt={data.imageAlt} />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-ink/15 via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>

          <DoodleSpark className="absolute -right-3 top-7 hidden h-10 w-10 text-brand-sun sm:block" />
          <DoodleHeart className="absolute -bottom-2 left-4 hidden h-9 w-9 rotate-12 text-brand-sun sm:block" />

          {data.badgeText ? (
            <HeroBadge
              text={data.badgeText}
              className="absolute -bottom-4 right-4 -rotate-6 bg-brand-sun text-brand-ink sm:right-7"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function BloquesTemplate({ data }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-cream via-white to-brand-lilac/60">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(23,33,43,0.14) 1px, transparent 0)",
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-brand-sun/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-brand-teal/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative grid grid-cols-1 items-center gap-8 py-8 sm:py-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-12">
        <div className="relative rounded-[2.25rem] border border-white bg-white/90 p-6 shadow-lift backdrop-blur sm:p-8 lg:p-10">
          <span
            className="absolute left-8 top-0 h-1.5 w-20 -translate-y-1/2 rounded-full bg-brand-orange"
            aria-hidden="true"
          />
          {data.subtitle ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-orange/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink sm:text-[11px]">
              <PawIcon className="h-3 w-3" />
              {data.subtitle}
            </p>
          ) : null}

          <h1 className="mt-4 text-4xl font-black leading-[0.98] tracking-[-0.04em] text-brand-ink sm:text-5xl lg:text-[3.35rem]">
            {data.title ? <span className="block">{data.title}</span> : null}{' '}
            {data.titleHighlight ? (
              <span className="mt-1 block text-brand-teal-ink">{data.titleHighlight}</span>
            ) : null}
          </h1>

          {data.text ? (
            <p className="mt-4 max-w-xl text-base leading-7 text-brand-ink/70 sm:leading-8">
              {data.text}
            </p>
          ) : null}

          <div className="mt-6">
            <Link
              href={data.link}
              className="group inline-flex items-center gap-2.5 rounded-2xl bg-brand-orange px-6 py-3.5 text-sm font-black uppercase tracking-[0.05em] text-brand-ink shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral sm:text-base"
            >
              {data.buttonText || 'Ver productos'}
              <ArrowUpRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {data.highlights.length ? (
            <div className="mt-7 grid gap-2.5 sm:grid-cols-3">
              {data.highlights.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="rounded-2xl border border-brand-ink/5 bg-brand-cream/70 p-3"
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                      index % 3 === 0
                        ? 'bg-brand-sun text-brand-ink'
                        : index % 3 === 1
                          ? 'bg-brand-mint text-brand-teal-ink'
                          : 'bg-brand-rose text-brand-coral-ink'
                    }`}
                  >
                    <HighlightIcon name={HIGHLIGHT_ICONS[index] || 'shield'} className="h-4 w-4" />
                  </span>
                  <p className="mt-2 text-[11px] font-black uppercase leading-tight tracking-[0.03em] text-brand-ink">
                    {item.title}
                  </p>
                  {item.text ? (
                    <p className="mt-1 text-[10px] leading-snug text-brand-ink/70">{item.text}</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative min-w-0">
          <div
            className="pointer-events-none absolute -right-4 -top-4 h-full w-full rounded-[2.6rem] bg-brand-sun"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-4 -left-4 h-40 w-40 rounded-[2rem] border-2 border-brand-orange/25"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2.5rem] border-[6px] border-white bg-brand-sand shadow-lift sm:aspect-[5/4] lg:aspect-[4/5] lg:max-h-[550px]">
            <HeroImage image={data.image} alt={data.imageAlt} />
          </div>
          {data.badgeText ? (
            <div className="absolute left-4 top-4 inline-flex max-w-[80%] rotate-[-3deg] items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.08em] text-brand-orange-ink shadow-soft backdrop-blur sm:left-6 sm:top-6">
              <PawIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{data.badgeText}</span>
            </div>
          ) : null}
          <DoodleArrow className="absolute -bottom-4 right-5 hidden h-14 w-14 -rotate-45 text-brand-orange-ink sm:block" />
        </div>
      </div>
    </section>
  );
}

function EditorialTemplate({ data }) {
  return (
    <section className="relative overflow-hidden bg-brand-mint/55">
      <div
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-sun/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-brand-lilac blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative grid grid-cols-1 items-center gap-8 py-8 sm:py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:py-12">
        <div className="relative order-2 mx-auto w-full max-w-[420px] lg:order-1">
          <div
            className="pointer-events-none absolute -left-5 -top-5 h-full w-full rounded-t-[12rem] rounded-b-[2rem] border-2 border-brand-orange/25"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[11rem] rounded-b-[2rem] border-[6px] border-white bg-brand-sand shadow-lift">
            <HeroImage image={data.image} alt={data.imageAlt} />
          </div>
          {data.badgeText ? (
            <div className="absolute bottom-5 left-1/2 inline-flex max-w-[85%] -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-[10px] font-black uppercase tracking-[0.1em] text-brand-orange-ink shadow-soft">
              <PawIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{data.badgeText}</span>
            </div>
          ) : null}
          <DoodleHeart className="absolute -right-4 top-8 h-8 w-8 rotate-12 text-brand-coral-ink" />
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          {data.subtitle ? (
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-brand-orange" aria-hidden="true" />
              <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-brand-orange-ink sm:text-[11px]">
                {data.subtitle}
              </p>
            </div>
          ) : null}

          <h1 className="mt-4 text-4xl font-black leading-[0.98] tracking-[-0.04em] text-brand-ink sm:text-5xl lg:text-[3.6rem]">
            {data.title ? <span className="block">{data.title}</span> : null}{' '}
            {data.titleHighlight ? (
              <span className="mt-1 block text-brand-orange-ink">{data.titleHighlight}</span>
            ) : null}
          </h1>

          {data.text ? (
            <p className="mt-4 max-w-xl text-base leading-7 text-brand-ink/65 sm:text-lg sm:leading-8">
              {data.text}
            </p>
          ) : null}

          <div className="mt-6">
            <Link
              href={data.link}
              className="group inline-flex items-center gap-3 rounded-full bg-brand-orange px-6 py-3.5 text-base font-black text-brand-ink shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral"
            >
              {data.buttonText || 'Ver productos'}
              <ArrowUpRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {data.highlights.length ? (
            <div className="mt-7 max-w-xl">
              {data.highlights.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="flex items-start gap-4 border-t border-brand-ink/10 py-3 last:border-b"
                >
                  <span className="mt-0.5 text-[11px] font-black tracking-[0.12em] text-brand-orange-ink">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold leading-snug text-brand-ink">
                      {item.title}
                    </p>
                    {item.text ? (
                      <p className="mt-0.5 text-xs leading-5 text-brand-ink/70">{item.text}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ImpactoTemplate({ data }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-orange via-brand-orange to-[#f75f3d] text-brand-ink">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 24 24' fill='%23ffffff'%3E%3Ccircle cx='7' cy='8' r='1.7'/%3E%3Ccircle cx='12' cy='6.5' r='1.7'/%3E%3Ccircle cx='17' cy='8' r='1.7'/%3E%3Cpath d='M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z'/%3E%3C/svg%3E\")",
          backgroundSize: '96px 96px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-sun/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-brand-coral/30 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative grid grid-cols-1 items-center gap-8 py-8 sm:py-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 lg:py-12">
        <div className="min-w-0">
          {data.subtitle ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-ink/15 bg-white/25 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-ink backdrop-blur sm:text-[11px]">
              <PawIcon className="h-3 w-3" />
              {data.subtitle}
            </p>
          ) : null}

          <h1 className="mt-4 text-4xl font-black leading-[0.96] tracking-[-0.04em] text-brand-ink sm:text-5xl lg:text-[3.55rem] xl:text-[4rem]">
            {data.title ? <span className="block">{data.title}</span> : null}{' '}
            {data.titleHighlight ? (
              <span className="mt-2 inline-block rounded-2xl bg-white px-4 py-1 text-brand-orange-ink shadow-lg sm:px-5">
                {data.titleHighlight}
              </span>
            ) : null}
          </h1>

          {data.text ? (
            <p className="mt-5 max-w-xl text-base leading-7 text-brand-ink/80 sm:text-lg sm:leading-8">
              {data.text}
            </p>
          ) : null}

          <div className="mt-7">
            <Link
              href={data.link}
              className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-base font-black uppercase tracking-[0.04em] text-brand-orange-ink shadow-lift transition hover:-translate-y-0.5 hover:bg-brand-cream"
            >
              {data.buttonText || 'Ver productos'}
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-orange text-brand-ink transition group-hover:scale-105">
                <ArrowUpRightIcon className="h-5 w-5" />
              </span>
            </Link>
          </div>

          {data.highlights.length ? (
            <div className="mt-8 grid max-w-2xl gap-2.5 sm:grid-cols-3">
              {data.highlights.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="rounded-2xl border border-brand-ink/15 bg-white/25 p-3 backdrop-blur"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/45 text-brand-ink">
                    <HighlightIcon name={HIGHLIGHT_ICONS[index] || 'shield'} className="h-4 w-4" />
                  </span>
                  <p className="mt-2 text-[11px] font-black uppercase leading-tight tracking-[0.04em] text-brand-ink">
                    {item.title}
                  </p>
                  {item.text ? (
                    <p className="mt-1 text-[10px] leading-snug text-brand-ink/80">{item.text}</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative min-w-0">
          <div
            className="pointer-events-none absolute -right-5 -top-5 h-full w-full rotate-2 rounded-[2.7rem] border-2 border-white/35"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2.6rem] border-[6px] border-white bg-brand-sand shadow-2xl sm:aspect-[5/4] lg:aspect-[4/5] lg:max-h-[550px]">
            <HeroImage image={data.image} alt={data.imageAlt} />
          </div>

          <DoodleSpark className="absolute -left-3 top-6 hidden h-9 w-9 text-white/80 sm:block" />
          <DoodleHeart className="absolute -right-2 bottom-10 hidden h-8 w-8 rotate-12 text-white sm:block" />

          {data.badgeText ? (
            <HeroBadge
              text={data.badgeText}
              className="absolute -bottom-4 left-4 rotate-6 bg-brand-sun text-brand-ink sm:left-7"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function AnimalOndaTemplate({ data }) {
  return (
    <section className="relative overflow-hidden bg-brand-cream">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-sun/30 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-brand-teal/10 blur-3xl" />
      </div>

      <div className="container-page relative grid grid-cols-1 items-end gap-6 pb-0 pt-8 sm:gap-8 sm:pt-10 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:pt-10">
        <div className="relative z-20 min-w-0 self-center pb-8 lg:pb-10">
          {data.subtitle ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-white/85 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-ink shadow-sm backdrop-blur sm:text-[11px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" aria-hidden="true" />
              {data.subtitle}
            </p>
          ) : null}

          <h1 className="mt-4 text-4xl font-black leading-[0.95] tracking-[-0.04em] text-brand-ink sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]">
            {data.title ? <span className="block">{data.title}</span> : null}{' '}
            {data.titleHighlight ? (
              <span className="mt-1 block text-brand-orange-ink">{data.titleHighlight}</span>
            ) : null}
          </h1>

          {data.text ? (
            <p className="mt-5 max-w-lg text-base font-medium leading-7 text-brand-ink/65 sm:text-lg sm:leading-8">
              {data.text}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href={data.link}
              className="group inline-flex items-center gap-3 rounded-full bg-brand-orange py-2 pl-7 pr-2.5 text-base font-black uppercase tracking-[0.04em] text-brand-ink shadow-[0_20px_45px_-16px_rgba(252,139,44,0.95)] transition duration-300 hover:-translate-y-0.5 hover:bg-brand-coral"
            >
              {data.buttonText || 'Ver productos'}
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-orange-ink shadow-sm transition group-hover:scale-105">
                <ArrowUpRightIcon className="h-5 w-5" />
              </span>
            </Link>
            <DoodleArrow className="hidden h-14 w-14 -rotate-12 text-brand-teal-ink sm:block" />
          </div>

          {data.highlights.length ? (
            <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
              {data.highlights.map((item, index) => (
                <div key={`${item.title}-${index}`} className="flex items-start gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-orange-ink shadow-sm">
                    <HighlightIcon name={HIGHLIGHT_ICONS[index] || 'shield'} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black uppercase leading-tight tracking-[0.04em] text-brand-ink">
                      {item.title}
                    </p>
                    {item.text ? (
                      <p className="mt-0.5 text-[10px] leading-snug text-brand-ink/70">{item.text}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative min-h-[360px] self-end sm:min-h-[440px] lg:min-h-[540px]">
          <svg
            viewBox="0 0 600 600"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="animal-onda-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c5ebff" />
                <stop offset="55%" stopColor="#e4f7ea" />
                <stop offset="100%" stopColor="#ffe7b3" />
              </linearGradient>
              <linearGradient id="animal-onda-hill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#9addc6" />
                <stop offset="100%" stopColor="#5cc8a8" />
              </linearGradient>
            </defs>
            <path
              d="M310 24C458 6 578 110 568 272c-8 152-92 306-254 314C148 594 34 472 34 296 34 152 162 43 310 24Z"
              fill="url(#animal-onda-sky)"
            />
            <path
              d="M34 438c132-92 332-90 534 18v138H34Z"
              fill="url(#animal-onda-hill)"
            />
            <path
              d="M34 296C34 152 162 43 310 24c46-6 90-2 130 9-90 494-310 548-406 530-10-86-6-181 0-267Z"
              fill="#ffffff"
              opacity="0.24"
            />
            <circle cx="472" cy="138" r="64" fill="#ffd23f" opacity="0.95" />
            <circle cx="118" cy="140" r="12" fill="#fc8b2c" opacity="0.55" />
            <circle cx="500" cy="342" r="9" fill="#ffffff" opacity="0.85" />
            <circle cx="88" cy="320" r="8" fill="#ffffff" opacity="0.75" />
            <circle cx="432" cy="88" r="6" fill="#ffffff" opacity="0.8" />
          </svg>

          <div className="absolute left-4 top-8 z-20 hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-1.5 w-7 -rotate-[28deg] rounded-full bg-brand-teal" />
            <span className="h-1.5 w-7 -rotate-[8deg] rounded-full bg-brand-teal" />
            <span className="h-1.5 w-7 rotate-[14deg] rounded-full bg-brand-teal" />
          </div>

          <CutoutPet
            image={data.image}
            alt={data.imageAlt}
            className="relative z-10 h-[360px] w-full sm:h-[440px] lg:h-[540px]"
          />

          <DoodleHeart className="absolute right-5 top-16 z-20 hidden h-8 w-8 rotate-12 text-brand-orange-ink sm:block" />

          {data.badgeText ? (
            <HeroBadge
              text={data.badgeText}
              className="absolute bottom-3 right-3 z-30 -rotate-6 bg-brand-sun text-brand-ink sm:bottom-5 sm:right-6"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function AnimalCirculoTemplate({ data }) {
  return (
    <section className="relative overflow-hidden bg-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(23,33,43,0.12) 1px, transparent 0)",
          backgroundSize: '26px 26px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-sun/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-brand-teal/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative grid grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] items-end gap-1.5 pb-0 pt-5 sm:gap-6 sm:pt-9 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:pt-10">
        <div className="relative z-20 min-w-0 self-center pb-4 sm:pb-8 lg:pb-10">
          {data.subtitle ? (
            <p className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-brand-orange/10 px-2.5 py-1 text-[8px] font-extrabold uppercase leading-tight tracking-[0.08em] text-brand-orange-ink sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[11px] sm:tracking-[0.18em]">
              <PawIcon className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
              <span className="min-w-0">{data.subtitle}</span>
            </p>
          ) : null}

          <h1 className="mt-2.5 text-[1.6rem] font-black leading-[0.98] tracking-[-0.035em] text-brand-ink sm:mt-4 sm:text-[2.65rem] sm:leading-[0.96] lg:text-[3.5rem] xl:text-[4rem]">
            {data.title ? <span className="block">{data.title}</span> : null}{' '}
            {data.titleHighlight ? (
              <span className="mt-0.5 block text-brand-coral-ink sm:mt-1">{data.titleHighlight}</span>
            ) : null}
          </h1>

          {data.text ? (
            <p className="mt-2 line-clamp-3 max-w-lg text-[11px] font-medium leading-[1.45] text-brand-ink/70 sm:mt-5 sm:line-clamp-none sm:text-lg sm:font-normal sm:leading-8 sm:text-brand-ink/65">
              {data.text}
            </p>
          ) : null}

          <div className="mt-3 sm:mt-7">
            <Link
              href={data.link}
              className="group inline-flex items-center gap-2 rounded-full bg-brand-orange px-3.5 py-2 text-[12px] font-black text-brand-ink shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral sm:gap-3 sm:px-6 sm:py-3.5 sm:text-base"
            >
              {data.buttonText || 'Ver productos'}
              <ArrowUpRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4" />
            </Link>
          </div>

          {data.highlights.length ? (
            <div className="mt-3.5 max-w-lg space-y-1 sm:mt-7 sm:space-y-2.5">
              {data.highlights.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="flex items-center gap-1.5 rounded-xl border border-brand-ink/5 bg-brand-cream/60 px-2 py-1.5 sm:items-start sm:gap-3 sm:rounded-2xl sm:px-3.5 sm:py-2.5"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 sm:rounded-xl ${
                      index % 3 === 0
                        ? 'bg-brand-sun text-brand-ink'
                        : index % 3 === 1
                          ? 'bg-brand-mint text-brand-teal-ink'
                          : 'bg-brand-rose text-brand-coral-ink'
                    }`}
                  >
                    <HighlightIcon
                      name={HIGHLIGHT_ICONS[index] || 'shield'}
                      className="h-3 w-3 sm:h-4 sm:w-4"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9px] font-black uppercase leading-[1.15] tracking-[0.03em] text-brand-ink sm:text-[11px] sm:leading-tight sm:tracking-[0.04em]">
                      {item.title}
                    </p>
                    {item.text ? (
                      <p className="mt-0.5 hidden text-[11px] leading-snug text-brand-ink/70 sm:block">
                        {item.text}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative flex min-h-[290px] min-w-0 items-end justify-center self-end sm:min-h-[440px] lg:min-h-[550px]">
          <div
            className="absolute left-1/2 top-[46%] aspect-square w-[96%] max-w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-sun shadow-glow ring-[6px] ring-brand-orange/15 sm:top-1/2 sm:w-[88%] sm:ring-[10px] lg:h-[82%] lg:w-auto lg:max-w-full lg:-translate-y-[54%]"
            aria-hidden="true"
          >
            <div className="absolute inset-[9%] rounded-full border-2 border-dashed border-brand-ink/10" />
            <PawIcon className="absolute left-[12%] top-[20%] h-4 w-4 rotate-[-18deg] text-white/55 sm:h-8 sm:w-8" />
            <PawIcon className="absolute bottom-[16%] right-[12%] h-4 w-4 rotate-[16deg] text-white/50 sm:h-9 sm:w-9" />
          </div>
          <div
            className="absolute left-[8%] top-[12%] h-3 w-3 rounded-full bg-brand-teal/70 sm:h-5 sm:w-5"
            aria-hidden="true"
          />
          <div
            className="absolute right-[10%] top-[18%] h-2.5 w-2.5 rounded-full bg-brand-coral/70 sm:h-3.5 sm:w-3.5"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-[18%] left-[4%] h-2 w-2 rounded-full bg-brand-orange/70 sm:h-3 sm:w-3"
            aria-hidden="true"
          />

          <CutoutPet
            image={data.image}
            alt={data.imageAlt}
            className="relative z-10 h-[290px] w-full sm:h-[440px] lg:h-[550px]"
          />

          <DoodleSpark className="absolute -right-1 top-9 z-20 hidden h-10 w-10 text-brand-teal-ink sm:block" />
          <DoodleHeart className="absolute bottom-10 left-5 z-20 hidden h-8 w-8 -rotate-12 text-brand-coral-ink sm:block" />

          {data.badgeText ? (
            <div className="absolute bottom-3 left-2 z-30 inline-flex max-w-[92%] rotate-[-4deg] items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.06em] text-brand-orange-ink shadow-soft sm:bottom-6 sm:left-8 sm:gap-2 sm:px-4 sm:py-2 sm:text-[10px] sm:tracking-[0.08em]">
              <PawIcon className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
              <span className="line-clamp-1">{data.badgeText}</span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function AnimalEscenarioTemplate({ data }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-lilac via-white to-brand-mint">
      <div
        className="pointer-events-none absolute -left-24 top-6 h-72 w-72 rounded-full bg-brand-sun/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-brand-teal/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative grid grid-cols-1 items-end gap-6 pb-0 pt-8 sm:gap-8 sm:pt-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 lg:pt-10">
        <div className="relative order-2 min-h-[370px] self-end sm:min-h-[450px] lg:order-1 lg:min-h-[550px]">
          <div className="absolute inset-x-3 bottom-0 top-0 overflow-hidden rounded-t-[12rem] rounded-b-none bg-gradient-to-b from-brand-teal/25 via-brand-mint to-brand-sun/60">
            <div className="absolute -right-10 top-16 h-32 w-32 rounded-full bg-white/55" aria-hidden="true" />
            <div className="absolute left-6 top-10 h-16 w-16 rounded-full bg-brand-sun/80" aria-hidden="true" />
            <PawIcon className="absolute bottom-16 left-7 h-20 w-20 rotate-[-18deg] text-brand-teal-ink/20" />
            <PawIcon className="absolute right-8 top-32 h-12 w-12 rotate-[16deg] text-white/60" />
            <span className="absolute left-[24%] top-[22%] h-2.5 w-2.5 rounded-full bg-brand-coral/70" aria-hidden="true" />
            <span className="absolute right-[26%] top-[18%] h-2 w-2 rounded-full bg-brand-purple/50" aria-hidden="true" />
            <span className="absolute right-[18%] top-[52%] h-2.5 w-2.5 rounded-full bg-brand-orange/60" aria-hidden="true" />
          </div>
          <div
            className="absolute bottom-0 left-1/2 z-20 h-10 w-[78%] -translate-x-1/2 rounded-[100%] bg-brand-teal/20"
            aria-hidden="true"
          />

          <CutoutPet
            image={data.image}
            alt={data.imageAlt}
            className="absolute inset-x-5 bottom-0 top-4 z-10"
          />

          <DoodleSpark className="absolute -left-1 top-8 z-30 hidden h-9 w-9 text-brand-orange-ink sm:block" />
          <DoodleHeart className="absolute -right-1 bottom-16 z-30 hidden h-8 w-8 rotate-12 text-brand-coral-ink sm:block" />

          {data.badgeText ? (
            <div className="absolute left-4 top-5 z-30 inline-flex max-w-[82%] rotate-[-3deg] items-center gap-2 rounded-full bg-white px-4 py-2 text-[10px] font-black uppercase tracking-[0.08em] text-brand-orange-ink shadow-soft sm:left-7 sm:top-7">
              <PawIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{data.badgeText}</span>
            </div>
          ) : null}
        </div>

        <div className="order-1 min-w-0 self-center pb-8 lg:order-2 lg:pb-10">
          {data.subtitle ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-white/80 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-ink shadow-sm backdrop-blur sm:text-[11px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal" aria-hidden="true" />
              {data.subtitle}
            </p>
          ) : null}

          <h1 className="mt-4 text-4xl font-black leading-[0.96] tracking-[-0.04em] text-brand-ink sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]">
            {data.title ? <span className="block">{data.title}</span> : null}{' '}
            {data.titleHighlight ? (
              <span className="mt-1 block text-brand-teal-ink">{data.titleHighlight}</span>
            ) : null}
          </h1>

          {data.text ? (
            <p className="mt-5 max-w-xl text-base leading-7 text-brand-ink/65 sm:text-lg sm:leading-8">
              {data.text}
            </p>
          ) : null}

          <div className="mt-7">
            <Link
              href={data.link}
              className="group inline-flex items-center gap-3 rounded-full bg-brand-orange py-2 pl-7 pr-2.5 text-base font-black uppercase tracking-[0.04em] text-brand-ink shadow-[0_20px_45px_-16px_rgba(252,139,44,0.95)] transition duration-300 hover:-translate-y-0.5 hover:bg-brand-coral"
            >
              {data.buttonText || 'Ver productos'}
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-orange-ink shadow-sm transition group-hover:scale-105">
                <ArrowUpRightIcon className="h-5 w-5" />
              </span>
            </Link>
          </div>

          {data.highlights.length ? (
            <div className="mt-8 grid max-w-2xl gap-2.5 sm:grid-cols-3">
              {data.highlights.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="rounded-2xl border border-white bg-white/80 p-3 shadow-sm backdrop-blur"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-cream text-brand-orange-ink">
                    <HighlightIcon name={HIGHLIGHT_ICONS[index] || 'shield'} className="h-4 w-4" />
                  </span>
                  <p className="mt-2 text-[11px] font-black uppercase leading-tight tracking-[0.04em] text-brand-ink">
                    {item.title}
                  </p>
                  {item.text ? (
                    <p className="mt-1 text-[10px] leading-snug text-brand-ink/70">{item.text}</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default function HeroCarousel({ section }) {
  const rawBanner = section?.data?.banners?.[0] || null;
  const data = normalizeBanner(rawBanner);

  switch (data.template) {
    case 'bloques':
      return <BloquesTemplate data={data} />;
    case 'editorial':
      return <EditorialTemplate data={data} />;
    case 'impacto':
      return <ImpactoTemplate data={data} />;
    case 'animal-onda':
      return <AnimalOndaTemplate data={data} />;
    case 'animal-circulo':
      return <AnimalCirculoTemplate data={data} />;
    case 'animal-escenario':
      return <AnimalEscenarioTemplate data={data} />;
    case 'onda':
    default:
      return <OndaTemplate data={data} />;
  }
}
