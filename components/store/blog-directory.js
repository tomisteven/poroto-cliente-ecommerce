'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { formatDate } from '@/lib/format';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/images';

function SearchIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}

function ArrowIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function Cover({ post, sizes, priority = false }) {
  if (!post.coverImage?.url) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-sun via-brand-cream to-brand-mint text-5xl">
        🐾
      </div>
    );
  }
  return (
    <img
      src={optimizedImageUrl(post.coverImage.url, 1200)}
      srcSet={optimizedImageSrcSet(post.coverImage.url, [480, 800, 1200])}
      sizes={sizes}
      alt={post.coverImage.alt || post.title}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"
    />
  );
}

function PostMeta({ post }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold text-brand-ink/55">
      {post.categories?.[0] ? (
        <span className="rounded-full bg-brand-orange/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-brand-orange-ink">
          {post.categories[0]}
        </span>
      ) : null}
      <span>{formatDate(post.publishedAt)}</span>
      <span aria-hidden="true">·</span>
      <span>{post.readingMinutes || 3} min de lectura</span>
    </div>
  );
}

function FeaturedPost({ post }) {
  return (
    <article className="group relative overflow-hidden rounded-[2rem] border border-brand-ink/5 bg-brand-ink text-white shadow-lift">
      <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative z-10 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-sun px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-ink">
                Nota destacada
              </span>
              {post.categories?.[0] ? (
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white/90">
                  {post.categories[0]}
                </span>
              ) : null}
            </div>
            <h2 className="mt-4 text-2xl font-black leading-[1.12] text-balance sm:text-3xl lg:text-4xl">
              <Link href={`/blog/${post.slug}`} className="transition hover:text-brand-sun">
                {post.title}
              </Link>
            </h2>
            {post.excerpt ? (
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/72 sm:text-base sm:leading-7">
                {post.excerpt}
              </p>
            ) : null}
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold text-white/55">
              <span>{formatDate(post.publishedAt)}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readingMinutes || 3} min de lectura</span>
            </div>
            <Link
              href={`/blog/${post.slug}`}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-sm font-extrabold text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral"
            >
              Leer la nota
              <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <Link
          href={`/blog/${post.slug}`}
          className="block bg-brand-ink p-5 pt-0 lg:flex lg:items-center lg:p-7 lg:pl-0"
        >
          <span className="block aspect-[16/9] w-full overflow-hidden rounded-[1.5rem] border border-white/10 shadow-2xl">
            <Cover
              post={post}
              sizes="(max-width: 1024px) 100vw, 48vw"
              priority
            />
          </span>
        </Link>
      </div>
    </article>
  );
}

