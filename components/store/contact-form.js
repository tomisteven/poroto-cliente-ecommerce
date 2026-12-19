'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import Spinner from '@/components/ui/spinner';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setStatus({ type: '', text: '' });
        try {
          const data = await apiFetch('/api/storefront/contact', { method: 'POST', body: form });
          setStatus({ type: 'success', text: data.message });
          setForm({ name: '', email: '', phone: '', message: '' });
        } catch (error) {
          setStatus({ type: 'error', text: error.message });
        } finally {
          setLoading(false);
        }
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="contact-name">Nombre</label>
          <input id="contact-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field-input" />
        </div>
        <div>
          <label className="field-label" htmlFor="contact-email">Email</label>
          <input id="contact-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input" />
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="contact-phone">Teléfono (opcional)</label>
        <input id="contact-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field-input" />
      </div>
      <div>
        <label className="field-label" htmlFor="contact-message">Consulta</label>
        <textarea id="contact-message" rows="5" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="field-input" />
      </div>
      {status.text ? (
        <p className={`text-sm ${status.type === 'success' ? 'text-primary-ink' : 'text-error'}`}>{status.text}</p>
      ) : null}
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? <Spinner className="h-4 w-4" /> : null}
        {loading ? 'Enviando...' : 'Enviar consulta'}
      </button>
    </form>
  );
}
