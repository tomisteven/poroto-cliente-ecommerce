import Link from 'next/link';
import CustomSubscriptionWizard from '@/components/store/custom-subscription-wizard';
import { getPublicSettings } from '@/lib/settings';
import {
  getStoreCustomSubscription,
  getStoreSubscriptionCatalog,
  getStoreSubscriptions,
} from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const data = await getStoreCustomSubscription();
  const plan = data?.plan;
  return {
    title:
      plan?.seo?.metaTitle ||
      'Suscripción a gusto del cliente | Alimento y cuidado a domicilio',
    description:
      plan?.seo?.metaDescription ||
      'Armá tu suscripción con los productos de la tienda, las cantidades y la frecuencia que quieras. 25% de descuento por ser recurrente.',
    alternates: { canonical: '/suscripcion/personalizada' },
  };
}

function whatsappLink(whatsapp) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  const message = encodeURIComponent(
    'Hola, quiero armar una suscripción a gusto del cliente.'
  );
  return `https://wa.me/${number}?text=${message}`;
}

export default async function CustomSubscriptionPage() {
  const [settingsData, planData, catalogData, subscriptionsData] = await Promise.all([
    getPublicSettings(),
    getStoreCustomSubscription(),
    getStoreSubscriptionCatalog(),
    getStoreSubscriptions(),
  ]);

  const site = settingsData?.site || {};
  const plan = planData?.plan;
  const catalog = catalogData?.items || [];
  const subscriptionSettings = subscriptionsData?.settings || {};
  const comingSoon = Boolean(subscriptionSettings.comingSoon);
  const waLink = whatsappLink(site.whatsapp);

  return (
    <div className="container-page py-10">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">
          Club de reposición
        </p>
        <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">
          Suscripción a gusto del cliente
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {comingSoon ? (
            'Estamos terminando de preparar el alta personalizada. Muy pronto vas a poder elegir productos, cantidades y frecuencia.'
          ) : (
            <>
              Elegí los productos de la tienda, las cantidades y la frecuencia. Al ser una
              suscripción recurrente, aplicamos un <strong>25% de descuento</strong> sobre el
              subtotal.
            </>
          )}
        </p>
      </header>

      {!plan || comingSoon ? (
        <div className="surface-card mt-8 p-8 text-center">
          <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-primary">
            {subscriptionSettings.comingSoonBadge || 'Próximamente'}
          </span>
          <h2 className="mt-4 text-2xl font-extrabold">
            {comingSoon
              ? subscriptionSettings.comingSoonTitle ||
                'Estamos preparando el club de suscripciones'
              : 'Estamos preparando esta opción'}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-muted">
            {comingSoon
              ? subscriptionSettings.comingSoonText ||
                'Muy pronto vas a poder armar tu suscripción a medida.'
              : 'Escribinos y te armamos una suscripción a medida.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                {comingSoon ? 'Quiero que me avisen' : 'Consultar por WhatsApp'}
              </a>
            ) : null}
            <Link href="/suscripcion" className="btn-outline">
              Volver a suscripciones
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {Number(plan.discountPercent) || 25}% OFF por suscripción recurrente
            </span>
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">
              Entrega a domicilio coordinada
            </span>
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">
              Sin permanencia
            </span>
          </div>

          <div className="mt-7">
            <CustomSubscriptionWizard
              plan={plan}
              catalog={catalog}
              settings={site}
            />
          </div>
        </>
      )}
    </div>
  );
}
