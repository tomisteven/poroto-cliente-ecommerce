import Link from 'next/link';
import { optimizedImageUrl } from '@/lib/images';

const MARQUEE_MIN_BRANDS = 3;
const MIN_ITEMS_PER_HALF = 14;

const BRAND_TONES = [
  { ring: 'group-hover:border-brand-orange', fallback: 'bg-brand-sun/20 text-brand-orange-ink' },
  { ring: 'group-hover:border-brand-teal', fallback: 'bg-brand-mint text-brand-teal-ink' },
  { ring: 'group-hover:border-brand-purple', fallback: 'bg-brand-lilac text-brand-purple-ink' },
  { ring: 'group-hover:border-brand-coral', fallback: 'bg-brand-rose text-brand-coral-ink' },
];

function BrandCircle({ brand, tabIndex, index = 0, link = true }) {
  const tone = BRAND_TONES[index % BRAND_TONES.length];
  const content = (
    <>
      <span
        className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-soft transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lift sm:h-24 sm:w-24 ${
          brand.logo?.url ? tone.ring : `border-transparent ${tone.fallback}`
        }`}
      >
        {brand.logo?.url ? (
          <img
            src={optimizedImageUrl(brand.logo.url, 160)}
            alt={brand.logo.alt || brand.name}
            className="max-h-full max-w-full object-contain p-3 transition duration-300 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="text-base font-black sm:text-lg">
            {brand.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </span>
      <span className="mt-2.5 line-clamp-2 text-xs font-extrabold leading-4 text-brand-ink transition group-hover:text-brand-orange-ink sm:text-sm">
        {brand.name}
      </span>
    </>
  );

  if (!link) {
    return (
      <div className="group flex flex-col items-center text-center" aria-hidden="true">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/marca/${brand.slug}`}
      aria-label={`Ver productos de ${brand.name}`}
      tabIndex={tabIndex}
      className="group flex flex-col items-center text-center"
    >
      {content}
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
    <section className="container-page py-8 md:py-10">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/60 p-4 shadow-soft backdrop-blur-sm sm:p-6 md:p-7">
        <span
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-sun/25 blur-3xl"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-brand-teal/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-teal-ink">Marcas</p>
            <h2 className="mt-2 text-2xl font-black text-balance text-brand-ink">
              {section.content?.title || 'Marcas que trabajamos'}
            </h2>
            {section.content?.text ? (
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{section.content.text}</p>
            ) : null}
          </div>
          <Link
            href="/productos"
            className="inline-flex w-fit items-center rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink shadow-sm transition hover:border-brand-teal hover:text-brand-teal-ink"
          >
            Ver productos
          </Link>
        </div>

        {useMarquee ? (
          <div className="brands-marquee relative mt-5 overflow-hidden" aria-label="Marcas que trabajamos">
            <div className="brands-marquee-track flex w-max">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  className="flex shrink-0 items-start gap-4 pr-4 sm:gap-5 sm:pr-5"
                  aria-hidden={copy === 1 ? 'true' : undefined}
                >
                  {half.map((brand, index) => (
                    <div key={`${copy}-${brand.id}-${index}`} className="w-24 shrink-0 sm:w-28">
                      <BrandCircle
                        brand={brand}
                        index={index}
                        tabIndex={copy === 1 ? -1 : undefined}
                        link={copy === 0}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative mt-5 flex flex-wrap items-start gap-x-4 gap-y-6">
            {brands.map((brand, index) => (
              <div key={brand.id} className="w-24 sm:w-28">
                <BrandCircle brand={brand} index={index} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
