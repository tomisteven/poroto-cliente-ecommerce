import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { formatDate } from '@/lib/format';
import { getPublicSettings } from '@/lib/settings';
import { getStorePost } from '@/lib/storefront';
import { buildArticleJsonLd, buildBreadcrumbJsonLd } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getStorePost(slug);
  if (!data?.post) return { title: 'Artículo no encontrado' };
  const seo = data.post.seo || {};
  return {
    title: seo.metaTitle || data.post.title,
    description: seo.metaDescription || data.post.excerpt,
    alternates: seo.canonical ? { canonical: seo.canonical } : undefined,
    robots: seo.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: data.post.title,
      description: data.post.excerpt,
      images: data.post.coverImage?.url ? [{ url: data.post.coverImage.url }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const [data, settings] = await Promise.all([getStorePost(slug), getPublicSettings()]);
  if (!data?.post) notFound();

  const { post, related } = data;
  const articleJsonLd = buildArticleJsonLd(post, settings);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Blog', url: '/blog' },
    { name: post.title, url: `/blog/${post.slug}` },
  ]);

  return (
    <div className="container-page py-10">
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <article className="mx-auto max-w-3xl">
        <nav className="flex items-center gap-2 text-xs text-muted" aria-label="Miga de pan">
          <Link href="/" className="hover:text-primary">Inicio</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-primary">Blog</Link>
        </nav>
        <header className="mt-5">
          <p className="text-xs text-muted">{formatDate(post.publishedAt)} · {post.readingMinutes || 3} min de lectura</p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight md:text-4xl">{post.title}</h1>
          {post.excerpt ? <p className="mt-3 text-base leading-7 text-muted">{post.excerpt}</p> : null}
        </header>
        {post.coverImage?.url ? (
          <img src={post.coverImage.url} alt={post.coverImage.alt || post.title} className="mt-6 w-full rounded-card object-cover" />
        ) : null}
        <div className="prose prose-sm mt-8 max-w-none text-sm leading-7 text-muted" dangerouslySetInnerHTML={{ __html: post.content }} />
        {post.author ? <p className="mt-8 border-t border-border pt-4 text-xs text-muted">Publicado por {post.author}</p> : null}
      </article>

      <div className="mx-auto mt-8 max-w-3xl">
        <SubscriptionPromo context="article" variant="compact" />
      </div>

      {related?.length ? (
        <section className="mx-auto mt-12 max-w-3xl">
          <h2 className="text-xl font-extrabold">Más artículos</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link key={item.id} href={`/blog/${item.slug}`} className="surface-card p-4 text-sm font-bold hover:text-primary">
                {item.title}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
