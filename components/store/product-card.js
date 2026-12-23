import Link from 'next/link';
import { formatCurrency } from '@/lib/format';
import QuickAdd from './quick-add';
import ProductCardImage from './product-card-image';
import PriceUpdatedBadge from './price-updated-badge';

const SPECIES_LABELS = {
  perro: 'Perro',
  gato: 'Gato',
};

const STAGE_LABELS = {
  cachorro: 'Cachorro',
  adulto: 'Adulto',
  senior: 'Senior',
};

const SIZE_LABELS = {
  pequeno: 'Pequeño',
  mediano: 'Mediano',
  grande: 'Grande',
};

function formatWeight(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return '';
  return `${number.toLocaleString('es-AR', { maximumFractionDigits: 2 })} kg`;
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

export default function ProductCard({ product }) {
  const price = product.type === 'bulk' ? product.pricePerKg : product.effectivePrice;
  const discountPercent =
    product.onOffer && Number(product.price) > 0 && Number(price) < Number(product.price)
      ? Math.round(((Number(product.price) - Number(price)) / Number(product.price)) * 100)
      : 0;
  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const stock = Number(product.stock) || 0;
  const lowStock = product.inStock && stock > 0 && stock <= 5;

  const chips = [];
  if (product.type === 'bulk') {
    chips.push('Venta por kg');
  } else if (product.hasOptions) {
    chips.push(`${product.options.length} presentaciones`);
  } else if (product.weightKg > 0) {
    chips.push(formatWeight(product.weightKg));
  }
  if (SPECIES_LABELS[product.species]) chips.push(SPECIES_LABELS[product.species]);
  if (STAGE_LABELS[product.stage]) chips.push(STAGE_LABELS[product.stage]);
  if (SIZE_LABELS[product.breedSize]) chips.push(SIZE_LABELS[product.breedSize]);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-brand-ink/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden border-b border-brand-ink/5 bg-white">
        <ProductCardImage href={`/producto/${product.slug}`} images={images} name={product.name} />

        <div className="pointer-events-none absolute left-3 top-3 flex max-w-[85%] flex-col items-start gap-1.5">
          {product.onOffer ? (
            <span className="rounded-full bg-brand-coral-ink px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-glow">
              {discountPercent > 0 ? `Oferta -${discountPercent}%` : 'Oferta'}
            </span>
          ) : null}
          {product.type === 'bulk' ? (
            <span className="rounded-full bg-brand-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
              Por kg
            </span>
          ) : null}
        </div>

        {!product.inStock ? (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/90 text-sm font-bold uppercase tracking-wide text-brand-ink">
            Sin stock
          </span>
        ) : lowStock ? (
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-brand-sun px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-ink shadow-sm">
            Últimas {stock}
          </span>
        ) : (
          <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-brand-teal-ink shadow-sm backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
            Disponible
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-orange-ink">
            {product.brand?.name || 'Poroto Petshop'}
          </p>
          {product.category?.name ? (
            <span className="shrink-0 truncate rounded-full bg-brand-cream px-2 py-0.5 text-[10px] font-bold text-brand-ink/70">
              {product.category.name}
            </span>
          ) : null}
        </div>

        <Link
          href={`/producto/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-sm font-extrabold leading-5 text-brand-ink transition hover:text-brand-orange-ink"
        >
          {product.name}
        </Link>

        {product.shortDescription ? (
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
            {product.shortDescription}
          </p>
        ) : null}

        {chips.length ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {chips.slice(0, 4).map((chip, index) => (
              <span
                key={chip}
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  index % 3 === 0
                    ? 'bg-brand-mint text-brand-teal-ink'
                    : index % 3 === 1
                      ? 'bg-brand-lilac text-brand-purple-ink'
                      : 'bg-brand-cream text-brand-ink/70'
                }`}
              >
                {chip}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-auto pt-3">
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              {product.onOffer && Number(product.price) > Number(price) ? (
                <p className="text-[11px] text-muted line-through">{formatCurrency(product.price)}</p>
              ) : null}
              <p className="flex items-baseline gap-1 leading-none">
                {product.priceFrom ? (
                  <span className="text-[11px] font-bold text-muted">Desde</span>
                ) : null}
                <span className="text-lg font-black text-brand-ink">{formatCurrency(price)}</span>
                {product.type === 'bulk' ? (
                  <span className="text-[11px] font-bold text-muted">/kg</span>
                ) : null}
              </p>
              {product.type === 'unit' && product.saleByKg && product.pricePerKg ? (
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  También {formatCurrency(product.pricePerKg)} / kg
                </p>
              ) : null}
              <div className="mt-1.5 flex">
                <PriceUpdatedBadge variant="card" date={product.priceUpdatedDate} />
              </div>
            </div>

            {lowStock ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 pb-1 text-[10px] font-bold text-brand-coral-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" aria-hidden="true" />
                Últimas
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <QuickAdd product={product} className="flex-1 px-3 py-2.5 text-xs" />
            <Link
              href={`/producto/${product.slug}`}
              aria-label={`Ver detalle de ${product.name}`}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-ink/10 bg-white text-brand-ink transition hover:border-brand-teal-ink hover:bg-brand-teal-ink hover:text-white"
            >
              <ArrowIcon />
              <span className="sr-only">Ver detalle de {product.name}</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
