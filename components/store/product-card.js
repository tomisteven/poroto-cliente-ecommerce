import Link from 'next/link';
import { formatCurrency } from '@/lib/format';
import { normalizeProductDisplay } from '@/lib/product-display';
import { toCardProduct } from '@/lib/product-payload';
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

function buildCardData(product) {
  const price = product.type === 'bulk' ? product.pricePerKg : product.effectivePrice;
  const listPrice = Number(product.price) || 0;
  const currentPrice = Number(price) || 0;
  const showOffer = Boolean(product.onOffer);
  const discountPercent =
    showOffer && listPrice > 0 && currentPrice < listPrice
      ? Math.round(((listPrice - currentPrice) / listPrice) * 100)
      : 0;
  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const stock = Number(product.stock) || 0;
  const inStock = Boolean(product.inStock);
  const lowStock = inStock && stock > 0 && stock <= 5;

  const chips = [];
  if (product.type === 'bulk') {
    chips.push('Venta por kg');
  } else if (product.hasOptions) {
    chips.push(`${(product.options || []).length} presentaciones`);
  } else if (Number(product.weightKg) > 0) {
    chips.push(formatWeight(product.weightKg));
  }
  if (SPECIES_LABELS[product.species]) chips.push(SPECIES_LABELS[product.species]);
  if (STAGE_LABELS[product.stage]) chips.push(STAGE_LABELS[product.stage]);
  if (SIZE_LABELS[product.breedSize]) chips.push(SIZE_LABELS[product.breedSize]);

  return {
    price: currentPrice,
    listPrice,
    showOffer,
    discountPercent,
    images,
    stock,
    inStock,
    lowStock,
    chips,
    href: `/producto/${product.slug}`,
    brandName: product.brand?.name || 'Poroto Petshop',
    categoryName: product.category?.name || '',
  };
}

function ProductBadges({ product, data, tone = 'light' }) {
  const offerClasses =
    tone === 'premium'
      ? 'bg-brand-sun text-brand-ink'
      : tone === 'editorial'
        ? 'bg-brand-orange-ink text-white'
        : tone === 'minimal'
          ? 'bg-brand-coral-ink text-white'
          : 'bg-brand-coral-ink text-white shadow-glow';
  const bulkClasses =
    tone === 'light' ? 'bg-brand-ink text-white' : 'bg-white/95 text-brand-ink shadow-sm';

  if (!data.showOffer && product.type !== 'bulk') return null;

  return (
    <div className="product-card__badges pointer-events-none absolute left-2.5 top-2.5 z-10 flex max-w-[calc(100%-1.25rem)] flex-col items-start gap-1.5 sm:left-3 sm:top-3">
      {data.showOffer ? (
        <span
          className={`product-card__badge max-w-full truncate rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide sm:text-[11px] ${offerClasses}`}
        >
          {data.discountPercent > 0 ? `Oferta -${data.discountPercent}%` : 'Oferta'}
        </span>
      ) : null}
      {product.type === 'bulk' ? (
        <span
          className={`product-card__badge max-w-full truncate rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${bulkClasses}`}
        >
          Por kg
        </span>
      ) : null}
    </div>
  );
}

function AvailabilityBadge({ data, tone = 'light', showAvailable = true }) {
  if (!data.inStock) return null;
  if (!data.lowStock && !showAvailable) return null;

  if (data.lowStock) {
    return (
      <span className="product-card__availability product-card__badge pointer-events-none absolute right-2.5 top-2.5 z-10 rounded-full bg-brand-sun px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand-ink shadow-sm sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
        Últimas {data.stock}
      </span>
    );
  }

  return (
    <span className="product-card__availability product-card__badge pointer-events-none absolute right-2.5 top-2.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold text-brand-teal-ink shadow-sm backdrop-blur sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
      <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
      Disponible
    </span>
  );
}

function StockOverlay({ data }) {
  if (data.inStock) return null;
  return (
    <span className="product-card__stock-overlay absolute inset-0 z-20 flex items-center justify-center bg-white/90 px-2 text-center text-[10px] font-extrabold uppercase tracking-wide text-brand-ink backdrop-blur-[1px] sm:text-xs">
      Sin stock
    </span>
  );
}

function PriceBlock({ product, data, dark = false }) {
  const mutedClass = dark ? 'text-white/55' : 'text-muted';
  const priceClass = dark ? 'text-brand-sun' : 'text-brand-ink';

  return (
    <div className="min-w-0">
      {data.showOffer && data.listPrice > data.price ? (
        <p className={`text-[10px] font-semibold line-through sm:text-[11px] ${mutedClass}`}>
          {formatCurrency(data.listPrice)}
        </p>
      ) : null}
      <p className={`flex flex-wrap items-baseline gap-x-1 gap-y-0.5 leading-none ${priceClass}`}>
        {product.priceFrom ? (
          <span className={`text-[10px] font-bold sm:text-[11px] ${mutedClass}`}>Desde</span>
        ) : null}
        <span className="product-card__price text-[17px] font-black leading-none tracking-[-0.02em] sm:text-lg">
          {formatCurrency(data.price)}
        </span>
        {product.type === 'bulk' ? (
          <span className={`text-[10px] font-bold sm:text-[11px] ${mutedClass}`}>/kg</span>
        ) : null}
      </p>
      {product.type === 'unit' && product.saleByKg && product.pricePerKg ? (
        <p className={`product-card__meta mt-1 text-[10px] font-semibold sm:text-[11px] ${mutedClass}`}>
          También {formatCurrency(product.pricePerKg)} / kg
        </p>
      ) : null}
    </div>
  );
}

