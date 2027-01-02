import { notFound } from 'next/navigation';
import ProductFilters from '@/components/store/product-filters';
import ProductGrid from '@/components/store/product-grid';
import Pagination from '@/components/store/pagination';
import SubscriptionPromo from '@/components/store/subscription-promo';
import JsonLd from '@/components/seo/json-ld';
import { getPublicSettings } from '@/lib/settings';
import { getStoreBrands, getStoreCategories, getStoreProducts } from '@/lib/storefront';
import {
  SITE_KEYWORDS,
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildMetadata,
  getListingPath,
  hasListingFilters,
  isOutOfRangePage,
  uniqueKeywords,
} from '@/lib/seo';

export async function generateMetadata({ searchParams }) {
  const params = (await searchParams) || {};
  const hasFilters = hasListingFilters(params, ['offers']);
  return buildMetadata({
    title: 'Ofertas de la semana',
    description:
      'Ofertas y descuentos en alimento, piedras sanitarias, snacks, juguetes y accesorios para perros y gatos en Poroto Petshop, Caballito, CABA.',
    path: getListingPath('/ofertas', params, ['offers']),
    keywords: uniqueKeywords(
      SITE_KEYWORDS,
      'ofertas para mascotas',
      'descuentos en alimento para perros',
      'ofertas alimento para gatos',
      'piedras sanitarias en oferta',
      'petshop Caballito ofertas'
    ),
    robots: hasFilters ? { index: false, follow: true } : undefined,
  });
}

function flattenCategories(categories, depth = 0) {
  return categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children || [], depth + 1),
  ]);
}

export default async function OffersPage({ searchParams }) {
  const params = (await searchParams) || {};
  const query = Object.fromEntries(
    Object.entries(params).filter(
      ([key, value]) => key !== 'offers' && value !== undefined && value !== ''
    )
  );
  const productsQuery = { ...query, offers: 'true' };

  const [products, categories, brands, settings] = await Promise.all([
    getStoreProducts(productsQuery),
    getStoreCategories(),
    getStoreBrands(),
    getPublicSettings(),
  ]);
  if (isOutOfRangePage(products?.pagination, params)) notFound();

  const flatCategories = flattenCategories(categories?.items || []);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Ofertas', url: '/ofertas' },
  ]);
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: 'Ofertas de la semana',
    description:
      'Ofertas vigentes en alimento, piedras sanitarias, snacks, juguetes y accesorios para perros y gatos en Poroto Petshop.',
    url: getListingPath('/ofertas', params, ['offers']),
    items: (products?.items || []).map((product) => ({
      name: product.name,
      url: `/producto/${product.slug}`,
    })),
  });

  return (
    <div className="container-page py-10">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={collectionJsonLd} />
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Ofertas</p>
        <h1 className="mt-1 text-3xl font-extrabold">Ofertas de la semana</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Aprovechá descuentos vigentes en alimento, piedras sanitarias, snacks, juguetes y
          accesorios para perros y gatos. Comprá en Poroto Petshop con envíos a domicilio o retiro
          sin costo en Caballito.
        </p>
      </header>

      <SubscriptionPromo context="listing" variant="compact" className="mb-6" />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside>
          <ProductFilters
            categories={flatCategories}
            brands={brands?.items || []}
            basePath="/ofertas"
            lockedOffers
          />
        </aside>
        <div>
          <div className="mb-3 flex items-center justify-between text-sm text-muted">
            <span>{products?.pagination?.total || 0} ofertas</span>
          </div>
          <ProductGrid
            products={products?.items || []}
            display={settings?.theme?.productDisplay}
          />
          <Pagination pagination={products?.pagination} basePath="/ofertas" params={query} />
        </div>
      </div>
    </div>
  );
}
