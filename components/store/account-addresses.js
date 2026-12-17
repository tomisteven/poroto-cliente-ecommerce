'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

const emptyAddress = {
  label: 'Casa',
  recipient: '',
  phone: '',
  street: '',
  number: '',
  floor: '',
  city: '',
  province: '',
  postalCode: '',
  references: '',
  lat: null,
  lng: null,
  isDefault: false,
};

function addressToForm(address) {
  return {
    label: address.label || 'Casa',
    recipient: address.recipient || '',
    phone: address.phone || '',
    street: address.street || '',
    number: address.number || '',
    floor: address.floor || '',
    city: address.city || '',
    province: address.province || '',
    postalCode: address.postalCode || '',
    references: address.references || '',
    lat: address.lat ?? null,
    lng: address.lng ?? null,
    isDefault: Boolean(address.isDefault),
  };
}

function addressPayload(address) {
  return {
    label: address.label,
    recipient: address.recipient,
    phone: address.phone,
    street: address.street,
    number: address.number,
    floor: address.floor,
    city: address.city,
    province: address.province,
    postalCode: address.postalCode,
    references: address.references,
    lat: address.lat,
    lng: address.lng,
    isDefault: Boolean(address.isDefault),
  };
}

export default function AccountAddresses() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyAddress);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState('');
  const [defaultingId, setDefaultingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/api/account/addresses')
      .then((data) => {
        if (active) setItems(data.items || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setForm(emptyAddress);
    setEditingId(null);
  };

  const startEdit = (address) => {
    setEditingId(address.id);
    setForm(addressToForm(address));
    setError('');
    setNotice('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const data = await apiFetch(
        editingId ? `/api/account/addresses/${editingId}` : '/api/account/addresses',
        {
          method: editingId ? 'PATCH' : 'POST',
          body: addressPayload(form),
        }
      );
      setItems(data.items || []);
      setNotice(editingId ? 'Dirección actualizada.' : 'Dirección guardada.');
      resetForm();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (address) => {
    if (!window.confirm(`¿Eliminar la dirección "${address.label || address.street}"?`)) return;
    setRemovingId(address.id);
    setError('');
    setNotice('');
    try {
      const data = await apiFetch(`/api/account/addresses/${address.id}`, {
        method: 'DELETE',
      });
      setItems(data.items || []);
      if (editingId === address.id) resetForm();
      setNotice('Dirección eliminada.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRemovingId('');
    }
  };

  const makeDefault = async (address) => {
    setDefaultingId(address.id);
    setError('');
    setNotice('');
    try {
      const data = await apiFetch(`/api/account/addresses/${address.id}`, {
        method: 'PATCH',
        body: { ...addressPayload(address), isDefault: true },
      });
      setItems(data.items || []);
      setNotice('Dirección predeterminada actualizada.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDefaultingId('');
    }
  };

  if (loading) {
    return <div className="surface-card h-40 animate-pulse" />;
  }

  return (
    <div className="space-y-5">
      <section className="surface-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold">Mis direcciones</h2>
            <p className="mt-1 text-sm text-muted">
              Guardá tus direcciones para elegirlas al finalizar la compra.
            </p>
          </div>
          {editingId ? (
            <button type="button" onClick={resetForm} className="btn-outline px-3 py-2 text-xs">
              Cancelar edición
            </button>
          ) : null}
        </div>

        {error ? <p className="mt-4 text-sm text-error">{error}</p> : null}
        {notice ? <p className="mt-4 text-sm text-primary-ink">{notice}</p> : null}

        {!items.length ? (
          <p className="mt-5 rounded-base bg-surface p-5 text-sm text-muted">
            Todavía no guardaste direcciones.
          </p>
        ) : (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {items.map((address) => (
              <article key={address.id} className="rounded-base border border-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">{address.label || 'Dirección'}</p>
                    {address.recipient ? <p className="text-sm text-muted">{address.recipient}</p> : null}
                  </div>
                  {address.isDefault ? (
                    <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-ink">
                      Predeterminada
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-muted">
                  {address.street} {address.number}
                  {address.floor ? `, ${address.floor}` : ''}
                </p>
                <p className="text-sm text-muted">
                  {address.city}, {address.province} ({address.postalCode})
                </p>
                {address.phone ? <p className="mt-1 text-xs text-muted">Tel: {address.phone}</p> : null}
                {address.references ? <p className="mt-1 text-xs text-muted">{address.references}</p> : null}

                <div className="mt-4 flex flex-wrap gap-2">
                  {!address.isDefault ? (
                    <button
                      type="button"
                      onClick={() => makeDefault(address)}
                      disabled={defaultingId === address.id}
                      className="btn-outline px-3 py-2 text-xs"
                    >
                      {defaultingId === address.id ? 'Guardando...' : 'Usar como predeterminada'}
                    </button>
                  ) : null}
                  <button type="button" onClick={() => startEdit(address)} className="btn-outline px-3 py-2 text-xs">
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(address)}
                    disabled={removingId === address.id}
                    className="px-3 py-2 text-xs font-semibold text-error hover:underline"
                  >
                    {removingId === address.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="surface-card p-6">
        <h2 className="text-lg font-extrabold">
          {editingId ? 'Editar dirección' : 'Agregar dirección'}
        </h2>

        <form className="mt-5 space-y-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="address-label">Nombre de la dirección</label>
              <input
                id="address-label"
                maxLength={60}
                value={form.label}
                onChange={(event) => setForm({ ...form, label: event.target.value })}
                className="field-input"
                placeholder="Casa, trabajo..."
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-recipient">Destinatario</label>
              <input
                id="address-recipient"
                maxLength={120}
                value={form.recipient}
                onChange={(event) => setForm({ ...form, recipient: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-phone">Teléfono</label>
              <input
                id="address-phone"
                maxLength={30}
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-street">Calle</label>
              <input
                id="address-street"
                required
                maxLength={120}
                value={form.street}
                onChange={(event) => setForm({ ...form, street: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-number">Número</label>
              <input
                id="address-number"
                required
                maxLength={20}
                value={form.number}
                onChange={(event) => setForm({ ...form, number: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-floor">Piso / depto</label>
              <input
                id="address-floor"
                maxLength={40}
                value={form.floor}
                onChange={(event) => setForm({ ...form, floor: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-city">Ciudad</label>
              <input
                id="address-city"
                required
                maxLength={80}
                value={form.city}
                onChange={(event) => setForm({ ...form, city: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-province">Provincia</label>
              <input
                id="address-province"
                required
                maxLength={80}
                value={form.province}
                onChange={(event) => setForm({ ...form, province: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-postal">Código postal</label>
              <input
                id="address-postal"
                required
                maxLength={12}
                value={form.postalCode}
                onChange={(event) => setForm({ ...form, postalCode: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address-references">Referencias</label>
              <input
                id="address-references"
                maxLength={300}
                value={form.references}
                onChange={(event) => setForm({ ...form, references: event.target.value })}
                className="field-input"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) => setForm({ ...form, isDefault: event.target.checked })}
            />
            Usar como dirección predeterminada
          </label>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Agregar dirección'}
          </button>
        </form>
      </section>
    </div>
  );
}
