'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import Spinner from '@/components/ui/spinner';
import {
  normalizeOrderNumber,
  saveOrderVerification,
} from '@/lib/order-tracking';

function ArrowIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export default function TrackingLookupForm({
  variant = 'page',
  initialOrderNumber = '',
  className = '',
}) {
  const router = useRouter();
  const id = useId();
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber || '');
  const [verification, setVerification] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isHome = variant === 'home';

  const handleSubmit = (event) => {
    event.preventDefault();
    const number = normalizeOrderNumber(orderNumber);
    const cleanVerification = verification.trim();
    if (!number) {
      setError('Ingresá tu número de pedido.');
      return;
    }
    if (!cleanVerification) {
      setError('Ingresá el email, teléfono o DNI con el que hiciste la compra.');
      return;
    }
    setError('');
    setSubmitting(true);
    saveOrderVerification(number, cleanVerification);
    router.push(`/seguimiento/${encodeURIComponent(number)}`);
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-3 ${className}`} noValidate>
      <div>
        <label
          htmlFor={`${id}-order`}
          className={isHome ? 'mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-brand-ink/70' : 'field-label'}
        >
          Número de pedido
        </label>
        <input
          id={`${id}-order`}
          value={orderNumber}
          onChange={(event) => {
            setOrderNumber(event.target.value);
            if (error) setError('');
          }}
          placeholder="PP-20261219-1234"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={`field-input font-bold uppercase placeholder:font-normal placeholder:normal-case ${isHome ? 'border-brand-ink/15 bg-brand-cream/40' : ''}`}
        />
      </div>

      <div>
        <label
          htmlFor={`${id}-verification`}
          className={isHome ? 'mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-brand-ink/70' : 'field-label'}
        >
          Email, teléfono o DNI
        </label>
        <input
          id={`${id}-verification`}
          value={verification}
          onChange={(event) => {
            setVerification(event.target.value);
            if (error) setError('');
          }}
          placeholder="El que usaste al comprar"
          autoComplete="off"
          spellCheck={false}
          className={`field-input ${isHome ? 'border-brand-ink/15 bg-brand-cream/40' : ''}`}
        />
        <p className={`mt-1.5 leading-5 text-muted ${isHome ? 'text-[11px]' : 'text-xs'}`}>
          Sin registro. Lo usamos solo para verificar que el pedido es tuyo.
        </p>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-error/25 bg-error/5 px-3 py-2 text-xs font-semibold text-error">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting ? (
          <>
            <Spinner className="h-4 w-4" />
            Buscando pedido...
          </>
        ) : (
          <>
            Seguir mi pedido
            <ArrowIcon />
          </>
        )}
      </button>
    </form>
  );
}
