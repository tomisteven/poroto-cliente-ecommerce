import ProductCard from './product-card';
import { getProductGridClasses, normalizeProductDisplay } from '@/lib/product-display';

export default function ProductGrid({ products = [], display }) {
  if (!products.length) {
    return (
      <div className="surface-card p-10 text-center">
        <p className="text-3xl">🔎</p>
        <h2 className="mt-3 text-xl font-extrabold">No encontramos productos</h2>
        <p className="mt-2 text-sm text-muted">Probá cambiando los filtros o la búsqueda.</p>
      </div>
    );
  }

  const productDisplay = normalizeProductDisplay(display);

  return (
    <div className={`grid ${getProductGridClasses(productDisplay)}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} model={productDisplay.cardModel} />
      ))}
    </div>
  );
}
