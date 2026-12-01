import ProductCard from './product-card';

export default function ProductGrid({ products = [] }) {
  if (!products.length) {
    return (
      <div className="surface-card p-10 text-center">
        <p className="text-3xl">🔎</p>
        <h2 className="mt-3 text-xl font-extrabold">No encontramos productos</h2>
        <p className="mt-2 text-sm text-muted">Probá cambiando los filtros o la búsqueda.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
