import Link from 'next/link';
import Pagination from '@/components/store/pagination';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { formatDate } from '@/lib/format';
import { getStorePosts } from '@/lib/storefront';

export const metadata = {
  title: 'Blog',
  description: 'Consejos, novedades y cuidados para perros y gatos.',
};

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
  const posts = await getStorePosts(params || {});

  return (
    <div className="container-page py-10">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Blog</p>
        <h1 className="mt-1 text-3xl font-extrabold">Consejos y novedades</h1>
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
                  <img src={post.coverImage.url} alt={post.coverImage.alt || post.title} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-4xl">🐾</span>
                )}
              </Link>
              <div className="p-5">
                <p className="text-xs text-muted">{formatDate(post.publishedAt)} · {post.readingMinutes || 3} min de lectura</p>
                <h2 className="mt-2 text-lg font-extrabold leading-snug">
                  <Link href={`/blog/${post.slug}`} className="hover:text-primary">{post.title}</Link>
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