function PostCard({ post }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-brand-ink/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-brand-cream">
        <Cover post={post} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <PostMeta post={post} />
        <h3 className="mt-2.5 text-lg font-black leading-snug text-brand-ink">
          <Link href={`/blog/${post.slug}`} className="transition hover:text-brand-orange-ink">
            {post.title}
          </Link>
        </h3>
        {post.excerpt ? (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-brand-ink/65">{post.excerpt}</p>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {(post.tags || []).slice(0, 2).map((tag) => (
              <Link
                key={tag}
                href={`/blog?q=${encodeURIComponent(tag)}`}
                rel="nofollow"
                className="rounded-full bg-brand-cream px-2.5 py-1 text-[10px] font-bold text-brand-ink/60 transition hover:bg-brand-orange/15 hover:text-brand-orange-ink"
              >
                #{tag}
              </Link>
            ))}
          </div>
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-extrabold text-brand-orange-ink transition group-hover:gap-2.5"
          >
            Leer
            <ArrowIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function BlogDirectory({
  posts = [],
  facets = { total: 0, categories: [], tags: [] },
  pagination = null,
  initialSearch = '',
  initialCategory = '',
  total = 0,
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    setQuery(initialSearch);
    setCategory(initialCategory);
    setNavigating(false);
  }, [initialSearch, initialCategory, posts]);

  const buildUrl = (nextSearch, nextCategory, page = 1) => {
    const params = new URLSearchParams();
    const cleanSearch = String(nextSearch || '').trim();
    if (cleanSearch) params.set('q', cleanSearch);
    if (nextCategory) params.set('categoria', nextCategory);
    if (page > 1) params.set('page', String(page));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : '/blog';
  };

  const go = (nextSearch, nextCategory) => {
    const target = buildUrl(nextSearch, nextCategory);
    const current = buildUrl(initialSearch, initialCategory, pagination?.page || 1);
    if (target === current) {
      setNavigating(false);
      return;
    }
    setNavigating(true);
    router.replace(target, { scroll: false });
  };

  const submitSearch = (event) => {
    event.preventDefault();
    go(query, category);
  };

  const selectCategory = (nextCategory) => {
    setCategory(nextCategory);
    go(query, nextCategory);
  };

  const clearFilters = () => {
    setQuery('');
    setCategory('');
    go('', '');
  };

  const hasFilters = Boolean(initialSearch || initialCategory);
  const filteredCount = total || posts.length;
  const [featured, ...rest] = posts;
  const currentPage = pagination?.page || 1;

  return (
    <section className="container-page relative z-10 -mt-7 pb-4 md:-mt-9">
      <div className="rounded-[2rem] border border-brand-ink/5 bg-white p-4 shadow-lift sm:p-6">
        <form onSubmit={submitSearch} className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-ink/40">
              <SearchIcon className="h-4 w-4" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por tema, palabra clave, categoría o etiqueta..."
              aria-label="Buscar en todas las entradas del blog"
              className="field-input border-brand-ink/10 bg-brand-cream/40 py-3 pl-11 pr-4 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1 px-6 py-3 text-sm lg:flex-none">
              Buscar
            </button>
            {hasFilters || query || category ? (
              <button
                type="button"
                onClick={clearFilters}
                className="btn-outline px-4 py-3 text-sm"
              >
                Limpiar
              </button>
            ) : null}
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-ink/45">
            Categorías
          </span>
          <button
            type="button"
            onClick={() => selectCategory('')}
            aria-pressed={!category}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${
              !category
                ? 'border-brand-ink bg-brand-ink text-white'
                : 'border-brand-ink/10 bg-white text-brand-ink/70 hover:border-brand-orange hover:text-brand-orange-ink'
            }`}
          >
            Todas
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${!category ? 'bg-white/15 text-white' : 'bg-brand-cream text-brand-ink/60'}`}>
              {facets.total ?? filteredCount}
            </span>
          </button>
          {(facets.categories || []).map((item) => {
            const active = category.toLowerCase() === item.name.toLowerCase();
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => selectCategory(item.name)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${
                  active
                    ? 'border-brand-orange bg-brand-orange text-white shadow-sm'
                    : 'border-brand-ink/10 bg-white text-brand-ink/70 hover:border-brand-orange hover:text-brand-orange-ink'
                }`}
              >
                {item.name}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-white/25 text-white' : 'bg-brand-cream text-brand-ink/60'}`}>
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brand-ink/5 pt-3 text-xs text-brand-ink/55">
          <p aria-live="polite">
            {hasFilters ? (
              <>
                <strong className="font-extrabold text-brand-ink">{filteredCount}</strong>{' '}
                {filteredCount === 1 ? 'resultado' : 'resultados'}
                {initialSearch ? (
                  <>
                    {' '}para <strong className="font-extrabold text-brand-ink">“{initialSearch}”</strong>
                  </>
                ) : null}
                {initialCategory ? (
                  <>
                    {' '}en <strong className="font-extrabold text-brand-ink">{initialCategory}</strong>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <strong className="font-extrabold text-brand-ink">{filteredCount}</strong>{' '}
                {filteredCount === 1 ? 'nota publicada' : 'notas publicadas'} · guías prácticas,
                datos útiles y curiosidades
              </>
            )}
          </p>
          {navigating ? (
            <span className="inline-flex items-center gap-1.5 font-bold text-brand-orange-ink" role="status">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-orange/30 border-t-brand-orange" aria-hidden="true" />
              Actualizando...
            </span>
          ) : null}
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="mt-8 rounded-[2rem] border border-brand-ink/5 bg-white p-10 text-center shadow-soft">
          <p className="text-4xl" aria-hidden="true">🔎</p>
          <h2 className="mt-3 text-xl font-black text-brand-ink">No encontramos notas con esa búsqueda</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-ink/60">
            Probá con otra palabra clave, elegí otra categoría o limpiá los filtros para ver todas
            las notas del blog.
          </p>
          <button type="button" onClick={clearFilters} className="btn-primary mt-5 px-5 py-2.5 text-sm">
            Ver todas las notas
          </button>
        </div>
      ) : (
        <div className="mt-7 space-y-6">
          {featured ? <FeaturedPost post={featured} /> : null}

          {rest.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : null}

          {pagination && pagination.pages > 1 ? (
            <nav className="flex flex-wrap items-center justify-center gap-2 pt-2" aria-label="Paginación del blog">
              {pagination.page > 1 ? (
                <Link
                  href={buildUrl(initialSearch, initialCategory, pagination.page - 1)}
                  className="btn-outline px-4 py-2 text-xs"
                >
                  Anterior
                </Link>
              ) : null}
              {Array.from({ length: pagination.pages }, (_, index) => index + 1).map((pageNumber) => (
                <Link
                  key={pageNumber}
                  href={buildUrl(initialSearch, initialCategory, pageNumber)}
                  aria-current={pageNumber === currentPage ? 'page' : undefined}
                  className={
                    pageNumber === currentPage
                      ? 'btn-primary px-4 py-2 text-xs'
                      : 'btn-outline px-4 py-2 text-xs'
                  }
                >
                  {pageNumber}
                </Link>
              ))}
              {pagination.page < pagination.pages ? (
                <Link
                  href={buildUrl(initialSearch, initialCategory, pagination.page + 1)}
                  className="btn-outline px-4 py-2 text-xs"
                >
                  Siguiente
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      )}
    </section>
  );
}
