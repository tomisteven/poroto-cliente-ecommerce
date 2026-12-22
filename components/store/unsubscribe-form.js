'use client';

import Link from 'next/link';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import Spinner from '@/components/ui/spinner';

export default function UnsubscribeForm({ email = '', token = '' }) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const validLink = Boolean(email && token);

  const confirmUnsubscribe = async () => {
    if (!validLink || status === 'loading') return;
    setStatus('loading');
    setMessage('');
    try {
      const data = await apiFetch('/api/storefront/newsletter/unsubscribe', {
        method: 'POST',
        body: { email, token },
      });
      setStatus('done');
      setMessage(
        data?.alreadyUnsubscribed
          ? `El email ${data.email} ya estaba dado de baja.`
          : `Listo. Damos de baja ${data.email} de los emails de promociones y novedades.`
      );
    } catch (error) {
      setStatus('error');
      setMessage(error.message || 'No pudimos procesar la baja. Intentá de nuevo.');
    }
  };

  if (!validLink) {
    return (
      <div className="space-y-4">
        <p className="rounded-2xl border border-brand-coral/25 bg-brand-rose/60 px-4 py-3 text-sm leading-6 text-brand-coral-ink">
          El enlace de baja está incompleto o no es válido. Si querés dejar de recibir
          promociones, escribinos desde el email que usaste a{' '}
          <a className="font-bold underline" href="mailto:porotopetshop@gmail.com">
            porotopetshop@gmail.com
          </a>
          .
        </p>
        <Link href="/" className="btn-primary px-5 py-3 text-sm">
          Volver a la tienda
        </Link>
      </div>
    );
  }

  if (status === 'done') {
    return (
      <div className="space-y-4">
        <p className="rounded-2xl border border-brand-teal/25 bg-brand-mint px-4 py-3 text-sm font-semibold leading-6 text-brand-teal-ink">
          {message}
        </p>
        <p className="text-sm leading-6 text-muted">
          No vas a recibir más emails de promociones ni flyers en esa dirección. Si en algún
          momento querés volver a recibirlos, podés suscribirte de nuevo desde la tienda.
        </p>
        <Link href="/" className="btn-primary px-5 py-3 text-sm">
          Volver a la tienda
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-6 text-text">
        Vas a dar de baja <strong className="break-all font-extrabold">{email}</strong> de los
        emails de promociones, ofertas y novedades de Poroto Petshop.
      </p>
      {status === 'error' && message ? (
        <p
          role="alert"
          className="rounded-2xl border border-brand-coral/25 bg-brand-rose/60 px-4 py-3 text-sm font-semibold leading-6 text-brand-coral-ink"
        >
          {message}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={confirmUnsubscribe}
          disabled={status === 'loading'}
          className="btn-primary px-5 py-3 text-sm"
        >
          {status === 'loading' ? <Spinner className="h-4 w-4" /> : null}
          {status === 'loading' ? 'Procesando...' : 'Confirmar baja'}
        </button>
        <Link href="/" className="btn-outline px-5 py-3 text-sm">
          Cancelar
        </Link>
      </div>
    </div>
  );
}
