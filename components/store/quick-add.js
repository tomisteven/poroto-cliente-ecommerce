'use client';

import { useState } from 'react';
import { useCartStore } from '@/lib/cart-store';

export default function QuickAdd({ product, className = '' }) {
  const addUnit = useCartStore((state) => state.addUnit);
  const [added, setAdded] = useState(false);

  if (product.type === 'bulk' || product.hasOptions) {
    return (
      <a href={`/producto/${product.slug}`} className={`btn-outline ${className}`}>
        {product.type === 'bulk' ? 'Elegir kilos' : 'Elegir presentación'}
      </a>
    );
  }

  if (!product.inStock) {
    return (
      <span className={`btn-outline pointer-events-none opacity-60 ${className}`}>Sin stock</span>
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
