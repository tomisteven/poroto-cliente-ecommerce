import Link from 'next/link';

const MARQUEE_MIN_BRANDS = 3;
const MIN_ITEMS_PER_HALF = 14;

function BrandCircle({ brand, tabIndex }) {
  return (
    <Link
      href={`/marca/${brand.slug}`}
      aria-label={`Ver productos de ${brand.name}`}
      tabIndex={tabIndex}
      className="group flex flex-col items-center text-center"
    >
      <span
        className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border transition duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/60 group-hover:shadow-lg sm:h-24 sm:w-24 ${
          brand.logo?.url
            ? 'border-border bg-background p-3 shadow-card'
            : 'border-primary/20 bg-primary/10'
        }`}
      >
        {brand.logo?.url ? (
          <img
            src={brand.logo.url}
            alt={brand.logo.alt || brand.name}
            className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="text-base font-extrabold text-primary sm:text-lg">
            {brand.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </span>
      <span className="mt-2.5 line-clamp-2 text-xs font-extrabold leading-4 text-text transition group-hover:text-primary sm:text-sm">
        {brand.name}
      </span>
    </Link>
  );
}

export default function BrandsSection({ section }) {
  const brands = section.data?.brands || [];
  if (!brands.length) return null;

  const useMarquee = brands.length >= MARQUEE_MIN_BRANDS;
  const repeatCount = useMarquee
    ? Math.max(1, Math.ceil(MIN_ITEMS_PER_HALF / brands.length))
    : 1;
  const half = useMarquee
    ? Array.from({ length: repeatCount }, () => brands).flat()
    : brands;

  return (
    <section className="container-page py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Marcas</p>
          <h2 className="mt-1 text-2xl font-extrabold">
            {section.content?.title || 'Marcas que trabajamos'}
          </h2>
          {section.content?.text ? (
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{section.content.text}</p>
          ) : null}
        </div>
        <Link href="/productos" className="text-sm font-semibold text-primary hover:underline">
          Ver productos
        </Link>
      </div>

      {useMarquee ? (
        <div className="brands-marquee mt-6 overflow-hidden" aria-label="Marcas que trabajamos">
          <div className="brands-marquee-track flex w-max">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex shrink-0 items-start gap-4 pr-4 sm:gap-5 sm:pr-5"
                aria-hidden={copy === 1 ? 'true' : undefined}
              >
                {half.map((brand, index) => (
                  <div key={`${copy}-${brand.id}-${index}`} className="w-24 shrink-0 sm:w-28">
                    <BrandCircle brand={brand} tabIndex={copy === 1 ? -1 : undefined} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-start gap-x-4 gap-y-6">
          {brands.map((brand) => (
            <div key={brand.id} className="w-24 sm:w-28">
              <BrandCircle brand={brand} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
