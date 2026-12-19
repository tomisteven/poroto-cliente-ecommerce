'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { itemSubtotal, useCartStore } from '@/lib/cart-store';
import { formatCurrency, formatNumber } from '@/lib/format';
import { optimizedImageUrl } from '@/lib/images';

function BagIcon({ className = 'h-5 w-5' }) {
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

function CheckIcon({ className = 'h-3 w-3' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function CloseIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export default function CartToast() {
  const lastAdded = useCartStore((state) => state.lastAdded);
  const clearLastAdded = useCartStore((state) => state.clearLastAdded);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!lastAdded) return undefined;
    setToast(lastAdded);
    const timer = window.setTimeout(() => {
      setToast(null);
      clearLastAdded();
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [lastAdded, clearLastAdded]);

  if (!toast) return null;

  const detail =
    toast.type === 'bulk'
      ? `${formatNumber(toast.kg, { maximumFractionDigits: 3 })} kg · ${formatCurrency(itemSubtotal(toast))}`
      : `${toast.quantity} ${toast.quantity === 1 ? 'unidad' : 'unidades'} · ${formatCurrency(itemSubtotal(toast))}`;

  const dismiss = () => {
    setToast(null);
    clearLastAdded();
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-3 bottom-24 z-[90] flex justify-center sm:inset-x-auto sm:bottom-6 sm:right-6 sm:justify-end"
      aria-live="polite"
      aria-atomic="true"
    >
      <div
        role="status"
        className="pointer-events-auto flex w-full max-w-md animate-fade-up items-center gap-3 rounded-[1.35rem] border border-brand-ink/10 bg-white p-3 shadow-lift ring-1 ring-black/5 sm:w-[392px]"
      >
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-brand-ink/5 bg-brand-cream text-brand-orange-ink">
          <BagIcon />
          {toast.image ? (
            <Image
              src={optimizedImageUrl(toast.image, 120)}
              alt=""
              width={56}
              height={56}
              unoptimized
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
          <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-teal text-white shadow-sm ring-2 ring-white">
            <CheckIcon />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-teal-ink">
            Agregado al carrito
          </p>
          <p className="mt-0.5 line-clamp-2 text-sm font-extrabold leading-5 text-brand-ink">
            {toast.name}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-muted">{detail}</p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <button
            type="button"
            onClick={dismiss}
            aria-label="Cerrar notificación"
            className="flex h-7 w-7 items-center justify-center rounded-full text-brand-ink/45 transition hover:bg-brand-cream hover:text-brand-ink"
          >
            <CloseIcon />
          </button>
          <Link
            href="/carrito"
            onClick={dismiss}
            className="inline-flex h-8 items-center rounded-full bg-brand-ink px-3.5 text-[11px] font-extrabold text-white transition hover:bg-brand-ink/90"
          >
            Ver carrito
          </Link>
        </div>
      </div>
    </div>
  );
}
