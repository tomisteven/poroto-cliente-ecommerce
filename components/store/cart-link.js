'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cartCount, useCartStore } from '@/lib/cart-store';

export default function CartLink() {
  const items = useCartStore((state) => state.items);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  const count = mounted ? cartCount(items) : 0;

  return (
    <Link href="/carrito" className="relative inline-flex h-10 w-10 items-center justify-center rounded-button border border-border bg-background text-lg transition hover:border-primary hover:text-primary" aria-label="Ir al carrito">
      <span aria-hidden="true">🛒</span>
      {count > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-extrabold text-primary-contrast">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
