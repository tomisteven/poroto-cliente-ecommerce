import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import ProductGrid from '@/components/store/product-grid';
import Pagination from '@/components/store/pagination';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { optimizedImageUrl } from '@/lib/images';
import { getPublicSettings } from '@/lib/settings';
import { getStoreBrand, getStoreProducts } from '@/lib/storefront';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildMetadata,
  getListingPath,
  hasListingFilters,
  isOutOfRangePage,
  uniqueKeywords,
} from '@/lib/seo';

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const queryParams = (await searchParams) || {};
  const hasFilters = hasListingFilters(queryParams, ['brand']);
  const brand = await getStoreBrand(slug);
  if (!brand) return { title: 'Marca no encontrada', robots: { index: false, follow: false } };
  const seo = brand.seo || {};
  return buildMetadata({
    title: seo.metaTitle || `${brand.name}: productos para mascotas`,
    description:
      seo.metaDescription ||
      brand.description ||
      `Comprá productos ${brand.name} para perros y gatos en Poroto Petshop, petshop en Caballito, CABA. Alimento, accesorios y envíos a domicilio.`,
    path: getListingPath(seo.canonical || `/marca/${brand.slug}`, queryParams, ['brand']),
    keywords: uniqueKeywords(
      brand.name,
      `${brand.name} en Caballito`,
      `productos ${brand.name}`,
      `${brand.name} para perros`,
      `${brand.name} para gatos`,
      'petshop en Caballito',
      'tienda de mascotas CABA'
    ),
    images: brand.logo?.url ? [brand.logo] : [],
    robots:
      seo.noindex || brand.productCount === 0
        ? { index: false, follow: false }
        : hasFilters
          ? { index: false, follow: true }
          : undefined,
  });
}

export default async function BrandPage({ params, searchParams }) {
  const { slug } = await params;
  const queryParams = (await searchParams) || {};
  const brand = await getStoreBrand(slug);
  if (!brand) notFound();
  if (Number(brand.productCount) === 0) permanentRedirect('/productos');

  const query = Object.fromEntries(
    Object.entries({ ...queryParams, brand: slug }).filter(([, value]) => value !== undefined && value !== '')
  );
  const paginationParams = Object.fromEntries(
    Object.entries(queryParams).filter(([key]) => key !== 'brand' && key !== 'page')
  );
  const [products, settings] = await Promise.all([getStoreProducts(query), getPublicSettings()]);
  if (isOutOfRangePage(products?.pagination, queryParams)) notFound();
  const listingPath = getListingPath(`/marca/${brand.slug}`, queryParams, ['brand']);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Productos', url: '/productos' },
    { name: brand.name, url: `/marca/${brand.slug}` },
  ]);
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: `Productos ${brand.name}`,
    description: brand.description || `Productos de la marca ${brand.name} para perros y gatos.`,
    url: listingPath,
    items: (products?.items || []).map((product) => ({
      name: product.name,
      url: `/producto/${product.slug}`,
    })),
  });

  return (
    <div className="container-page py-8">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={collectionJsonLd} />
      <nav className="flex items-center gap-2 text-xs text-muted" aria-label="Miga de pan">
        <Link href="/" className="hover:text-primary-ink">Inicio</Link>
        <span>/</span>
        <Link href="/productos" className="hover:text-primary-ink">Productos</Link>
        <span>/</span>
        <span className="text-text">{brand.name}</span>
      </nav>

      <header className="mt-5 flex flex-wrap items-center gap-5">
        {brand.logo?.url ? <img src={optimizedImageUrl(brand.logo.url, 160)} alt={brand.logo.alt || brand.name} className="h-20 w-20 rounded-card border border-border object-contain p-2" /> : null}
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Marca</p>
          <h1 className="mt-1 text-3xl font-extrabold">{brand.name}</h1>
          {brand.description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{brand.description}</p> : null}
        </div>
      </header>

      <div className="mt-8">
        <p className="mb-3 text-sm text-muted">{products?.pagination?.total || 0} productos</p>
        <ProductGrid
          products={products?.items || []}
          display={settings?.theme?.productDisplay}
        />
        <Pagination pagination={products?.pagination} basePath={`/marca/${slug}`} params={paginationParams} />
      </div>

      <div className="mt-10">
        <SubscriptionPromo context="listing" variant="compact" />
      </div>
    </div>
  );
}
