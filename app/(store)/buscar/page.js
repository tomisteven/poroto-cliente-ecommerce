import Link from 'next/link';
import { SearchTracker } from '@/components/analytics-events';
import ProductGrid from '@/components/store/product-grid';
import SearchForm from '@/components/store/search-form';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { formatDate } from '@/lib/format';
import { getPublicSettings } from '@/lib/settings';
import { getStoreSearch } from '@/lib/storefront';

export const metadata = {
  title: 'Buscar',
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }) {
  const params = await searchParams;
  const query = params?.q || '';
  const [results, settings] = await Promise.all([
    query.length >= 2 ? getStoreSearch(query) : null,
    getPublicSettings(),
  ]);

  return (
    <div className="container-page py-10">
      <SearchTracker query={query} resultsCount={results?.products?.length || 0} />
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Búsqueda</p>
        <h1 className="mt-1 text-3xl font-extrabold">{query ? `Resultados para “${query}”` : 'Buscar en la tienda'}</h1>
        <div className="mt-5">
          <SearchForm />
        </div>
      </header>

      {!results ? (
        <p className="mt-8 text-sm text-muted">Ingresá al menos 2 caracteres para buscar.</p>
      ) : (
        <div className="mt-8 space-y-10">
          <section>
            <h2 className="text-xl font-extrabold">Productos</h2>
            <div className="mt-4">
              <ProductGrid
                products={results.products || []}
                display={settings?.theme?.productDisplay}
              />
            </div>
          </section>

          {results.posts?.length ? (
            <section>
              <h2 className="text-xl font-extrabold">Artículos del blog</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {results.posts.map((post) => (
                  <Link key={post.slug} href={`/blog/${post.slug}`} className="surface-card p-4 hover:border-primary">
                    <p className="text-xs text-muted">{formatDate(post.publishedAt)}</p>
                    <p className="mt-1 font-bold">{post.title}</p>
                    {post.excerpt ? <p className="mt-1 line-clamp-2 text-sm text-muted">{post.excerpt}</p> : null}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {results.pages?.length ? (
            <section>
              <h2 className="text-xl font-extrabold">Páginas</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {results.pages.map((page) => (
                  <Link key={page.slug} href={`/${page.slug}`} className="surface-card p-4 hover:border-primary">
                    <p className="font-bold">{page.title}</p>
                    {page.excerpt ? <p className="mt-1 line-clamp-2 text-sm text-muted">{page.excerpt}</p> : null}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}

      <div className="mt-10">
        <SubscriptionPromo context="listing" variant="compact" />
      </div>
    </div>
  );
}
