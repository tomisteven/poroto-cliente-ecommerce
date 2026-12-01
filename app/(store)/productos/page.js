import Link from 'next/link';
import ProductFilters from '@/components/store/product-filters';
import ProductGrid from '@/components/store/product-grid';
import Pagination from '@/components/store/pagination';
import { getStoreBrands, getStoreCategories, getStoreProducts } from '@/lib/storefront';

export const metadata = {
  title: 'Productos',
  description: 'Alimento balanceado, accesorios y más para perros y gatos.',
};

function flattenCategories(categories, depth = 0) {
  return categories.flatMap((category) => [
    { ...category, depth },
    ...flattenCategories(category.children || [], depth + 1),
  ]);
}

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const query = Object.fromEntries(
    Object.entries(params || {}).filter(([, value]) => value !== undefined && value !== '')
  );

  const [products, categories, brands] = await Promise.all([
    getStoreProducts(query),
    getStoreCategories(),
    getStoreBrands(),
  ]);

  const flatCategories = flattenCategories(categories?.items || []);

  return (
    <div className="container-page py-10">
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Catálogo</p>
        <h1 className="mt-1 text-3xl font-extrabold">Todos los productos</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Filtrá por especie, edad, marca o formato. También podés comprar alimento fraccionado por kilo.
        </p>
      </header>

      <section className="mb-6 overflow-hidden rounded-card border-2 border-primary/35 bg-primary/10 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              Club de reposición
            </p>
            <h2 className="mt-1 text-lg font-extrabold">
              Recibí alimento, piedras y snacks sin volver a pedir
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
              Planes Esencial, Completo Gato, Completo Perro y Multi-mascota. Elegí la frecuencia:
              cada 1, 2, 4, 6 u 8 semanas.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/suscripcion/personalizada" className="btn-primary">
              Armar a gusto
            </Link>
            <Link href="/suscripcion" className="btn-outline">
              Ver planes
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside>
          <ProductFilters categories={flatCategories} brands={brands?.items || []} />
        </aside>
        <div>
          <div className="mb-3 flex items-center justify-between text-sm text-muted">
            <span>{products?.pagination?.total || 0} productos</span>
          </div>
          <ProductGrid products={products?.items || []} />
          <Pagination pagination={products?.pagination} params={query} />
        </div>
      </div>
    </div>
  );
}
