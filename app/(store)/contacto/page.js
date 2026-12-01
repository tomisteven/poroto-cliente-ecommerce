import ContactForm from '@/components/store/contact-form';
import { getPublicSettings } from '@/lib/settings';

export const metadata = {
  title: 'Contacto',
  description: 'Escribinos o visitanos en el local.',
};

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

  return (
    <div className="container-page py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Contacto</p>
          <h1 className="mt-1 text-3xl font-extrabold">¿En qué podemos ayudarte?</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Completá el formulario y te respondemos a la brevedad.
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
