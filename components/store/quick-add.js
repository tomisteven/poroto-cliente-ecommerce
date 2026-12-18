'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useCartStore } from '@/lib/cart-store';

export default function QuickAdd({ product, className = '' }) {
  const addUnit = useCartStore((state) => state.addUnit);
  const [added, setAdded] = useState(false);

  if (product.type === 'bulk' || product.hasOptions) {
    return (
      <Link href={`/producto/${product.slug}`} className={`btn-outline relative ${className}`}>
        {product.type === 'bulk' ? 'Elegir kilos' : 'Elegir presentación'}
        <span className="sr-only"> de {product.name}</span>
      </Link>
    );
  }

  if (!product.inStock) {
    return (
      <span className={`btn-outline pointer-events-none border-border bg-surface text-muted ${className}`}>Sin stock</span>
    );
  }

  return (
    <button
      type="button"
      className={`btn-primary ${className}`}
      onClick={() => {
        addUnit(product, 1);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1200);
      }}
    >
      {added ? 'Agregado' : 'Agregar'}
    </button>
  );
}
