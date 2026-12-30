'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { trackViewCart } from '@/lib/analytics';
import { cartSubtotal, itemSubtotal, useCartStore } from '@/lib/cart-store';
import { formatCurrency, formatNumber } from '@/lib/format';
import { optimizedImageUrl } from '@/lib/images';

export default function CartView() {
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const setKg = useCartStore((state) => state.setKg);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);
  const [mounted, setMounted] = useState(false);
  const trackedCartRef = useRef(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!mounted || trackedCartRef.current || !items.length) return;
    trackedCartRef.current = true;
    trackViewCart(items);
  }, [mounted, items]);

  if (!mounted) return <div className="surface-card h-40 animate-pulse" />;

  if (items.length === 0) {
    return (
      <div className="surface-card p-10 text-center">
        <p className="text-4xl">🛒</p>
        <h2 className="mt-3 text-xl font-extrabold">Tu carrito está vacío</h2>
        <p className="mt-2 text-sm text-muted">Sumá productos y volvé cuando quieras.</p>
        <Link href="/productos" className="btn-primary mt-6">Ver productos</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {items.map((item) => (
          <article key={item.key} className="surface-card flex gap-4 p-4">
            <Link href={`/producto/${item.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-base bg-surface">
              {item.image ? (
                <img src={optimizedImageUrl(item.image, 200)} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center text-2xl">🐾</span>
              )}
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/producto/${item.slug}`} className="font-bold hover:text-primary-ink">{item.name}</Link>
              <p className="mt-1 text-xs text-muted">
                {item.type === 'bulk' ? `${formatCurrency(item.pricePerKg)} /kg` : formatCurrency(item.unitPrice)}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {item.type === 'bulk' ? (
                  <>
                    <button type="button" className="btn-outline px-3 py-1.5" onClick={() => setKg(item.key, item.kg - 0.5)}>−</button>
                    <input
                      type="number"
                      min="0.1"
                      step="0.5"
                      value={item.kg}
                      onChange={(event) => setKg(item.key, Number(event.target.value))}
                      className="field-input w-24 py-1.5 text-center"
                      aria-label={`Kilos de ${item.name}`}
                    />
                    <span className="text-xs text-muted">kg</span>
                    <button type="button" className="btn-outline px-3 py-1.5" onClick={() => setKg(item.key, item.kg + 0.5)}>+</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn-outline px-3 py-1.5" onClick={() => setQuantity(item.key, item.quantity - 1)}>−</button>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(event) => setQuantity(item.key, Number(event.target.value))}
                      className="field-input w-20 py-1.5 text-center"
                      aria-label={`Cantidad de ${item.name}`}
                    />
                    <button type="button" className="btn-outline px-3 py-1.5" onClick={() => setQuantity(item.key, item.quantity + 1)}>+</button>
                  </>
                )}
                <button type="button" onClick={() => remove(item.key)} className="ml-auto text-xs font-semibold text-muted underline-offset-4 hover:text-error hover:underline">
                  Quitar
                </button>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-extrabold">{formatCurrency(itemSubtotal(item))}</p>
              {item.type === 'bulk' ? <p className="text-xs text-muted">{formatNumber(item.kg)} kg</p> : null}
            </div>
          </article>
        ))}
        <button type="button" onClick={clear} className="text-xs font-semibold text-muted underline-offset-4 hover:text-error hover:underline">
          Vaciar carrito
        </button>
      </div>

      <aside className="surface-card h-fit p-5">
        <h2 className="text-lg font-extrabold">Resumen</h2>
        <div className="mt-4 flex justify-between text-sm">
          <span className="text-muted">Subtotal</span>
          <strong>{formatCurrency(cartSubtotal(items))}</strong>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted">
          El costo de envío y los descuentos se calculan en el checkout.
        </p>
        <Link href="/checkout" className="btn-primary mt-5 w-full">Continuar compra</Link>
        <Link href="/productos" className="btn-outline mt-2 w-full">Seguir comprando</Link>
      </aside>
    </div>
  );
}
