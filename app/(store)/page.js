import Link from 'next/link';
import HomeSections from '@/components/store/home-sections';
import OrderTrackingCta from '@/components/store/order-tracking-cta';
import { getPublicSettings } from '@/lib/settings';
import { getStoreHome } from '@/lib/storefront';
import { SITE_KEYWORDS, buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const settings = await getPublicSettings();
  const seo = settings?.site?.seo || {};
  return buildMetadata({
    title:
      seo.defaultTitle ||
      'Poroto Petshop | Alimento y accesorios en Caballito, CABA',
    description:
      seo.defaultDescription ||
      'Petshop en Caballito, CABA. Alimento para perros y gatos por kilo o en bolsa cerrada, piedras sanitarias, accesorios y suscripciones con envío a domicilio.',
    path: '/',
    keywords: SITE_KEYWORDS,
    absoluteTitle: true,
  });
}

function whatsappLink(whatsapp) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  const message = encodeURIComponent(whatsapp.message || 'Hola, quiero hacer una consulta.');
  return `https://wa.me/${number}?text=${message}`;
}

export default async function HomePage() {
  const [settings, home] = await Promise.all([getPublicSettings(), getStoreHome()]);
  const themeColors = settings?.theme?.colors || {};
  const site = settings?.site ? { ...settings.site, themeColors } : { themeColors };
  const business = site?.business || {};
  const maintenance = site?.maintenance;
  const waLink = whatsappLink(site?.whatsapp);

  if (maintenance?.enabled) {
    return (
      <section className="container-page flex min-h-[60vh] items-center justify-center py-20">
        <div className="surface-card max-w-xl p-8 text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-primary-ink">
            {business.name || 'Petshop'}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold">Estamos en mantenimiento</h1>
          <p className="mt-3 text-muted">{maintenance.message}</p>
          {waLink ? (
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6">
              Consultanos por WhatsApp
            </a>
          ) : null}
        </div>
      </section>
    );
  }

  if (home?.sections?.length) {
    return (
      <HomeSections
        sections={home.sections}
        settings={site}
        productDisplay={settings?.theme?.productDisplay}
      />
    );
  }

  return (
    <>
      <section className="relative overflow-hidden bg-primary text-primary-contrast">
        <div className="container-page py-20 md:py-28">
          <p className="inline-flex rounded-button bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wide">
            {site?.globalTexts?.transferDiscount || 'Compra online y retirá en el local'}
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
            {business.name || 'Tu petshop de confianza'}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-primary-contrast/80 md:text-lg">
            {site?.seo?.defaultDescription ||
              'Alimento balanceado por kilo o en bolsa cerrada, accesorios y asesoramiento para perros y gatos.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/productos" className="btn bg-white text-primary-ink hover:brightness-95">
              Ver productos
            </Link>
            {waLink ? (
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn border border-primary-contrast/40 text-primary-contrast hover:bg-primary-contrast/10">
                Consultanos por WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <OrderTrackingCta />

      <section className="container-page py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: 'Retiro en local', text: 'Coordinamos el horario para que retires tu pedido sin costo.' },
            { title: 'Envío a domicilio', text: 'Calculamos el costo según la distancia desde el local.' },
            { title: 'Asesoramiento', text: 'Te ayudamos a elegir el alimento según edad, raza y necesidades.' },
          ].map((item) => (
            <article key={item.title} className="surface-card p-6">
              <h2 className="text-lg font-bold">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