function PriceBadge({ product, dark = false }) {
  return (
    <div className="product-card__price-updated mt-1.5 flex">
      <PriceUpdatedBadge
        variant="card"
        date={product.priceUpdatedDate}
        className={dark ? '!bg-white/10 !text-brand-mint' : ''}
      />
    </div>
  );
}

function ProductChips({ chips, dark = false }) {
  if (!chips.length) return null;
  return (
    <div className="product-card__chips mt-2 flex flex-wrap gap-1">
      {chips.slice(0, 4).map((chip, index) => (
        <span
          key={chip}
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
            dark
              ? 'bg-white/10 text-white/75'
              : index % 3 === 0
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
  );
}

function DetailButton({ href, name, dark = false }) {
  return (
    <Link
      href={href}
      aria-label={`Ver detalle de ${name}`}
      className={`product-card__detail relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
        dark
          ? 'border-white/15 bg-white/5 text-white hover:border-brand-sun hover:bg-brand-sun hover:text-brand-ink'
          : 'border-brand-ink/10 bg-white text-brand-ink hover:border-brand-teal-ink hover:bg-brand-teal-ink hover:text-white'
      }`}
    >
      <ArrowIcon />
      <span className="sr-only">Ver detalle de {name}</span>
    </Link>
  );
}

function ClassicCard({ product, data }) {
  return (
    <article
      data-product-card
      data-model="classic"
      className="product-card group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-brand-ink/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="product-card__image relative aspect-square overflow-hidden border-b border-brand-ink/5 bg-white">
        <ProductCardImage href={data.href} images={data.images} name={product.name} />
        <ProductBadges product={product} data={data} tone="light" />
        <AvailabilityBadge data={data} />
        <StockOverlay data={data} />
      </div>

      <div className="product-card__body flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="product-card__brand truncate text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-orange-ink">
            {data.brandName}
          </p>
          {data.categoryName ? (
            <span className="product-card__category shrink-0 truncate rounded-full bg-brand-cream px-2 py-0.5 text-[10px] font-bold text-brand-ink/70">
              {data.categoryName}
            </span>
          ) : null}
        </div>

        <Link
          href={data.href}
          className="product-card__title mt-1.5 line-clamp-2 text-sm font-extrabold leading-5 text-brand-ink transition hover:text-brand-orange-ink sm:text-[15px]"
        >
          {product.name}
        </Link>

        {product.shortDescription ? (
          <p className="product-card__description mt-1 line-clamp-2 text-xs leading-5 text-muted">
            {product.shortDescription}
          </p>
        ) : null}

        <ProductChips chips={data.chips} />

        <div className="mt-auto pt-3">
          <PriceBlock product={product} data={data} />
          <PriceBadge product={product} />
          <div className="product-card__actions mt-3 flex items-center gap-2">
            <QuickAdd product={product} className="product-card__add flex-1 px-3 py-2.5 text-xs" />
            <DetailButton href={data.href} name={product.name} />
          </div>
        </div>
      </div>
    </article>
  );
}

function MinimalCard({ product, data }) {
  return (
    <article
      data-product-card
      data-model="minimal"
      className="product-card group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-brand-ink/10 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-brand-ink/20 hover:shadow-soft"
    >
      <div className="product-card__image product-card__media relative m-2.5 mb-0 aspect-square overflow-hidden rounded-[1rem] bg-brand-cream/60">
        <ProductCardImage href={data.href} images={data.images} name={product.name} />
        <ProductBadges product={product} data={data} tone="minimal" />
        <AvailabilityBadge data={data} showAvailable={false} />
        <StockOverlay data={data} />
      </div>

      <div className="product-card__body flex flex-1 flex-col px-3.5 pb-3.5 pt-3 sm:px-4 sm:pb-4">
        <p className="product-card__brand truncate text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
          {data.brandName}
        </p>
        <Link
          href={data.href}
          className="product-card__title mt-1 line-clamp-2 text-sm font-extrabold leading-5 text-brand-ink transition group-hover:text-brand-orange-ink"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3">
          <PriceBlock product={product} data={data} />
          <PriceBadge product={product} />
          <div className="product-card__actions mt-3 flex items-center gap-2">
            <QuickAdd product={product} className="product-card__add flex-1 px-3 py-2 text-xs" />
            <DetailButton href={data.href} name={product.name} />
          </div>
        </div>
      </div>
    </article>
  );
}

function PremiumCard({ product, data }) {
  return (
    <article
      data-product-card
      data-model="premium"
      className="product-card group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-white/10 bg-brand-ink text-white shadow-lift transition duration-300 hover:-translate-y-1 hover:border-brand-sun/50"
    >
      <span
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-orange/25 blur-2xl"
        aria-hidden="true"
      />
      <div className="product-card__media-wrap relative p-2.5 pb-0">
        <div className="product-card__image relative aspect-square overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-white via-brand-cream to-brand-rose/50">
          <ProductCardImage href={data.href} images={data.images} name={product.name} />
          <ProductBadges product={product} data={data} tone="premium" />
          <AvailabilityBadge data={data} tone="premium" />
          <StockOverlay data={data} />
        </div>
      </div>

      <div className="product-card__body relative flex flex-1 flex-col p-4 pt-3.5 sm:p-5 sm:pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="product-card__brand truncate text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-sun">
            {data.brandName}
          </p>
          {data.categoryName ? (
            <span className="product-card__category shrink-0 truncate rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-white/65">
              {data.categoryName}
            </span>
          ) : null}
        </div>

        <Link
          href={data.href}
          className="product-card__title mt-1.5 line-clamp-2 text-sm font-extrabold leading-5 text-white transition group-hover:text-brand-sun sm:text-[15px]"
        >
          {product.name}
        </Link>

        {product.shortDescription ? (
          <p className="product-card__description mt-1 line-clamp-2 text-xs leading-5 text-white/60">
            {product.shortDescription}
          </p>
        ) : null}

        <ProductChips chips={data.chips} dark />

        <div className="mt-auto pt-3">
          <PriceBlock product={product} data={data} dark />
          <PriceBadge product={product} dark />
          <div className="product-card__actions mt-3 flex items-center gap-2">
            <QuickAdd
              product={product}
              className="product-card__add flex-1 !bg-brand-sun px-3 py-2.5 text-xs !text-brand-ink hover:!brightness-95"
            />
            <DetailButton href={data.href} name={product.name} dark />
          </div>
        </div>
      </div>
    </article>
  );
}

function EditorialCard({ product, data }) {
  return (
    <article
      data-product-card
      data-model="editorial"
      className="product-card group relative flex h-full flex-col overflow-hidden rounded-[1.65rem] border border-brand-ink/5 bg-gradient-to-b from-brand-cream via-white to-white p-2 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="product-card__image relative aspect-square overflow-hidden rounded-[1.3rem] bg-white">
        <ProductCardImage href={data.href} images={data.images} name={product.name} />
        <ProductBadges product={product} data={data} tone="editorial" />
        <AvailabilityBadge data={data} />
        <StockOverlay data={data} />
      </div>

      <div className="product-card__body relative z-10 mx-1 -mt-5 flex flex-1 flex-col rounded-[1.25rem] border border-white/80 bg-white/95 p-3.5 shadow-soft backdrop-blur-sm sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="product-card__brand truncate text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-orange-ink">
            {data.brandName}
          </p>
          {data.categoryName ? (
            <span className="product-card__category shrink-0 truncate text-[10px] font-bold text-muted">
              {data.categoryName}
            </span>
          ) : null}
        </div>

        <Link
          href={data.href}
          className="product-card__title mt-1.5 line-clamp-2 text-sm font-extrabold leading-5 text-brand-ink transition group-hover:text-brand-orange-ink sm:text-[15px]"
        >
          {product.name}
        </Link>

        {product.shortDescription ? (
          <p className="product-card__description mt-1 line-clamp-2 text-xs leading-5 text-muted">
            {product.shortDescription}
          </p>
        ) : null}

        <ProductChips chips={data.chips} />

        <div className="mt-auto pt-3">
          <PriceBlock product={product} data={data} />
          <PriceBadge product={product} />
          <div className="product-card__actions mt-3 flex items-center gap-2">
            <QuickAdd product={product} className="product-card__add flex-1 px-3 py-2.5 text-xs" />
            <DetailButton href={data.href} name={product.name} />
          </div>
        </div>
      </div>
    </article>
  );
}

const CARD_MODELS = {
  classic: ClassicCard,
  minimal: MinimalCard,
  premium: PremiumCard,
  editorial: EditorialCard,
};

export default function ProductCard({ product, model = 'classic' }) {
  if (!product) return null;
  const { cardModel } = normalizeProductDisplay({ cardModel: model });
  const Card = CARD_MODELS[cardModel] || ClassicCard;
  // Se recorta antes de pasar el producto a QuickAdd (componente cliente) para
  // no enviar al navegador la descripción HTML ni el SEO del producto.
  const cardProduct = toCardProduct(product);
  const data = buildCardData(cardProduct);
  return <Card product={cardProduct} data={data} />;
}
