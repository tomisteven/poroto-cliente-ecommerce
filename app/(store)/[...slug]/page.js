import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import ProductFilters from '@/components/store/product-filters';
import ProductGrid from '@/components/store/product-grid';
import Pagination from '@/components/store/pagination';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { optimizedImageUrl } from '@/lib/images';
import { getPublicSettings } from '@/lib/settings';
import { getStoreBrands, getStoreCategories, getStoreCategory, getStorePage, getStoreProducts } from '@/lib/storefront';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildMetadata,
  buildWebPageJsonLd,
  getListingPath,
  hasListingFilters,
  plainText,
  uniqueKeywords,
} from '@/lib/seo';

function flattenCategories(categories, depth = 0) {
  return categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children || [], depth + 1),
  ]);
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const queryParams = (await searchParams) || {};
  const path = slug.join('/');
  const hasFilters = hasListingFilters(queryParams, ['category']);
  const category = await getStoreCategory(path);
  if (category?.category) {
    const seo = category.category.seo || {};
    const categoryName = category.category.name;
    const description =
      seo.metaDescription ||
      category.category.description ||
      plainText(category.category.seoText, 160) ||
      `Comprá ${categoryName} para tu mascota en Poroto Petshop, petshop en Caballito, CABA. Envíos a domicilio y retiro en el local.`;
    return buildMetadata({
      title: seo.metaTitle || `${categoryName} en Caballito`,
      description,
      path: getListingPath(seo.canonical || `/${path}`, queryParams, ['category']),
      keywords: uniqueKeywords(
        categoryName,
        `${categoryName} en Caballito`,
        `${categoryName} para mascotas`,
        'petshop en Caballito',
        'tienda de mascotas CABA',
        'envío a domicilio CABA',
        'Poroto Petshop'
      ),
      images: category.category.image?.url ? [category.category.image] : [],
      robots:
        seo.noindex || category.category.productCount === 0
          ? { index: false, follow: false }
          : hasFilters
            ? { index: false, follow: true }
            : undefined,
    });
  }
  const page = await getStorePage(path);
  if (page?.title) {
    const seo = page.seo || {};
    return buildMetadata({
      title: seo.metaTitle || page.title,
      description:
        seo.metaDescription ||
        page.excerpt ||
        plainText(page.content, 160) ||
        `${page.title} de Poroto Petshop, petshop en Caballito, CABA.`,
      path: seo.canonical || `/${page.slug || path}`,
      keywords: uniqueKeywords(
        page.title,
        'Poroto Petshop',
        'petshop en Caballito',
        'tienda de mascotas CABA'
      ),
      images: page.coverImage?.url ? [page.coverImage] : [],
      robots: seo.noindex ? { index: false, follow: false } : undefined,
    });
  }
  return { title: 'Página no encontrada', robots: { index: false, follow: false } };
}

