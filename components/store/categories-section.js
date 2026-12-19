import Link from 'next/link';

const CATEGORY_TONES = [
  'bg-brand-sun/80 text-brand-ink',
  'bg-brand-mint text-brand-teal-ink',
  'bg-brand-lilac text-brand-purple-ink',
  'bg-brand-rose text-brand-coral-ink',
  'bg-brand-sky/30 text-brand-blue-ink',
  'bg-brand-cream text-brand-orange-ink',
];

function ArrowUpRightIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export default function CategoriesSection({ section }) {
  const categories = section.data?.categories || [];
  if (!categories.length) return null;

  return (
    <section className="container-page pb-8 pt-4 md:pb-10 md:pt-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
            Categorías
          </p>
          <h2 className="mt-1 text-xl font-black tracking-[-0.02em] text-brand-ink md:text-2xl">
            {section.content?.title || 'Encontrá lo que buscás'}
          </h2>
          {section.content?.text ? (
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted sm:text-sm">
              {section.content.text}
            </p>
          ) : null}
        </div>
        <Link
          href="/productos"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-ink/10 bg-white px-3.5 py-2 text-[11px] font-extrabold text-brand-ink shadow-sm transition hover:border-brand-orange hover:text-brand-orange-ink"
        >
          Ver todo el catálogo
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((category, index) => {
          const count = Number(category.productCount) || 0;
          const mark = category.name.slice(0, 2).toUpperCase();
          const tone = CATEGORY_TONES[index % CATEGORY_TONES.length];

          return (
            <Link
              key={category.id}
              href={`/${category.slug}`}
              className="group flex items-center justify-between gap-2 rounded-2xl border border-brand-ink/5 bg-white px-3 py-2.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-orange/30 hover:shadow-soft"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[10px] font-black tracking-wide ${tone}`}
                  aria-hidden="true"
                >
                  {mark}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-black uppercase leading-tight tracking-[0.02em] text-brand-ink sm:text-xs">
                    <span className="sr-only">Ver categoría: </span>
                    {category.name}
                  </span>
                  <span className="mt-0.5 block text-[10px] font-semibold text-brand-ink/70">
                    {count} {count === 1 ? 'producto' : 'productos'}
                  </span>
                </span>
              </span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-cream text-brand-ink transition group-hover:bg-brand-orange group-hover:text-white">
                <ArrowUpRightIcon className="h-3 w-3" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
