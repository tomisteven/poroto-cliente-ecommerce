import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/json-ld';
import BlogArticleContent from '@/components/store/blog-article-content';
import ShareLinks from '@/components/store/share-links';
import SubscriptionPromo from '@/components/store/subscription-promo';
import { formatDate } from '@/lib/format';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';
import { getPublicSettings } from '@/lib/settings';
import { getStorePost } from '@/lib/storefront';
import {
  SITE_URL,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMetadata,
  plainText,
  uniqueKeywords,
} from '@/lib/seo';

function decodeHtmlEntities(value = '') {
  return String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractFaqItems(html = '') {
  const items = [];
  const pattern =
    /<details[^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/details>/gi;
  let match;
  while ((match = pattern.exec(html)) && items.length < 12) {
    const question = decodeHtmlEntities(match[1]);
    const answer = decodeHtmlEntities(match[2]);
    if (question && answer) items.push({ question, answer });
  }
  return items;
}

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
      `${post.title}: guías y consejos para el cuidado de tu mascota en Poroto Petshop.`,
    path: seo.canonical || `/blog/${post.slug}`,
    keywords: uniqueKeywords(
      post.title,
      ...(post.categories || []),
      ...(post.tags || []),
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
    section: (post.categories || [])[0] || undefined,
    tags: post.tags?.length ? post.tags : undefined,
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
  const faqItems = extractFaqItems(post.content);
  const faqJsonLd = faqItems.length ? buildFaqJsonLd([{ items: faqItems }]) : null;
  const categories = post.categories || [];
  const tags = post.tags || [];

  return (
    <div className="min-h-screen bg-[#fffaf1] pb-10">
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}

      <div className="container-page pt-5 md:pt-7">
        <nav
          className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-brand-ink/50"
          aria-label="Miga de pan"
        >
          <Link href="/" className="transition hover:text-brand-orange-ink">
            Inicio
          </Link>
          <span aria-hidden="true" className="text-brand-ink/25">/</span>
          <Link href="/blog" className="transition hover:text-brand-orange-ink">
            Blog
          </Link>
          <span aria-hidden="true" className="text-brand-ink/25">/</span>
          <span className="line-clamp-1 max-w-[220px] text-brand-ink/75 sm:max-w-md">{post.title}</span>
        </nav>

        <article className="mt-5">
          <header className="mx-auto max-w-4xl text-center">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {categories.slice(0, 3).map((category) => (
                <Link
                  key={category}
                  href={`/blog?categoria=${encodeURIComponent(category)}`}
                  className="rounded-full bg-brand-orange/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-brand-orange-ink transition hover:bg-brand-orange/25"
                >
                  {category}
                </Link>
              ))}
            </div>
            <h1 className="mt-4 text-3xl font-black leading-[1.08] text-balance text-brand-ink sm:text-4xl lg:text-5xl">
              {post.title}
            </h1>
            {post.excerpt ? (
              <p className="mx-auto mt-4 max-w-3xl text-base font-medium leading-7 text-brand-ink/65 sm:text-lg sm:leading-8">
                {post.excerpt}
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-bold text-brand-ink/50">
              <span>{formatDate(post.publishedAt)}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readingMinutes || 3} min de lectura</span>
              <span aria-hidden="true">·</span>
              <span>Por {post.author || 'Equipo Poroto'}</span>
            </div>
          </header>

          {post.coverImage?.url ? (
            <div className="relative mx-auto mt-7 max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-brand-cream shadow-lift">
              <div className="aspect-[16/9] w-full">
                <img
                  src={optimizedImageUrl(post.coverImage.url, 1400)}
                  srcSet={optimizedImageSrcSet(post.coverImage.url, [640, 960, 1400])}
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  alt={post.coverImage.alt || post.title}
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ) : null}

          <div className="mx-auto mt-8 max-w-5xl sm:mt-10">
            <div className="rounded-[2rem] border border-brand-ink/5 bg-white p-5 shadow-soft sm:p-7 lg:p-9">
              <BlogArticleContent html={post.content} />
            </div>
          </div>

          <div className="mx-auto mt-6 max-w-5xl">
            <div className="flex flex-col gap-5 rounded-[1.6rem] border border-brand-ink/5 bg-white p-5 shadow-soft sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                {tags.length ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-ink/45">
                      Temas
                    </span>
                    {tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/blog?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-brand-ink/10 bg-brand-cream/60 px-3 py-1 text-[11px] font-bold text-brand-ink/70 transition hover:border-brand-orange hover:text-brand-orange-ink"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-brand-ink/55">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-sun/70 text-sm font-black text-brand-ink">
                    🐾
                  </span>
                  <span>
                    Publicado por <strong className="font-extrabold text-brand-ink">{post.author || 'Equipo Poroto Petshop'}</strong>
                    {' '}· Contenido informativo, no reemplaza la consulta veterinaria.
                  </span>
                </div>
              </div>
              <ShareLinks siteUrl={SITE_URL} title={post.title} />
            </div>
          </div>
        </article>

        <div className="mx-auto mt-7 max-w-5xl">
          <SubscriptionPromo context="article" variant="compact" />
        </div>

        {related?.length ? (
          <section className="mx-auto mt-10 max-w-5xl" aria-labelledby="related-posts-title">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
                  Seguí leyendo
                </p>
                <h2 id="related-posts-title" className="mt-1 text-2xl font-black text-brand-ink">
                  Más notas del diario
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink"
              >
                Ver todas las notas →
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-brand-ink/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <Link href={`/blog/${item.slug}`} className="block aspect-[16/9] overflow-hidden bg-brand-cream">
                    {item.coverImage?.url ? (
                      <img
                        src={optimizedImageUrl(item.coverImage.url, 700)}
                        srcSet={optimizedImageSrcSet(item.coverImage.url, [400, 700])}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        alt={item.coverImage.alt || item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-4xl">🐾</span>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-bold text-brand-ink/50">
                      {formatDate(item.publishedAt)}
                      {item.readingMinutes ? ` · ${item.readingMinutes} min` : ''}
                    </p>
                    <h3 className="mt-1.5 text-base font-black leading-snug text-brand-ink">
                      <Link href={`/blog/${item.slug}`} className="transition hover:text-brand-orange-ink">
                        {item.title}
                      </Link>
                    </h3>
                    {item.excerpt ? (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-brand-ink/60">
                        {item.excerpt}
                      </p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
