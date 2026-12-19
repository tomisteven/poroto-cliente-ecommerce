import Link from 'next/link';
import JsonLd from '@/components/seo/json-ld';
import BlogDirectory from '@/components/store/blog-directory';
import SubscriptionPromo from '@/components/store/subscription-promo';
import {
  SITE_KEYWORDS,
  buildBlogJsonLd,
  buildBreadcrumbJsonLd,
  buildMetadata,
  uniqueKeywords,
} from '@/lib/seo';
import { getStorePosts } from '@/lib/storefront';

export async function generateMetadata({ searchParams }) {
  const params = (await searchParams) || {};
  const hasFilters = ['q', 'search', 'categoria', 'category', 'page'].some((key) => {
    const value = params[key];
    return value !== undefined && value !== null && value !== '';
  });
  return buildMetadata({
    title: 'Blog de mascotas: guías, datos y consejos para perros y gatos',
    description:
      'Guías visuales, estadísticas, curiosidades y consejos prácticos para cuidar y alimentar mejor a tu perro o gato. El diario de Poroto Petshop, petshop en Caballito, CABA.',
    path: '/blog',
    keywords: uniqueKeywords(
      SITE_KEYWORDS,
      'blog de mascotas',
      'consejos para perros y gatos',
      'cuidado de mascotas',
      'alimentación para mascotas',
      'datos curiosos de mascotas'
    ),
    robots: hasFilters ? { index: false, follow: true } : undefined,
  });
}

export default async function BlogPage({ searchParams }) {
  const rawParams = (await searchParams) || {};
  const search = String(rawParams.q || rawParams.search || '').trim();
  const category = String(rawParams.categoria || rawParams.category || '').trim();
  const page = Math.max(1, Number(rawParams.page) || 1);

  const posts = await getStorePosts({ search, category, page, limit: 12 });
  const items = posts?.items || [];
  const facets = posts?.facets || { total: items.length, categories: [], tags: [] };
  const totalResults = posts?.pagination?.total ?? items.length;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', url: '/' },
    { name: 'Blog', url: '/blog' },
  ]);
  const blogJsonLd = buildBlogJsonLd({
    name: 'El diario de Poroto Petshop',
    description:
      'Guías visuales, estadísticas, curiosidades y consejos prácticos para perros y gatos.',
    url: '/blog',
    posts: items,
  });

  return (
    <div className="min-h-screen bg-[#fffaf1] pb-10">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={blogJsonLd} />

      <section className="relative overflow-hidden bg-brand-ink text-white">
        <span
          className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-brand-sun/20 blur-3xl"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-brand-teal/25 blur-3xl"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute right-1/3 top-10 h-40 w-40 rounded-full bg-brand-coral/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-page relative py-10 md:py-14 lg:py-16">
          <nav
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold text-white/65 backdrop-blur"
            aria-label="Miga de pan"
          >
            <Link href="/" className="transition hover:text-brand-sun">
              Inicio
            </Link>
            <span aria-hidden="true" className="text-white/30">
              /
            </span>
            <span className="text-white/90">Blog</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-sun/25 bg-brand-sun/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-sun">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-sun opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-sun" />
                </span>
                El diario de Poroto
              </p>
              <h1 className="mt-4 max-w-3xl text-3xl font-black leading-[1.06] text-balance sm:text-4xl lg:text-5xl">
                Historias, datos y consejos para vivir mejor con tu mascota
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
                Guías prácticas, curiosidades y especiales visuales para perros y gatos.
                Explicado simple, con gráficos, ejemplos y consejos que podés aplicar hoy.
              </p>
            </div>

            <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.07] p-5 backdrop-blur-sm sm:p-6">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-sun">
                Cómo leer el diario
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-2 py-3">
                  <p className="text-2xl font-black text-brand-sun">{facets.total ?? totalResults}</p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-white/55">
                    Notas
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-2 py-3">
                  <p className="text-2xl font-black text-brand-sun">
                    {(facets.categories || []).length || 1}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-white/55">
                    Categorías
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-2 py-3">
                  <p className="text-2xl font-black text-brand-sun">100%</p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-white/55">
                    Práctico
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-5 text-white/60">
                Buscá por tema o filtrá por categoría. Cada nota está diseñada para leerla
                rápido, con datos visuales, ejemplos y consejos para el día a día.
              </p>
            </div>
          </div>
        </div>
      </section>

      <BlogDirectory
        posts={items}
        facets={facets}
        pagination={posts?.pagination || null}
        initialSearch={search}
        initialCategory={category}
        total={totalResults}
      />

      <div className="container-page pb-2 pt-4">
        <SubscriptionPromo context="blog" variant="compact" />
      </div>
    </div>
  );
}
