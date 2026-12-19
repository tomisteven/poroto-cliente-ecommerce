'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cartCount, useCartStore } from '@/lib/cart-store';

function BagIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 8h12l-1 12H7L6 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  );
}

export default function CartLink() {
  const items = useCartStore((state) => state.items);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  const count = mounted ? cartCount(items) : 0;

  return (
    <Link
      href="/carrito"
      className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-ink/10 bg-background text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink"
      aria-label="Ir al carrito"
    >
      <BagIcon />
      <span className="sr-only">Ver carrito</span>
      {count > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-extrabold text-brand-ink">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
