import Link from 'next/link';
import { getPublicSettings } from '@/lib/settings';
import { formatCurrency } from '@/lib/format';

export const metadata = {
  title: 'Envíos y retiro',
  description: 'Información sobre envíos a domicilio y retiro en el local.',
};

export default async function ShippingPage() {
  const settings = await getPublicSettings();
  const site = settings?.site;
  const shipping = site?.shipping || {};
  const business = site?.business || {};

  return (
    <div className="container-page py-10">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Envíos</p>
        <h1 className="mt-1 text-3xl font-extrabold">Envíos y retiro</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Calculamos el costo de envío según la distancia desde nuestro local. También podés retirar sin costo.
        </p>
      </header>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="surface-card p-6">
          <h2 className="text-xl font-extrabold">Envío a domicilio</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
            <li>
              Zona de cobertura:{' '}
              {shipping.maxDistanceKm ? `hasta ${shipping.maxDistanceKm} km a la redonda` : 'consultar'}
            </li>
            {Number(shipping.freeRadiusKm) > 0 ? (
              <li>Envío sin costo dentro de los {shipping.freeRadiusKm} km.</li>
            ) : null}
            {Number(shipping.freeShippingMin) > 0 ? (
              <li>Envío gratis desde {formatCurrency(shipping.freeShippingMin)} de compra.</li>
            ) : null}
            <li>{shipping.estimatedDeliveryText || 'Coordinamos la entrega al confirmar el pedido.'}</li>
          </ul>
        </section>
        <section className="surface-card p-6">
          <h2 className="text-xl font-extrabold">Retiro en el local</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Sin costo. Te avisamos cuando tu pedido esté listo.
          </p>
          {business.address ? <p className="mt-2 text-sm font-semibold">{business.address}, {business.city}</p> : null}
          {(business.hours || []).length ? (
            <div className="mt-3 text-sm text-muted">
              {business.hours.map((entry) => (
                <p key={entry.day}>{entry.day}: {entry.closed ? 'Cerrado' : `${entry.open} a ${entry.close}`}</p>
              ))}
            </div>
          ) : null}
        </section>
      </div>

      <Link href="/productos" className="btn-primary mt-8">Ver productos</Link>
    </div>
  );
}
