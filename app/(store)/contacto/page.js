import ContactForm from '@/components/store/contact-form';
import JsonLd from '@/components/seo/json-ld';
import { getPublicSettings } from '@/lib/settings';
import {
  buildBreadcrumbJsonLd,
  buildMetadata,
  buildWebPageJsonLd,
  uniqueKeywords,
} from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Contacto y ubicación del petshop en Caballito',
  description:
    'Contactate con Poroto Petshop en Caballito, CABA. Escribinos por WhatsApp o formulario para consultas sobre alimento, accesorios, envíos y suscripciones.',
  path: '/contacto',
  keywords: uniqueKeywords(
    'contacto petshop Caballito',
    'petshop en Caballito',
    'tienda de mascotas CABA',
    'Poroto Petshop contacto',
    'petshop con envío a domicilio CABA',
    'Poroto Petshop'
  ),
});

function whatsappLink(whatsapp) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  const message = encodeURIComponent(whatsapp.message || 'Hola, quiero hacer una consulta.');
  return `https://wa.me/${number}?text=${message}`;
}

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const business = settings?.site?.business || {};
  const waLink = whatsappLink(settings?.site?.whatsapp);

  const companyName = business.name || 'Poroto Petshop';
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Contacto', url: '/contacto' },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    name: 'Contacto y ubicación',
    description: `Contacto y ubicación de ${companyName} en Caballito, CABA.`,
    url: '/contacto',
    type: 'ContactPage',
  });

  return (
    <div className="container-page py-10">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={pageJsonLd} />
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Contacto</p>
          <h1 className="mt-1 text-3xl font-extrabold">Contacto y ubicación en Caballito</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Completá el formulario y te respondemos a la brevedad. También podés escribirnos por
            WhatsApp o visitarnos en nuestro petshop de Caballito, CABA.
          </p>
          <div className="surface-card mt-6 p-6">
            <ContactForm />
          </div>
        </div>

        <aside className="surface-card h-fit p-6 text-sm leading-6 text-muted">
          <h2 className="text-lg font-extrabold text-text">{business.name || 'Nuestro local'}</h2>
          {business.address ? <p className="mt-3">{business.address}, {business.city} {business.province}</p> : null}
          {business.phone ? <p>Tel: {business.phone}</p> : null}
          {business.email ? <p>Email: {business.email}</p> : null}
          {(business.hours || []).length ? (
            <div className="mt-3 border-t border-border pt-3">
              <p className="font-semibold text-text">Horarios</p>
              {business.hours.map((entry) => (
                <p key={entry.day}>{entry.day}: {entry.closed ? 'Cerrado' : `${entry.open} a ${entry.close}`}</p>
              ))}
            </div>
          ) : null}
          {waLink ? <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 w-full">Escribinos por WhatsApp</a> : null}
        </aside>
      </div>
    </div>
  );
}
