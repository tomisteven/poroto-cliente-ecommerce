import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { formatDate } from '@/lib/format';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';
import { getPublicSettings } from '@/lib/settings';
import { getStorePost } from '@/lib/storefront';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildMetadata,
  plainText,
  uniqueKeywords,
} from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getStorePost(slug);
  if (!data?.post) return { title: 'Artículo no encontrado', robots: { index: false, follow: false } };
  const post = data.post;
  const seo = post.seo || {};
  return buildMetadata({
    title: seo.metaTitle || post.title,
    description:
      seo.metaDescription ||
      post.excerpt ||
      plainText(post.content, 160) ||
      `${post.title}: consejos para el cuidado de tu mascota en Poroto Petshop.`,
    path: seo.canonical || `/blog/${post.slug}`,
    keywords: uniqueKeywords(
      post.title,
      'blog de mascotas',
      'consejos para perros y gatos',
      'cuidado de mascotas',
      'Poroto Petshop',
      'petshop en Caballito'
    ),
    images: post.coverImage?.url ? [post.coverImage] : [],
    type: 'article',
    publishedTime: post.publishedAt || undefined,
    modifiedTime: post.updatedAt || post.publishedAt || undefined,
    authors: [post.author || 'Poroto Petshop'],
    robots: seo.noindex ? { index: false, follow: false } : undefined,
  });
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
          <Link href="/" className="hover:text-primary-ink">Inicio</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-primary-ink">Blog</Link>
        </nav>
        <header className="mt-5">
          <p className="text-xs text-muted">{formatDate(post.publishedAt)} · {post.readingMinutes || 3} min de lectura</p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight md:text-4xl">{post.title}</h1>
          {post.excerpt ? <p className="mt-3 text-base leading-7 text-muted">{post.excerpt}</p> : null}
        </header>
        {post.coverImage?.url ? (
          <img
            src={optimizedImageUrl(post.coverImage.url, 1200)}
            srcSet={optimizedImageSrcSet(post.coverImage.url, [600, 1200])}
            sizes="(max-width: 1024px) 100vw, 768px"
            alt={post.coverImage.alt || post.title}
            className="mt-6 w-full rounded-card object-cover"
          />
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
              <Link key={item.id} href={`/blog/${item.slug}`} className="surface-card p-4 text-sm font-bold hover:text-primary-ink">
                {item.title}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
