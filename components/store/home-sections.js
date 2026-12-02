import Link from 'next/link';
import ProductCard from './product-card';
import NewsletterForm from './newsletter-form';
import BrandsSection from './brands-section';
import CategoriesSection from './categories-section';
import HeroCarousel from './hero-carousel';
import SubscriptionPlansSection from './subscription-plans-section';
import ScrambleText from './scramble-text';
import Marquee from './marquee';

const ICONS = {
  truck: '🚚',
  store: '🏪',
  shield: '🛡️',
  leaf: '🌿',
  heart: '❤️',
  paw: '🐾',
  clock: '🕘',
  star: '⭐',
};

function Benefits({ section }) {
  const items = section.content?.items || [];
  if (!items.length) return null;

  return (
    <section className="container-page py-10">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <article key={item.title} className="surface-card p-5">
            <span className="text-2xl" aria-hidden="true">{ICONS[item.icon] || '🐾'}</span>
            <h2 className="mt-3 font-bold">{item.title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted">{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Products({ section, title, subtitle }) {
  const products = section.data?.products || [];
  if (!products.length) return null;

  return (
    <section className="container-page py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">{subtitle || 'Selección'}</p>
          <h2 className="mt-1 text-2xl font-extrabold">{section.content?.title || title}</h2>
        </div>
        <Link href="/productos" className="text-sm font-semibold text-primary hover:underline">Ver más</Link>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}

function MidBanner({ section }) {
  const banner = section.data?.banners?.[0];
  if (!banner) return null;

  return (
    <section className="container-page py-8">
      <div className="relative overflow-hidden rounded-card bg-primary px-6 py-10 text-primary-contrast md:px-10">
        {banner.imageDesktop?.url ? (
          <img src={banner.imageDesktop.url} alt={banner.imageDesktop.alt || banner.title} className="absolute inset-0 h-full w-full object-cover opacity-25" />
        ) : null}
        <div className="relative max-w-2xl">
          <h2 className="text-2xl font-extrabold md:text-3xl">{banner.title}</h2>
          {banner.text ? <p className="mt-2 text-white/85">{banner.text}</p> : null}
          {banner.buttonText && banner.link ? (
            <Link href={banner.link} className="btn mt-5 bg-white text-primary">{banner.buttonText}</Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function TextImage({ section }) {
  const content = section.content || {};
  const image = content.image;
  return (
    <section className="container-page py-10">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-extrabold">{content.title || section.name}</h2>
          <div className="mt-3 space-y-3 text-sm leading-7 text-muted" dangerouslySetInnerHTML={{ __html: content.text || '' }} />
          {content.buttonText && content.link ? <Link href={content.link} className="btn-primary mt-5">{content.buttonText}</Link> : null}
        </div>
        {image?.url ? <img src={image.url} alt={image.alt || content.title || section.name} className="w-full rounded-card border border-border object-cover" /> : null}
      </div>
    </section>
  );
}

function Testimonials({ section }) {
  const items = section.content?.items || [];
  if (!items.length) return null;
  return (
    <section className="container-page py-10">
      <h2 className="text-2xl font-extrabold">{section.content?.title || 'Lo que dicen nuestros clientes'}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {items.map((item, index) => (
          <blockquote key={`${item.name}-${index}`} className="surface-card p-5 text-sm leading-6 text-muted">
            <p>“{item.text}”</p>
            <footer className="mt-3 font-bold text-text">{item.name}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function ContactRow({ label, children }) {
  return (
    <div className="flex gap-3">
      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</p>
        <div className="mt-1 text-sm leading-6 text-text">{children}</div>
      </div>
    </div>
  );
}

function Faqs({ section }) {
  const faqs = section.data?.faqs || [];
  if (!faqs.length) return null;

  return (
    <section className="container-page py-14">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
        <div className="self-start lg:sticky lg:top-28">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Ayuda</p>
          <h2 className="mt-2 text-3xl font-extrabold">
            {section.content?.title || 'Preguntas frecuentes'}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-7 text-muted">
            {section.content?.text ||
              'Reunimos las dudas más comunes para que puedas comprar con seguridad y resolver todo en minutos.'}
          </p>

          <div className="mt-6 rounded-card border border-border bg-surface p-5">
            <p className="font-bold text-text">¿No encontrás tu respuesta?</p>
            <p className="mt-1 text-sm leading-6 text-muted">
              Escribinos y te respondemos a la brevedad.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/contacto" className="btn-primary px-4 py-2 text-xs">
                Contactanos
              </Link>
              <Link href="/preguntas-frecuentes" className="btn-outline px-4 py-2 text-xs">
                Ver todas
              </Link>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={faq._id || faq.id}
              className="group overflow-hidden rounded-card border border-border bg-background shadow-card"
            >
              <summary className="flex cursor-pointer list-none items-center gap-4 p-5 [&::-webkit-details-marker]:hidden">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-extrabold text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 font-bold leading-6">{faq.question}</span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-lg font-light text-muted transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="border-t border-border px-5 pb-5 pt-4 pl-[4.5rem]">
                {faq.category ? (
                  <span className="inline-flex rounded-full bg-surface px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted">
                    {faq.category}
                  </span>
                ) : null}
                <p className="mt-2 text-sm leading-7 text-muted">{faq.answer}</p>
              </div>
            </details>
          ))}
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
    <section className="container-page py-14">
      <div className="overflow-hidden rounded-card border border-border bg-background shadow-card lg:grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="p-6 md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Nuestro local</p>
          <h2 className="mt-2 text-3xl font-extrabold">{content.title || 'Te esperamos en el local'}</h2>
          <p className="mt-3 max-w-lg text-sm leading-7 text-muted">
            {content.text ||
              'Podés retirar tu pedido sin costo o pasar a conocer nuestros productos y recibir asesoramiento.'}
          </p>

          <div className="mt-7 space-y-5">
            {business.address ? (
              <ContactRow label="Dirección">
                {business.address}
                {business.city ? `, ${business.city}` : ''}
                {business.province ? `, ${business.province}` : ''}
              </ContactRow>
            ) : null}

            {hours.length ? (
              <ContactRow label="Horarios">
                <div className="space-y-1">
                  {hours.map((entry) => (
                    <p key={entry.day}>
                      <span className="font-semibold text-text">{entry.day}:</span>{' '}
                      {entry.closed ? 'Cerrado' : `${entry.open} a ${entry.close}`}
                    </p>
                  ))}
                </div>
              </ContactRow>
            ) : null}

            {business.phone || business.email ? (
              <ContactRow label="Contacto">
                {business.phone ? <p>{business.phone}</p> : null}
                {business.email ? <p>{business.email}</p> : null}
              </ContactRow>
            ) : null}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary px-4 py-2 text-xs">
              Cómo llegar
            </a>
            {whatsappNumber ? (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline px-4 py-2 text-xs"
              >
                Consultar por WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative min-h-80 bg-surface lg:min-h-full">
          {mapQuery ? (
            <iframe
              title="Mapa del local"
              src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`}
              className="absolute inset-0 h-full w-full"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full min-h-80 items-center justify-center p-8 text-center text-sm text-muted">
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
    <section className="container-page py-14">
      <div className="relative overflow-hidden rounded-card bg-primary px-6 py-10 text-primary-contrast md:px-10 md:py-12">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" aria-hidden="true" />
        <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-white/5" aria-hidden="true" />

        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Newsletter</p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              {content.title || 'Ofertas y consejos, directo a tu correo'}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/80">
              {content.text ||
                'Sumate gratis para recibir beneficios exclusivos y ayudas para elegir lo mejor para tu mascota.'}
            </p>

            <ul className="mt-6 grid gap-3 text-sm text-white/90 sm:grid-cols-2 lg:grid-cols-1">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/80" aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-card border border-white/20 bg-white/10 p-5 backdrop-blur md:p-6">
            <p className="font-bold">Sumate en segundos</p>
            <p className="mt-1 text-sm leading-6 text-white/75">
              Ingresá tu email y empezá a recibir novedades.
            </p>
            <NewsletterForm buttonText={content.buttonText || 'Quiero recibir ofertas'} />
            <p className="mt-3 text-[11px] leading-5 text-white/60">
              Sin spam. Podés darte de baja cuando quieras.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function KineticText({ section }) {
  const content = section.content || {};
  return (
    <section className="container-page py-14 md:py-20">
      <div className="relative grid gap-8 overflow-hidden rounded-card border border-border bg-text p-7 text-white shadow-card md:grid-cols-[1.15fr_0.85fr] md:items-center md:p-12">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            {content.eyebrow || 'Poroto Petshop'}
          </p>
          <ScrambleText
            as="h2"
            text={content.title || section.name}
            className="kinetic-glow mt-3 text-3xl font-extrabold leading-tight md:text-5xl"
          />
          {content.text ? (
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
              {content.text}
            </p>
          ) : null}
        </div>
        <div className="relative grid grid-cols-2 gap-2 text-center text-xs font-bold uppercase tracking-wide text-white/70">
          {['Alimento', 'Arena', 'Snacks', 'Accesorios'].map((item) => (
            <span
              key={item}
              className="rounded-base border border-white/10 bg-white/5 px-3 py-5 backdrop-blur"
            >
              {item}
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
  return sections.map((section) => {
    switch (section.type) {
      case 'hero':
        return <HeroCarousel key={section.id} section={section} settings={settings} />;
      case 'benefits':
        return <Benefits key={section.id} section={section} />;
      case 'featuredCategories':
        return <CategoriesSection key={section.id} section={section} />;
      case 'featuredProducts':
        return <Products key={section.id} section={section} title="Destacados" subtitle="Destacados" />;
      case 'offers':
        return <Products key={section.id} section={section} title="Ofertas de la semana" subtitle="Ofertas" />;
      case 'newProducts':
        return <Products key={section.id} section={section} title="Novedades" subtitle="Recién llegados" />;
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
        return <MidBanner key={section.id} section={section} />;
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
  });
}
