'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import Spinner from '@/components/ui/spinner';

export default function NewsletterForm({ buttonText = 'Suscribirme' }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="mt-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');
        try {
          const data = await apiFetch('/api/storefront/newsletter', {
            method: 'POST',
            body: { email },
          });
          setMessage(data.message);
          setEmail('');
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      }}
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="tu@email.com"
          className="field-input"
          aria-label="Email para newsletter"
        />
        <button
          type="submit"
          disabled={loading}
          className="btn shrink-0 bg-white text-primary-ink hover:brightness-95"
        >
          {loading ? <Spinner className="h-4 w-4" /> : null}
          {loading ? 'Enviando...' : buttonText}
        </button>
      </div>
      <div className="mt-2 min-h-5" aria-live="polite">
        {message ? <p className="text-sm font-semibold text-white">{message}</p> : null}
        {error ? <p className="text-sm font-semibold text-red-100">{error}</p> : null}
      </div>
    </form>
  );
}
