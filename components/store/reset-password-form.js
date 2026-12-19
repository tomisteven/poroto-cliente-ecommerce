'use client';

import Link from 'next/link';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import Spinner from '@/components/ui/spinner';

export default function ResetPasswordForm({ token = '' }) {
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (form.password !== form.confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: { token, password: form.password },
      });
      setMessage(data.message || 'Tu contraseña se actualizó correctamente.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="surface-card mx-auto max-w-md p-6 text-center">
        <h1 className="text-2xl font-extrabold">Enlace inválido</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          El enlace para restablecer la contraseña está incompleto. Solicitá uno nuevo.
        </p>
        <Link href="/cuenta" className="btn-primary mt-6">Volver a mi cuenta</Link>
      </div>
    );
  }

  return (
    <div className="surface-card mx-auto max-w-md p-6">
      <h1 className="text-2xl font-extrabold">Nueva contraseña</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Elegí una contraseña de al menos 8 caracteres, con una letra y un número.
      </p>

      {message ? (
        <div className="mt-5 rounded-base border border-primary/30 bg-primary/5 p-4 text-sm text-primary-ink">
          <p>{message}</p>
          <Link href="/cuenta" className="btn-primary mt-4">Ingresar</Link>
        </div>
      ) : (
        <form className="mt-5 space-y-3" onSubmit={submit}>
          <div>
            <label className="field-label" htmlFor="reset-password">Contraseña</label>
            <input
              id="reset-password"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="field-input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="reset-confirm">Repetir contraseña</label>
            <input
              id="reset-confirm"
              type="password"
              required
              minLength={8}
              value={form.confirm}
              onChange={(event) => setForm({ ...form, confirm: event.target.value })}
              className="field-input"
            />
          </div>
          {error ? <p className="text-sm text-error">{error}</p> : null}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Spinner className="h-4 w-4" /> : null}
            {loading ? 'Guardando...' : 'Guardar contraseña'}
          </button>
        </form>
      )}
    </div>
  );
}
