import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import PlanSubscriptionBuilder from '@/components/store/plan-subscription-builder';
import { getPublicSettings } from '@/lib/settings';
import {
  buildBreadcrumbJsonLd,
  buildMetadata,
  buildSubscriptionPlanJsonLd,
  uniqueKeywords,
} from '@/lib/seo';
import {
  getStoreSubscriptionCatalog,
  getStoreSubscriptionPlan,
  getStoreSubscriptions,
} from '@/lib/storefront';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getStoreSubscriptionPlan(slug);
  const plan = data?.plan;
  if (!plan) {
    return { title: 'Plan de suscripción no encontrado', robots: { index: false, follow: false } };
  }
  const seo = plan.seo || {};
  return buildMetadata({
    title: seo.metaTitle || `${plan.name}: suscripción mensual con BOX semanal`,
    description:
      seo.metaDescription ||
      plan.description ||
      `${plan.name}: suscripción mensual con 1 BOX por semana (4 entregas al mes) en Poroto Petshop, petshop en Caballito, CABA.`,
    path: seo.canonical || `/suscripcion/plan/${plan.slug}`,
    keywords: uniqueKeywords(
      plan.name,
      'suscripción mensual para gatos',
      'BOX semanal para gatos',
      'piedras sanitarias a domicilio',
      'alimento para gatos con envío',
      'petshop en Caballito',
      'Poroto Petshop'
    ),
    robots: seo.noindex ? { index: false, follow: false } : undefined,
  });
}

export default async function SubscriptionPlanPage({ params }) {
  const { slug } = await params;
  const [settingsData, planData, subscriptionsData, catalogData] = await Promise.all([
    getPublicSettings(),
    getStoreSubscriptionPlan(slug),
    getStoreSubscriptions(),
    getStoreSubscriptionCatalog(),
  ]);

  const plan = planData?.plan;
  if (!plan) notFound();

  const site = settingsData?.site || {};
  const subscriptionSettings = subscriptionsData?.settings || {};
  const catalog = catalogData?.items || [];
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Suscripciones', url: '/suscripcion' },
    { name: plan.name, url: `/suscripcion/plan/${plan.slug}` },
  ]);
  const planJsonLd = buildSubscriptionPlanJsonLd(plan, { site, subscriptionSettings });

  return (
    <div className="bg-brand-cream">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={planJsonLd} />
      <div className="container-page py-6 sm:py-8">
        <Link
          href="/suscripcion#planes"
          className="inline-flex items-center gap-2 text-xs font-extrabold text-brand-ink/70 transition hover:text-brand-purple-ink"
        >
          ← Volver a los planes
        </Link>
      </div>

      <PlanSubscriptionBuilder
        plan={plan}
        site={site}
        subscriptionSettings={subscriptionSettings}
        catalog={catalog}
        comingSoon={Boolean(subscriptionSettings.comingSoon)}
      />
    </div>
  );
}
