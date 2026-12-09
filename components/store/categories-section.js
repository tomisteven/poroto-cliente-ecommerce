import Link from 'next/link';

const CATEGORY_PALETTES = [
  {
    bg: 'from-brand-sun via-brand-orange to-brand-coral',
    text: 'text-brand-ink',
    chip: 'bg-white/55 text-brand-ink',
    arrow: 'bg-brand-ink text-white',
    number: 'text-white/20',
  },
  {
    bg: 'from-brand-teal via-brand-teal to-brand-sky',
    text: 'text-white',
    chip: 'bg-white/20 text-white',
    arrow: 'bg-white text-brand-teal',
    number: 'text-white/20',
  },
  {
    bg: 'from-brand-purple via-brand-purple to-brand-coral',
    text: 'text-white',
    chip: 'bg-white/20 text-white',
    arrow: 'bg-brand-sun text-brand-ink',
    number: 'text-white/20',
  },
  {
    bg: 'from-brand-rose via-brand-rose to-brand-sun',
    text: 'text-brand-ink',
    chip: 'bg-white/60 text-brand-ink',
    arrow: 'bg-brand-coral text-white',
    number: 'text-brand-ink/15',
  },
  {
    bg: 'from-brand-sky via-brand-sky to-brand-teal',
    text: 'text-brand-ink',
    chip: 'bg-white/50 text-brand-ink',
    arrow: 'bg-brand-ink text-white',
    number: 'text-white/25',
  },
  {
    bg: 'from-brand-lilac via-brand-lilac to-brand-purple',
    text: 'text-brand-ink',
    chip: 'bg-white/60 text-brand-ink',
    arrow: 'bg-brand-purple text-white',
    number: 'text-brand-purple/15',
  },
];

function ArrowUpRightIcon({ className = 'h-4 w-4' }) {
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
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function CategoryCard({ category, index }) {
  const hasImage = Boolean(category.image?.url);
  const count = Number(category.productCount) || 0;
  const mark = category.name.slice(0, 2).toUpperCase();
  const palette = CATEGORY_PALETTES[index % CATEGORY_PALETTES.length];

  return (
    <Link
      href={`/${category.slug}`}
      aria-label={`Ver categoría ${category.name}`}
      className={`group relative flex aspect-[16/9] flex-col justify-end overflow-hidden rounded-[1.15rem] bg-gradient-to-br shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift ${palette.bg} ${palette.text}`}
    >
      {hasImage ? (
        <>
          <img
            src={category.image.url}
            alt={category.image.alt || category.name}
            className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/90 via-brand-ink/35 to-transparent" />
        </>
      ) : (
        <>
          <span
            className={`pointer-events-none absolute -right-1 top-0 select-none text-5xl font-black leading-none ${palette.number}`}
            aria-hidden="true"
          >
            {mark}
          </span>
          <span
            className="pointer-events-none absolute -bottom-7 -left-4 text-white/10"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-24 w-24">
              <circle cx="7" cy="8" r="1.7" />
              <circle cx="12" cy="6.5" r="1.7" />
              <circle cx="17" cy="8" r="1.7" />
              <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
            </svg>
          </span>
        </>
      )}

      <span
        className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold backdrop-blur-md sm:text-[10px] ${
          hasImage ? 'bg-white/80 text-brand-ink' : palette.chip
        }`}
      >
        {count} {count === 1 ? 'producto' : 'productos'}
      </span>

      <div className="relative flex items-end justify-between gap-2 p-2.5 sm:p-3">
        <h3
          className={`line-clamp-2 text-xs font-black leading-tight sm:text-sm ${
            hasImage ? 'text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]' : ''
          }`}
        >
          {category.name}
        </h3>
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full shadow-sm transition group-hover:rotate-6 sm:h-7 sm:w-7 ${
            hasImage ? 'bg-white text-brand-ink' : palette.arrow
          }`}
        >
          <ArrowUpRightIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </span>
      </div>
    </Link>
  );
}

export default function CategoriesSection({ section }) {
  const categories = section.data?.categories || [];
  if (!categories.length) return null;

  return (
    <section className="container-page py-10 md:py-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">
            Categorías
          </p>
          <h2 className="mt-2 text-2xl font-black text-balance text-brand-ink md:text-3xl">
            {section.content?.title || 'Encontrá lo que buscás'}
          </h2>
          {section.content?.text ? (
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
              {section.content.text}
            </p>
          ) : null}
        </div>
        <Link
          href="/productos"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink shadow-sm transition hover:border-brand-orange hover:text-brand-orange"
        >
          Ver todo el catálogo
          <ArrowUpRightIcon className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {categories.map((category, index) => (
          <CategoryCard key={category.id} category={category} index={index} />
        ))}
      </div>
    </section>
  );
}
