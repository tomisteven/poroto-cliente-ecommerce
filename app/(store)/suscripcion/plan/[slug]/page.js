import Link from 'next/link';
import { notFound } from 'next/navigation';
import PlanSubscriptionBuilder from '@/components/store/plan-subscription-builder';
import { getPublicSettings } from '@/lib/settings';
import {
  getStoreSubscriptionCatalog,
  getStoreSubscriptionPlan,
  getStoreSubscriptions,
} from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getStoreSubscriptionPlan(slug);
  const plan = data?.plan;
  if (!plan) return { title: 'Plan de suscripción no encontrado' };
  return {
    title: plan.seo?.metaTitle || `${plan.name} | Suscripción Poroto Petshop`,
    description: plan.seo?.metaDescription || plan.description,
    alternates: { canonical: `/suscripcion/plan/${plan.slug}` },
  };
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

  return (
    <div className="bg-brand-cream">
      <div className="container-page py-6 sm:py-8">
        <Link
          href="/suscripcion#planes"
          className="inline-flex items-center gap-2 text-xs font-extrabold text-brand-ink/50 transition hover:text-brand-purple"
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
