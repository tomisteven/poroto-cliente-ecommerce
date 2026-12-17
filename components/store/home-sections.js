import Link from 'next/link';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';
import ProductCarousel from './product-carousel';
import NewsletterForm from './newsletter-form';
import BrandsSection from './brands-section';
import CategoriesSection from './categories-section';
import HeroCarousel from './hero-carousel';
import SubscriptionPlansSection from './subscription-plans-section';
import SubscriptionSpotlight from './subscription-spotlight';
import PromoGrid from './promo-grid';
import Marquee from './marquee';

const BENEFIT_LINKS = {
  truck: '/envios',
  store: '/contacto',
  shield: '/preguntas-frecuentes',
  leaf: '/contacto',
  heart: '/suscripcion',
  paw: '/productos',
  clock: '/contacto',
  star: '/productos',
};

const BENEFIT_PALETTES = [
  {
    card: 'bg-brand-sun text-brand-ink',
    icon: 'bg-white/45 text-brand-ink',
    number: 'text-brand-ink/15',
    link: 'text-brand-ink/70 hover:text-brand-ink',
  },
  {
    card: 'bg-brand-mint text-brand-ink',
    icon: 'bg-white text-brand-teal-ink',
    number: 'text-brand-teal-ink/15',
    link: 'text-brand-teal-ink hover:text-brand-teal-ink/80',
  },
  {
    card: 'bg-brand-lilac text-brand-ink',
    icon: 'bg-white text-brand-purple-ink',
    number: 'text-brand-purple-ink/15',
    link: 'text-brand-purple-ink hover:text-brand-purple-ink/80',
  },
  {
    card: 'bg-brand-rose text-brand-ink',
    icon: 'bg-white text-brand-coral-ink',
    number: 'text-brand-coral-ink/15',
    link: 'text-brand-coral-ink hover:text-brand-coral-ink/80',
  },
];

function BenefitIcon({ name, className = 'h-6 w-6' }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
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
          <path d="M4 9.5V19h16V9.5" />
          <path d="M3 9.5 5 4h14l2 5.5" />
          <path d="M3 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
          <path d="M10 19v-4h4v4" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 3 5 6v5c0 4.4 3 8 7 10 4-2 7-5.6 7-10V6z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...common}>
          <path d="M5 19c8 1 14-4 14-14-8 0-14 4-14 11 0 1 .3 2 .3 2" />
          <path d="M5 19c2-4 5-7 9-9" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7a4.1 4.1 0 0 1 7 3.6C19 15.6 12 20 12 20Z" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
    case 'star':
      return (
        <svg {...common}>
          <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z" />
        </svg>
      );
    case 'paw':
    default:
      return (
        <svg {...common}>
          <circle cx="7" cy="8" r="1.7" />
          <circle cx="12" cy="6.5" r="1.7" />
          <circle cx="17" cy="8" r="1.7" />
          <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
        </svg>
      );
  }
}

