import Link from 'next/link';
import JsonLd from '@/components/seo/json-ld';
import { getPublicSettings } from '@/lib/settings';
import { formatCurrency } from '@/lib/format';
import {
  buildBreadcrumbJsonLd,
  buildMetadata,
  buildWebPageJsonLd,
  uniqueKeywords,
} from '@/lib/seo';

export async function generateMetadata() {
  const settings = await getPublicSettings();
  const business = settings?.site?.business || {};
  return buildMetadata({
    title: 'Envíos a domicilio en CABA y GBA y retiro en Caballito',
    description:
      business.shipping?.estimatedDeliveryText ||
      'Envíos a domicilio en Caballito, CABA y GBA. Retiro sin costo en el local. Conocé zonas, costos y tiempos de entrega de Poroto Petshop.',
    path: '/envios',
    keywords: uniqueKeywords(
      'envíos a domicilio CABA',
      'envío de alimento para mascotas CABA',
      'petshop con envío a domicilio',
      'retiro en local Caballito',
      'petshop en Caballito',
      'tienda de mascotas CABA',
      'Poroto Petshop'
    ),
  });
}

export default async function ShippingPage() {
  const settings = await getPublicSettings();
  const site = settings?.site;
  const shipping = site?.shipping || {};
  const business = site?.business || {};
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Envíos y retiro', url: '/envios' },
  ]);
  const pageJsonLd = buildWebPageJsonLd({
    name: 'Envíos a domicilio y retiro en Caballito',
    description:
      'Información sobre envíos a domicilio en CABA y GBA y retiro sin costo en el local de Poroto Petshop.',
    url: '/envios',
  });

  return (
    <div className="container-page py-10">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={pageJsonLd} />
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Envíos</p>
        <h1 className="mt-1 text-3xl font-extrabold">Envíos a domicilio y retiro en Caballito</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Calculamos el costo de envío según la distancia desde nuestro local en Caballito. También
          podés retirar sin costo.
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
