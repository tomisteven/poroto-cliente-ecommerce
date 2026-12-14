import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import ProductGrid from '@/components/store/product-grid';
import Pagination from '@/components/store/pagination';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { getStoreBrand, getStoreProducts } from '@/lib/storefront';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const brand = await getStoreBrand(slug);
  if (!brand) return { title: 'Marca no encontrada' };
  const seo = brand.seo || {};
  return {
    title: seo.metaTitle || brand.name,
    description: seo.metaDescription || brand.description,
    alternates: seo.canonical ? { canonical: seo.canonical } : undefined,
    robots: seo.noindex ? { index: false, follow: false } : undefined,
  };
}

export default async function BrandPage({ params, searchParams }) {
  const { slug } = await params;
  const queryParams = await searchParams;
  const brand = await getStoreBrand(slug);
  if (!brand) notFound();

  const query = Object.fromEntries(
    Object.entries({ ...(queryParams || {}), brand: slug }).filter(([, value]) => value !== undefined && value !== '')
  );
  const products = await getStoreProducts(query);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Productos', url: '/productos' },
    { name: brand.name, url: `/marca/${brand.slug}` },
  ]);

  return (
    <div className="container-page py-8">
      <JsonLd data={breadcrumbJsonLd} />
      <nav className="flex items-center gap-2 text-xs text-muted" aria-label="Miga de pan">
        <Link href="/" className="hover:text-primary">Inicio</Link>
        <span>/</span>
        <Link href="/productos" className="hover:text-primary">Productos</Link>
        <span>/</span>
        <span className="text-text">{brand.name}</span>
      </nav>

      <header className="mt-5 flex flex-wrap items-center gap-5">
        {brand.logo?.url ? <img src={brand.logo.url} alt={brand.logo.alt || brand.name} className="h-20 w-20 rounded-card border border-border object-contain p-2" /> : null}
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Marca</p>
          <h1 className="mt-1 text-3xl font-extrabold">{brand.name}</h1>
          {brand.description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{brand.description}</p> : null}
        </div>
      </header>

      <div className="mt-8">
        <p className="mb-3 text-sm text-muted">{products?.pagination?.total || 0} productos</p>
        <ProductGrid products={products?.items || []} />
        <Pagination pagination={products?.pagination} basePath={`/marca/${slug}`} params={query} />
      </div>

      <div className="mt-10">
        <SubscriptionPromo context="listing" variant="compact" />
      </div>
    </div>
  );
}
