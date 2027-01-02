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
  const hasFilters = hasListingFilters(params);
  return buildMetadata({
    title: 'Productos para perros y gatos',
    description:
      'Comprá alimento por kilo o en bolsa, piedras sanitarias, snacks, juguetes y accesorios para perros y gatos en Poroto Petshop, Caballito, CABA. Envíos a domicilio.',
    path: getListingPath('/productos', params),
    keywords: uniqueKeywords(
      SITE_KEYWORDS,
      'productos para mascotas',
      'tienda de mascotas Caballito',
      'comprar alimento para perros',
      'comprar alimento para gatos',
      'accesorios para perros y gatos'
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

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const query = Object.fromEntries(
    Object.entries(params || {}).filter(([, value]) => value !== undefined && value !== '')
  );

  const [products, categories, brands, settings] = await Promise.all([
    getStoreProducts(query),
    getStoreCategories(),
    getStoreBrands(),
    getPublicSettings(),
  ]);
  if (isOutOfRangePage(products?.pagination, params)) notFound();

  const flatCategories = flattenCategories(categories?.items || []);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Productos', url: '/productos' },
  ]);
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: 'Productos para perros y gatos',
    description:
      'Catálogo de alimento, piedras sanitarias, accesorios y juguetes para perros y gatos en Poroto Petshop.',
    url: getListingPath('/productos', params || {}),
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
        <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Catálogo</p>
        <h1 className="mt-1 text-3xl font-extrabold">Productos para perros y gatos</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Filtrá por especie, edad, marca o formato. Comprá alimento balanceado por kilo o en bolsa
          cerrada, piedras sanitarias, snacks, juguetes y accesorios en nuestro petshop de
          Caballito, con envíos a domicilio.
        </p>
      </header>

      <SubscriptionPromo context="listing" variant="compact" className="mb-6" />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside>
          <ProductFilters categories={flatCategories} brands={brands?.items || []} />
        </aside>
        <div>
          <div className="mb-3 flex items-center justify-between text-sm text-muted">
            <span>{products?.pagination?.total || 0} productos</span>
          </div>
          <ProductGrid
            products={products?.items || []}
            display={settings?.theme?.productDisplay}
          />
          <Pagination pagination={products?.pagination} params={query} />
        </div>
      </div>
    </div>
  );
}