export default async function CatchAllPage({ params, searchParams }) {
  const { slug } = await params;
  const path = slug.join('/');
  const queryParams = await searchParams;

  const categoryData = await getStoreCategory(path);

  if (categoryData?.category) {
    const { category, children, breadcrumbs } = categoryData;
    // Una categoría sin productos activos (ni en subcategorías) no tiene
    // contenido útil: se redirige al catálogo en lugar de mostrar una página vacía.
    if (Number(category.productCount) === 0) {
      permanentRedirect('/productos');
    }
    const query = Object.fromEntries(
      Object.entries({ ...(queryParams || {}), category: path }).filter(([, value]) => value !== undefined && value !== '')
    );
    const paginationParams = { ...query };
    delete paginationParams.category;
    const [products, categories, brands, settings] = await Promise.all([
      getStoreProducts(query),
      getStoreCategories(),
      getStoreBrands(),
      getPublicSettings(),
    ]);
    const listingPath = getListingPath(`/${path}`, queryParams || {}, ['category']);
    const breadcrumbJsonLd = buildBreadcrumbJsonLd([
      { name: 'Inicio', url: '/' },
      ...breadcrumbs.map((crumb) => ({ name: crumb.name, url: `/${crumb.slug}` })),
    ]);
    const collectionJsonLd = buildCollectionPageJsonLd({
      name: category.name,
      description: category.description || plainText(category.seoText, 160),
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
        <nav className="flex flex-wrap items-center gap-2 text-xs text-muted" aria-label="Miga de pan">
          <Link href="/" className="hover:text-primary-ink">Inicio</Link>
          {breadcrumbs.map((crumb) => (
            <span key={crumb.slug} className="flex items-center gap-2">
              <span>/</span>
              <Link href={`/${crumb.slug}`} className="hover:text-primary-ink">{crumb.name}</Link>
            </span>
          ))}
        </nav>

        <header className="mt-5 grid gap-5 md:grid-cols-[1fr_260px] md:items-end">
          <div>
            <h1 className="text-3xl font-extrabold">{category.name}</h1>
            {category.description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{category.description}</p> : null}
          </div>
          {category.image?.url ? (
            <img src={optimizedImageUrl(category.image.url, 600)} alt={category.image.alt || category.name} className="h-40 w-full rounded-card object-cover" />
          ) : null}
        </header>

        {children?.length ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {children.map((child) => (
              <Link key={child.id} href={`/${child.slug}`} className="btn-outline px-3 py-2 text-xs">
                {child.name}
              </Link>
            ))}
          </div>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside>
            <ProductFilters categories={flattenCategories(categories?.items || [])} brands={brands?.items || []} basePath={`/${path}`} lockedCategory={path} />
          </aside>
          <div>
            <p className="mb-3 text-sm text-muted">{products?.pagination?.total || 0} productos</p>
            <ProductGrid
              products={products?.items || []}
              display={settings?.theme?.productDisplay}
            />
            <Pagination pagination={products?.pagination} basePath={`/${path}`} params={paginationParams} />
          </div>
        </div>

        <div className="mt-10">
          <SubscriptionPromo context="listing" variant="compact" />
        </div>

        {category.seoText ? (
          <div className="prose prose-sm mt-10 max-w-none text-sm leading-7 text-muted" dangerouslySetInnerHTML={{ __html: category.seoText }} />
        ) : (
          <div className="mt-10 max-w-3xl rounded-[1.4rem] border border-brand-ink/5 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-black text-brand-ink">
              Comprá {category.name.toLowerCase()} en Caballito
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              En Poroto Petshop encontrás {category.name.toLowerCase()} para tu mascota. Hacé tu pedido
              online y coordinamos envío a domicilio en CABA y GBA o retiro sin costo en nuestro local
              de Caballito.
            </p>
          </div>
        )}
      </div>
    );
  }

  const page = await getStorePage(path);
  if (!page) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: page.title, url: `/${page.slug}` },
  ]);
  const webPageJsonLd = buildWebPageJsonLd({
    name: page.title,
    description: page.excerpt || plainText(page.content, 160),
    url: `/${page.slug}`,
    image: page.coverImage?.url || null,
  });

  return (
    <article className="container-page py-10">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={webPageJsonLd} />
      <nav className="flex items-center gap-2 text-xs text-muted" aria-label="Miga de pan">
        <Link href="/" className="hover:text-primary-ink">Inicio</Link>
        <span>/</span>
        <span className="text-text">{page.title}</span>
      </nav>
      <header className="mt-5 max-w-3xl">
        <h1 className="text-3xl font-extrabold">{page.title}</h1>
        {page.excerpt ? <p className="mt-3 text-base leading-7 text-muted">{page.excerpt}</p> : null}
      </header>
      {page.coverImage?.url ? (
        <img src={optimizedImageUrl(page.coverImage.url, 1200)} alt={page.coverImage.alt || page.title} className="mt-6 max-h-96 w-full rounded-card object-cover" />
      ) : null}
      <div className="prose prose-sm mt-8 max-w-3xl text-sm leading-7 text-muted" dangerouslySetInnerHTML={{ __html: page.content }} />
    </article>
  );
}