function BenefitArrow({ className = 'h-4 w-4' }) {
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

function SectionHeader({ eyebrow, title, text, href, linkLabel = 'Ver todo', tone = 'orange' }) {
  const eyebrowTone = {
    orange: 'text-brand-orange-ink',
    teal: 'text-brand-teal-ink',
    purple: 'text-brand-purple-ink',
    coral: 'text-brand-coral-ink',
  }[tone];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className={`text-xs font-bold uppercase tracking-[0.18em] ${eyebrowTone}`}>{eyebrow}</p>
        <h2 className="mt-2 max-w-2xl text-2xl font-black text-balance text-brand-ink md:text-3xl">
          {title}
        </h2>
        {text ? <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{text}</p> : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink shadow-sm transition hover:border-brand-orange hover:text-brand-orange-ink"
        >
          {linkLabel}
          <BenefitArrow className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

function Benefits({ section }) {
  const items = section.content?.items || [];
  if (!items.length) return null;

  const content = section.content || {};

  return (
    <section className="container-page py-10 md:py-12">
      <SectionHeader
        eyebrow={content.eyebrow || 'Comprá con confianza'}
        title={content.title || 'Comprá simple, recibí como quieras'}
        text={
          content.text ||
          'Envíos a domicilio, retiro sin costo y asesoramiento real para elegir mejor.'
        }
        href="/envios"
        linkLabel="Ver envíos"
      />

      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {items.slice(0, 4).map((item, index) => {
          const palette = BENEFIT_PALETTES[index % BENEFIT_PALETTES.length];
          const href = BENEFIT_LINKS[item.icon] || '/productos';
          return (
            <Link
              key={item.title || index}
              href={href}
              className={`group relative flex min-h-[172px] flex-col overflow-hidden rounded-[1.5rem] p-4 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:min-h-[190px] sm:p-5 ${palette.card}`}
            >
              <span
                className={`pointer-events-none absolute -right-2 -top-2 select-none text-4xl font-black leading-none sm:text-6xl ${palette.number}`}
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, '0')}
              </span>

              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm sm:h-12 sm:w-12 sm:rounded-2xl ${palette.icon}`}
              >
                <BenefitIcon name={item.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>

              <h3 className="mt-3 text-sm font-black leading-tight sm:mt-4 sm:text-lg">{item.title}</h3>
              <p className="mt-1 line-clamp-3 text-xs leading-5 opacity-75 sm:mt-1.5 sm:text-sm sm:leading-6">
                {item.text}
              </p>

              <span
                className={`mt-auto inline-flex items-center gap-1.5 pt-3 text-[11px] font-extrabold transition group-hover:gap-2.5 sm:pt-4 sm:text-xs ${palette.link}`}
              >
                Conocer más
                <BenefitArrow className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const STEP_ICONS = ['cart', 'store', 'chat'];

function StepIcon({ name, className = 'h-5 w-5' }) {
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
  if (name === 'store') {
    return (
      <svg {...common}>
        <path d="M4 10v9h16v-9" />
        <path d="M3 10 5 4.5h14L21 10" />
        <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
        <path d="M10 19v-4h4v4" />
      </svg>
    );
  }
  if (name === 'chat') {
    return (
      <svg {...common}>
        <path d="M21 11.5a8.2 8.2 0 0 1-8.2 8.2H7l-4 1.8 1.3-4A8.2 8.2 0 1 1 21 11.5Z" />
        <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h8a2 2 0 0 0 2-1.6L20.5 8H6" />
      <circle cx="9.5" cy="19" r="1.4" />
      <circle cx="17" cy="19" r="1.4" />
    </svg>
  );
}

function HowToBuy({ section }) {
  const content = section.content || {};
  const items = (content.items || [])
    .filter((item) => item && (item.title || item.text))
    .slice(0, 3);
  if (!items.length) return null;

  return (
    <section className="container-page py-10 md:py-12">
      <SectionHeader
        eyebrow={content.eyebrow || 'Comprar es muy fácil'}
        title={content.title || 'Hacé tu pedido en 3 pasos'}
        text={content.text || 'Elegí lo que necesitás y coordinamos el pago y la entrega.'}
        href="/como-comprar"
        linkLabel="Ver cómo comprar"
      />

      <div className="relative mt-6">
        {items.length > 1 ? (
          <span
            className="pointer-events-none absolute left-[16%] right-[16%] top-[3.15rem] hidden border-t-2 border-dashed border-brand-orange/25 md:block"
            aria-hidden="true"
          />
        ) : null}
        <div className="relative grid gap-3 md:grid-cols-3">
          {items.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-brand-ink/5 bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift md:p-6"
            >
              <span
                data-step={String(index + 1).padStart(2, '0')}
                className="step-watermark pointer-events-none absolute -right-3 -top-5 select-none text-6xl font-black leading-none text-brand-orange-ink/10"
                aria-hidden="true"
              />
              <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-orange/10 text-brand-orange-ink">
                <StepIcon name={item.icon || STEP_ICONS[index]} className="h-5 w-5" />
              </span>
              <p className="relative mt-4 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                Paso {index + 1}
              </p>
              <h3 className="relative mt-1 text-lg font-black leading-tight text-brand-ink md:text-xl">
                {item.title}
              </h3>
              {item.text ? (
                <p className="relative mt-2 text-sm leading-6 text-brand-ink/70">{item.text}</p>
              ) : null}
            </article>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/productos"
          className="group inline-flex items-center gap-2.5 rounded-full bg-brand-orange px-5 py-3 text-sm font-black text-brand-ink shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral"
        >
          Empezar mi pedido
          <BenefitArrow className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
        <Link
          href="/preguntas-frecuentes"
          className="inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-white px-5 py-3 text-sm font-extrabold text-brand-ink shadow-sm transition hover:border-brand-orange hover:text-brand-orange-ink"
        >
          Tengo una duda
        </Link>
      </div>
    </section>
  );
}

function TextImage({ section }) {
  const content = section.content || {};
  const image = content.image;
  const reversed = content.imagePosition === 'left';

  return (
    <section className="container-page py-10 md:py-14">
      <div
        className={`grid items-center gap-6 overflow-hidden rounded-[2rem] border border-white/80 bg-white/55 p-4 shadow-soft backdrop-blur-sm md:grid-cols-2 md:gap-10 md:p-8 ${
          reversed ? 'md:[&>*:first-child]:order-2' : ''
        }`}
      >
        <div className="px-2 py-2 md:px-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange-ink">
            {content.eyebrow || 'Poroto Petshop'}
          </p>
          <h2 className="mt-2 text-2xl font-black text-balance text-brand-ink md:text-4xl">
            {content.title || section.name}
          </h2>
          <div
            className="mt-3 space-y-3 text-sm leading-7 text-muted md:text-base"
            dangerouslySetInnerHTML={{ __html: content.text || '' }}
          />
          {content.buttonText && content.link ? (
            <Link
              href={content.link}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-3 text-sm font-extrabold text-brand-ink shadow-glow transition hover:-translate-y-0.5"
            >
              {content.buttonText}
              <BenefitArrow className="h-4 w-4" />
            </Link>
          ) : null}
        </div>

        <div className="relative">
          <span
            className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-brand-sun/60 blur-2xl"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -bottom-6 -left-4 h-28 w-28 rounded-full bg-brand-teal/25 blur-2xl"
            aria-hidden="true"
          />
          {image?.url ? (
            <img
              src={optimizedImageUrl(image.url, 900)}
              srcSet={optimizedImageSrcSet(image.url, [450, 900])}
              sizes="(max-width: 1024px) 100vw, 50vw"
              alt={image.alt || content.title || section.name}
              className="relative w-full rounded-[1.5rem] border border-white object-cover shadow-lift"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="relative flex aspect-[4/3] items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-brand-sun via-brand-orange to-brand-coral text-6xl">
              🐾
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Testimonials({ section }) {
  const items = section.content?.items || [];
  if (!items.length) return null;

  return (
    <section className="container-page py-10 md:py-14">
      <SectionHeader
        eyebrow="Historias reales"
        title={section.content?.title || 'Lo que dicen nuestros clientes'}
        text="Familias que ya compran distinto, más simple y más cerca."
        tone="purple"
      />
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {items.map((item, index) => (
          <blockquote
            key={`${item.name}-${index}`}
            className={`relative overflow-hidden rounded-[1.75rem] p-5 shadow-soft ${
              index % 3 === 0
                ? 'bg-brand-lilac text-brand-ink'
                : index % 3 === 1
                  ? 'bg-brand-mint text-brand-ink'
                  : 'bg-brand-rose text-brand-ink'
            }`}
          >
            <span className="select-none text-4xl font-black opacity-20" aria-hidden="true">
              “
            </span>
            <p className="mt-1 text-sm leading-6 opacity-80">{item.text}</p>
            <footer className="mt-4 text-sm font-black">{item.name}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function ContactRow({ label, children, tone = 'orange' }) {
  const tones = {
    orange: 'bg-brand-orange/15 text-brand-orange-ink',
    teal: 'bg-brand-teal/15 text-brand-teal-ink',
    purple: 'bg-brand-purple/15 text-brand-purple-ink',
    coral: 'bg-brand-coral/15 text-brand-coral-ink',
  };

  return (
    <div className="flex gap-3">
      <span
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}
        aria-hidden="true"
      >
        <BenefitIcon name="paw" className="h-4 w-4" />
      </span>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</p>
        <div className="mt-1 text-sm leading-6 text-brand-ink">{children}</div>
      </div>
    </div>
  );
}

function Faqs({ section }) {
  const faqs = section.data?.faqs || [];
  if (!faqs.length) return null;

  return (
    <section className="container-page py-12 md:py-16">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-10">
        <div className="self-start lg:sticky lg:top-28">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange-ink">Ayuda</p>
          <h2 className="mt-2 text-3xl font-black text-balance text-brand-ink md:text-4xl">
            {section.content?.title || 'Preguntas frecuentes'}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-7 text-muted">
            {section.content?.text ||
              'Reunimos las dudas más comunes para que puedas comprar con seguridad y resolver todo en minutos.'}
          </p>

          <div className="mt-6 overflow-hidden rounded-[1.75rem] bg-brand-ink p-5 text-white shadow-soft">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-sun text-brand-ink">
              <BenefitIcon name="heart" className="h-5 w-5" />
            </span>
            <p className="mt-3 font-black">¿No encontrás tu respuesta?</p>
            <p className="mt-1 text-sm leading-6 text-white/65">
              Escribinos y te respondemos a la brevedad.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/contacto"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-4 py-2 text-xs font-extrabold text-brand-ink transition hover:bg-brand-orange/90"
              >
                Contactanos
                <BenefitArrow className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/preguntas-frecuentes"
                className="inline-flex items-center rounded-full border border-white/20 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-white/10"
              >
                Ver todas
              </Link>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, index) => {
            const palette = BENEFIT_PALETTES[index % BENEFIT_PALETTES.length];
            return (
              <details
                key={faq._id || faq.id}
                className="group overflow-hidden rounded-[1.35rem] border border-brand-ink/5 bg-white shadow-soft"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden sm:gap-4 sm:p-5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${palette.card}`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 text-sm font-extrabold leading-6 text-brand-ink sm:text-base">
                    {faq.question}
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-cream text-lg font-light text-brand-ink transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="border-t border-brand-ink/5 px-4 pb-5 pt-4 pl-[3.5rem] sm:px-5 sm:pl-[4.5rem]">
                  {faq.category ? (
                    <span className="inline-flex rounded-full bg-brand-cream px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-ink/70">
                      {faq.category}
                    </span>
                  ) : null}
                  <p className="mt-2 text-sm leading-7 text-muted">{faq.answer}</p>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function MapSection({ section, settings }) {
  const business = section.data?.business || settings?.business || {};
  const content = section.content || {};
  const hasCoords = Number.isFinite(Number(business.lat)) && Number.isFinite(Number(business.lng));
  const mapQuery = hasCoords
    ? `${business.lat},${business.lng}`
    : [business.address, business.city, business.province].filter(Boolean).join(', ');
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery || business.name || '')}`;
  const whatsappNumber = String(business.whatsapp || business.phone || '').replace(/\D/g, '');
  const hours = content.showHours === false ? [] : business.hours || [];

  return (
    <section className="container-page py-12 md:py-16">
      <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-soft lg:grid lg:grid-cols-[0.92fr_1.08fr]">
        <div className="relative p-6 md:p-9">
          <span
            className="pointer-events-none absolute -left-8 bottom-0 h-32 w-32 rounded-full bg-brand-sun/25 blur-2xl"
            aria-hidden="true"
          />
          <p className="relative text-xs font-bold uppercase tracking-[0.18em] text-brand-orange-ink">
            Nuestro local
          </p>
          <h2 className="relative mt-2 text-3xl font-black text-balance text-brand-ink md:text-4xl">
            {content.title || 'Te esperamos en el local'}
          </h2>
          <p className="relative mt-3 max-w-lg text-sm leading-7 text-muted">
            {content.text ||
              'Podés retirar tu pedido sin costo o pasar a conocer nuestros productos y recibir asesoramiento.'}
          </p>

          <div className="relative mt-7 space-y-4">
            {business.address ? (
              <ContactRow label="Dirección" tone="coral">
                {business.address}
                {business.city ? `, ${business.city}` : ''}
                {business.province ? `, ${business.province}` : ''}
              </ContactRow>
            ) : null}

            {hours.length ? (
              <ContactRow label="Horarios" tone="teal">
                <div className="space-y-1">
                  {hours.map((entry) => (
                    <p key={entry.day}>
                      <span className="font-semibold text-brand-ink">{entry.day}:</span>{' '}
                      {entry.closed ? 'Cerrado' : `${entry.open} a ${entry.close}`}
                    </p>
                  ))}
                </div>
              </ContactRow>
            ) : null}

            {business.phone || business.email ? (
              <ContactRow label="Contacto" tone="purple">
                {business.phone ? <p>{business.phone}</p> : null}
                {business.email ? <p>{business.email}</p> : null}
              </ContactRow>
            ) : null}
          </div>

          <div className="relative mt-8 flex flex-wrap gap-2">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-4 py-2.5 text-xs font-extrabold text-brand-ink shadow-glow transition hover:-translate-y-0.5"
            >
              Cómo llegar
              <BenefitArrow className="h-3.5 w-3.5" />
            </a>
            {whatsappNumber ? (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-brand-ink/10 bg-white px-4 py-2.5 text-xs font-extrabold text-brand-ink transition hover:border-brand-teal hover:text-brand-teal-ink"
              >
                Consultar por WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative min-h-80 bg-brand-mint lg:min-h-full">
          {mapQuery ? (
            <iframe
              title="Mapa del local"
              src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`}
              className="absolute inset-0 h-full w-full"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full min-h-80 items-center justify-center p-8 text-center text-sm text-brand-ink/70">
              Configurá la dirección del local para mostrar el mapa.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function NewsletterSection({ section }) {
  const content = section.content || {};
  const benefits = ['Ofertas exclusivas', 'Consejos para tu mascota', 'Novedades antes que nadie'];

  return (
    <section className="container-page py-12 md:py-16">
      <div className="relative overflow-hidden rounded-[2rem] bg-brand-purple-ink px-6 py-9 text-white shadow-lift md:px-10 md:py-12">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-sun/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-brand-teal/30 blur-3xl" aria-hidden="true" />

        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-sun">Newsletter</p>
            <h2 className="mt-3 text-3xl font-black text-balance md:text-4xl">
              {content.title || 'Ofertas y consejos, directo a tu correo'}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/90">
              {content.text ||
                'Sumate gratis para recibir beneficios exclusivos y ayudas para elegir lo mejor para tu mascota.'}
            </p>

            <ul className="mt-6 grid gap-3 text-sm text-white/90 sm:grid-cols-2 lg:grid-cols-1">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-sun text-[10px] font-black text-brand-ink">
                    ✓
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[1.5rem] border border-white/25 bg-white/10 p-5 backdrop-blur md:p-6">
            <p className="font-black">Sumate en segundos</p>
            <p className="mt-1 text-sm leading-6 text-white/85">
              Ingresá tu email y empezá a recibir novedades.
            </p>
            <NewsletterForm buttonText={content.buttonText || 'Quiero recibir ofertas'} />
            <p className="mt-3 text-[11px] leading-5 text-white/80">
              Sin spam. Podés darte de baja cuando quieras.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const KINETIC_ITEMS = [
  { label: 'Alimento', className: 'border border-brand-ink/20 bg-white/25 text-brand-ink' },
  { label: 'Arena', className: 'border border-brand-ink/20 bg-white/25 text-brand-ink' },
  { label: 'Snacks', className: 'border border-brand-ink/20 bg-white/25 text-brand-ink' },
  { label: 'Accesorios', className: 'border border-brand-ink/20 bg-white/25 text-brand-ink' },
];

function KineticText({ section }) {
  const content = section.content || {};
  return (
    <section className="container-page py-12 md:py-16">
      <div className="relative grid gap-8 overflow-hidden rounded-[2rem] bg-brand-orange p-6 text-brand-ink shadow-lift md:grid-cols-[1.15fr_0.85fr] md:items-center md:p-12">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-brand-sun/30 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-orange-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
            {content.eyebrow || 'Poroto Petshop'}
          </p>
          <h2 className="mt-4 text-3xl font-black leading-[1.05] text-balance text-brand-ink md:text-5xl">
            {content.title || section.name}
          </h2>
          {content.text ? (
            <p className="mt-4 max-w-2xl text-sm leading-7 text-brand-ink/80 md:text-base">
              {content.text}
            </p>
          ) : null}
        </div>
        <div className="relative grid grid-cols-2 gap-2.5 text-center text-xs font-black uppercase tracking-wide">
          {KINETIC_ITEMS.map((item) => (
            <span
              key={item.label}
              className={`rounded-2xl px-3 py-5 ${item.className}`}
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function MarqueeSection({ section }) {
  const content = section.content || {};
  return (
    <Marquee
      items={content.items || []}
      speed={content.speed}
      direction={content.direction}
      theme={content.theme}
      className="my-2"
    />
  );
}

export default function HomeSections({ sections = [], settings }) {
  return (
    <div className="home-canvas">
      {sections.map((section) => {
        switch (section.type) {
          case 'hero':
            return <HeroCarousel key={section.id} section={section} settings={settings} />;
          case 'benefits':
            return <Benefits key={section.id} section={section} />;
          case 'howToBuy':
            return <HowToBuy key={section.id} section={section} />;
          case 'subscriptionSpotlight':
            return <SubscriptionSpotlight key={section.id} section={section} />;
          case 'featuredCategories':
            return <CategoriesSection key={section.id} section={section} />;
          case 'featuredProducts':
            return (
              <ProductCarousel
                key={section.id}
                products={section.data?.products || []}
                title={section.content?.title || 'Destacados'}
                subtitle="Más elegidos por el público"
                href="/productos"
                linkLabel="Ver todos"
                tone="orange"
              />
            );
          case 'offers':
            return (
              <ProductCarousel
                key={section.id}
                products={section.data?.products || []}
                title={section.content?.title || 'Ofertas de la semana'}
                subtitle="Ofertas"
                href="/ofertas"
                linkLabel="Ver ofertas"
                tone="coral"
                band
              />
            );
          case 'newProducts':
            return (
              <ProductCarousel
                key={section.id}
                products={section.data?.products || []}
                title={section.content?.title || 'Novedades'}
                subtitle="Recién llegados"
                href="/productos"
                linkLabel="Ver novedades"
                tone="teal"
              />
            );
          case 'subscriptionPlans':
            return (
              <SubscriptionPlansSection
                key={section.id}
                section={section}
                plans={section.data?.plans || []}
                settings={section.data?.settings || {}}
              />
            );
          case 'brands':
            return <BrandsSection key={section.id} section={section} />;
          case 'midBanner':
            return <PromoGrid key={section.id} section={section} />;
          case 'textImage':
            return <TextImage key={section.id} section={section} />;
          case 'kineticText':
            return <KineticText key={section.id} section={section} />;
          case 'marquee':
            return <MarqueeSection key={section.id} section={section} />;
          case 'testimonials':
            return <Testimonials key={section.id} section={section} />;
          case 'faqs':
            return <Faqs key={section.id} section={section} />;
          case 'map':
            return <MapSection key={section.id} section={section} settings={settings} />;
          case 'newsletter':
            return <NewsletterSection key={section.id} section={section} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
