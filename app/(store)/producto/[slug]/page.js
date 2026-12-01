import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import ProductPurchase from '@/components/store/product-purchase';
import ProductCard from '@/components/store/product-card';
import ProductGallery from '@/components/store/product-gallery';
import PaymentTrustCard from '@/components/store/payment-trust-card';
import { getPublicSettings } from '@/lib/settings';
import { getStoreProduct } from '@/lib/storefront';
import { formatCurrency } from '@/lib/format';
import { buildBreadcrumbJsonLd, buildProductJsonLd } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getStoreProduct(slug);
  if (!data) return { title: 'Producto no encontrado' };
  const product = data.product;
  return {
    title: product.seo?.metaTitle || product.name,
    description: product.seo?.metaDescription || product.shortDescription,
    alternates: product.seo?.canonical ? { canonical: product.seo.canonical } : undefined,
    robots: product.seo?.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: product.seo?.metaTitle || product.name,
      description: product.seo?.metaDescription || product.shortDescription,
      images: product.image?.url ? [{ url: product.image.url, alt: product.image.alt }] : undefined,
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [data, settings] = await Promise.all([getStoreProduct(slug), getPublicSettings()]);
  if (!data) notFound();

  const { product, related, variants, breadcrumbs } = data;
  const site = settings?.site || {};
  const shipping = site.shipping || {};
  const payments = site.payments || {};
  const productJsonLd = buildProductJsonLd(product);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Productos', url: '/productos' },
    ...(breadcrumbs || []).map((crumb) => ({
      name: crumb.name,
      url: `/${crumb.slug}`,
    })),
    { name: product.name, url: `/producto/${product.slug}` },
  ]);

  return (
    <div className="container-page py-8">
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <nav className="flex flex-wrap items-center gap-2 text-xs text-muted" aria-label="Miga de pan">
        <Link href="/" className="hover:text-primary">Inicio</Link>
        <span>/</span>
        <Link href="/productos" className="hover:text-primary">Productos</Link>
        {breadcrumbs?.map((crumb) => (
          <span key={crumb.slug} className="flex items-center gap-2">
            <span>/</span>
            <Link href={`/${crumb.slug}`} className="hover:text-primary">{crumb.name}</Link>
          </span>
        ))}
        <span>/</span>
        <span className="text-text">{product.name}</span>
      </nav>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] xl:gap-10">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery
            images={product.images?.length ? product.images : product.image ? [product.image] : []}
            name={product.name}
          />
        </div>

        <div className="min-w-0">
          {product.brand?.name ? (
            <Link href={`/marca/${product.brand.slug}`} className="text-xs font-bold uppercase tracking-wide text-primary hover:underline">
              {product.brand.name}
            </Link>
          ) : null}
          <h1 className="mt-2 break-words text-2xl font-extrabold leading-tight sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">{product.shortDescription}</p>

          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {product.species && product.species !== 'otros' ? <span className="rounded-full bg-surface px-3 py-1 font-semibold capitalize">{product.species}</span> : null}
            {product.stage && product.stage !== 'todas' ? <span className="rounded-full bg-surface px-3 py-1 font-semibold capitalize">{product.stage}</span> : null}
            {product.type === 'bulk' ? <span className="rounded-full bg-surface px-3 py-1 font-semibold">Fraccionado</span> : null}
          </div>

          <div className="mt-5">
            <ProductPurchase
              product={product}
              bulkConfig={site.bulk || {}}
              settings={site}
            />
          </div>

          {variants?.length ? (
            <div className="mt-6 rounded-base border border-border p-4">
              <p className="text-sm font-bold">Otras presentaciones</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {variants.map((variant) => (
                  <Link key={variant.id} href={`/producto/${variant.slug}`} className="btn-outline px-3 py-2 text-xs">
                    {variant.name} · {formatCurrency(variant.effectivePrice)}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-10">
        <div className="surface-card p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">Descripción</h2>
          <div
            className="prose prose-sm mt-4 max-w-4xl text-sm leading-7 text-muted"
            dangerouslySetInnerHTML={{ __html: product.description }}
          />

          {product.faqs?.length ? (
            <div className="mt-8">
              <h2 className="text-xl font-extrabold">Preguntas sobre este producto</h2>
              <div className="mt-3 space-y-2">
                {product.faqs.map((faq, index) => (
                  <details key={index} className="rounded-base border border-border p-4">
                    <summary className="cursor-pointer font-bold">{faq.question}</summary>
                    <p className="mt-2 text-sm leading-6 text-muted">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-6">
          <PaymentTrustCard
            payments={payments}
            pickupEnabled={shipping.pickupEnabled !== false}
          />
        </div>
      </div>

      {related?.length ? (
        <section className="mt-12">
          <h2 className="text-2xl font-extrabold">También te puede interesar</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
