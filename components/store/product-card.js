import Link from 'next/link';
import { formatCurrency } from '@/lib/format';
import QuickAdd from './quick-add';
import ProductCardImage from './product-card-image';

export default function ProductCard({ product }) {
  const price = product.type === 'bulk' ? product.pricePerKg : product.effectivePrice;
  const discountPercent =
    product.onOffer && Number(product.price) > 0 && Number(price) < Number(product.price)
      ? Math.round(((Number(product.price) - Number(price)) / Number(product.price)) * 100)
      : 0;
  const images = product.images?.length ? product.images : product.image ? [product.image] : [];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-background shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-white">
        <ProductCardImage href={`/producto/${product.slug}`} images={images} name={product.name} />
        {product.onOffer ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
            {discountPercent > 0 ? `Oferta -${discountPercent}%` : 'Oferta'}
          </span>
        ) : null}
        {!product.inStock ? (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/70 text-sm font-bold uppercase tracking-wide text-muted">
            Sin stock
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        {product.brand?.name ? (
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted">{product.brand.name}</p>
        ) : null}
        <Link href={`/producto/${product.slug}`} className="mt-1 line-clamp-2 text-sm font-bold leading-5 hover:text-primary">
          {product.name}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{product.shortDescription}</p>

        <div className="mt-auto pt-2.5">
          {product.onOffer ? (
            <p className="text-xs text-muted line-through">{formatCurrency(product.price)}</p>
          ) : null}
          <p className="text-base font-extrabold text-text">
            {formatCurrency(price)}
            {product.type === 'bulk' ? <span className="text-xs font-semibold text-muted"> /kg</span> : null}
          </p>
          {product.type === 'unit' && product.saleByKg && product.pricePerKg ? (
            <p className="text-[11px] font-semibold text-muted">
              También {formatCurrency(product.pricePerKg)} / kg
            </p>
          ) : null}
          <QuickAdd product={product} className="mt-2.5 w-full px-3 py-2 text-xs" />
        </div>
      </div>
    </article>
  );
}
