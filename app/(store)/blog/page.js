import Link from 'next/link';
import JsonLd from '@/components/seo/json-ld';
import Pagination from '@/components/store/pagination';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { formatDate } from '@/lib/format';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';
import {
  SITE_KEYWORDS,
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildMetadata,
  uniqueKeywords,
} from '@/lib/seo';
import { getStorePosts } from '@/lib/storefront';

export async function generateMetadata({ searchParams }) {
  const params = (await searchParams) || {};
  const hasFilters = Object.values(params).some(
    (value) => value !== undefined && value !== null && value !== ''
  );
  return buildMetadata({
    title: 'Blog de mascotas: consejos para perros y gatos',
    description:
      'Consejos de alimentación, cuidado y bienestar para perros y gatos. Guías prácticas de Poroto Petshop, tu petshop en Caballito, CABA.',
    path: '/blog',
    keywords: uniqueKeywords(
      SITE_KEYWORDS,
      'blog de mascotas',
      'consejos para perros y gatos',
      'cuidado de mascotas',
      'alimentación para mascotas'
    ),
    robots: hasFilters ? { index: false, follow: true } : undefined,
  });
}

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
  const posts = await getStorePosts(params || {});
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Blog', url: '/blog' },
  ]);
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: 'Blog de Poroto Petshop',
    description: 'Consejos y guías para el cuidado de perros y gatos.',
    url: '/blog',
    items: (posts?.items || []).map((post) => ({
      name: post.title,
      url: `/blog/${post.slug}`,
    })),
  });

  return (
    <div className="container-page py-10">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={collectionJsonLd} />
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Blog</p>
        <h1 className="mt-1 text-3xl font-extrabold">Consejos para perros y gatos</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Información útil para el cuidado y la alimentación de tus mascotas.
        </p>
      </header>

      <div className="mt-6">
        <SubscriptionPromo context="blog" variant="compact" />
      </div>

      {!posts?.items?.length ? (
        <div className="surface-card mt-6 p-8 text-center text-sm text-muted">Todavía no hay artículos publicados.</div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.items.map((post) => (
            <article key={post.id} className="surface-card overflow-hidden">
              <Link href={`/blog/${post.slug}`} className="block aspect-video bg-surface">
                {post.coverImage?.url ? (
                  <img
                    src={optimizedImageUrl(post.coverImage.url, 800)}
                    srcSet={optimizedImageSrcSet(post.coverImage.url, [400, 800])}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    alt={post.coverImage.alt || post.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-4xl">🐾</span>
                )}
                <span className="sr-only">Leer artículo: {post.title}</span>
              </Link>
              <div className="p-5">
                <p className="text-xs text-muted">{formatDate(post.publishedAt)} · {post.readingMinutes || 3} min de lectura</p>
                <h2 className="mt-2 text-lg font-extrabold leading-snug">
                  <Link href={`/blog/${post.slug}`} className="hover:text-primary-ink">{post.title}</Link>
                </h2>
                {post.excerpt ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{post.excerpt}</p> : null}
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination pagination={posts?.pagination} basePath="/blog" params={params || {}} />
    </div>
  );
}
