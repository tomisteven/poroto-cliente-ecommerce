'use client';

import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  Pagination,
  Spinner,
} from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';

const ROLES = [
  ['customer', 'Cliente'],
  ['operador', 'Operador'],
  ['editor', 'Editor'],
  ['admin', 'Administrador'],
];

const ROLE_TONES = { admin: 'error', editor: 'info', operador: 'warning', customer: 'neutral' };

function roleLabel(value) {
  return ROLES.find(([key]) => key === value)?.[1] || value;
}

function emptyForm(customersOnly) {
  return {
    name: '',
    email: '',
    password: '',
    phone: '',
    role: customersOnly ? 'customer' : 'customer',
    dni: '',
    isBlocked: false,
    blockedReason: '',
    notes: '',
  };
}

export default function UsersManager({ customersOnly = false }) {
  const [filters, setFilters] = useState({ search: '', role: customersOnly ? 'customer' : '' });
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm(customersOnly));
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.role) params.set('role', filters.role);
      try {
        const data = await apiFetch(`/api/admin/users?${params.toString()}`);
        if (active) {
          setItems(data.items || []);
          setPagination(data.pagination);
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, page, reloadKey]);

  const openNew = () => {
    setEditing({});
    setForm(emptyForm(customersOnly));
    setError('');
    setNotice('');
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({
      name: user.name || '',
      email: user.email || '',
      password: '',
      phone: user.phone || '',
      role: user.role || 'customer',
      dni: user.dni || '',
      isBlocked: Boolean(user.isBlocked),
      blockedReason: user.blockedReason || '',
      notes: user.notes || '',
    });
    setError('');
    setNotice('');
  };

  const save = async () => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      const isNew = !editing?._id;
      await apiFetch(isNew ? '/api/admin/users' : `/api/admin/users/${editing._id}`, {
        method: isNew ? 'POST' : 'PATCH',
        body: payload,
      });
      setEditing(null);
      setNotice(isNew ? 'Usuario creado.' : 'Usuario actualizado.');
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (user) => {
    if (!window.confirm(`¿Eliminar o desactivar a ${user.name}?`)) return;
    setError('');
    setNotice('');
    try {
      const data = await apiFetch(`/api/admin/users/${user._id}`, { method: 'DELETE' });
      setNotice(data.message || 'Usuario eliminado.');
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={customersOnly ? 'Personas' : 'Seguridad'}
        title={customersOnly ? 'Clientes' : 'Usuarios'}
        description={customersOnly ? 'Consultá los clientes registrados y sus datos de contacto.' : 'Administrá cuentas, roles y accesos al panel.'}
        actions={<button type="button" onClick={openNew} className="btn-primary">Nuevo usuario</button>}
      />

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <div className="surface-card p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="users-search">Buscar</label>
            <input
              id="users-search"
              value={filters.search}
              onChange={(event) => {
                setPage(1);
                setFilters((current) => ({ ...current, search: event.target.value }));
              }}
              placeholder="Nombre o email"
              className="field-input"
            />
          </div>
          {!customersOnly ? (
            <div>
              <label className="field-label" htmlFor="users-role">Rol</label>
              <select
                id="users-role"
                value={filters.role}
                onChange={(event) => {
                  setPage(1);
                  setFilters((current) => ({ ...current, role: event.target.value }));
                }}
                className="field-input"
              >
                <option value="">Todos</option>
                {ROLES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </div>
          ) : null}
        </div>
      </div>

      {loading ? <Spinner label="Cargando usuarios..." /> : null}

      {!loading && items.length === 0 ? (
        <EmptyState title="Sin resultados" description="No encontramos usuarios con esos filtros." />
      ) : null}

      {!loading && items.length ? (
        <div className="surface-card overflow-hidden">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Contacto</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Alta</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((user) => (
                  <tr key={user._id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{user.name}</p>
                      {user.dni ? <p className="text-xs text-muted">DNI {user.dni}</p> : null}
                    </td>
                    <td className="px-4 py-3">
                      <p>{user.email}</p>
                      {user.phone ? <p className="text-xs text-muted">{user.phone}</p> : null}
                    </td>
                    <td className="px-4 py-3"><Badge tone={ROLE_TONES[user.role]}>{roleLabel(user.role)}</Badge></td>
                    <td className="px-4 py-3">
                      <Badge tone={user.isBlocked ? 'error' : 'success'}>{user.isBlocked ? 'Bloqueado' : 'Activo'}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openEdit(user)} className="btn-outline px-3 py-2 text-xs">Editar</button>
                      <button type="button" onClick={() => remove(user)} className="ml-2 text-xs font-semibold text-error">Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {items.map((user) => (
              <article key={user._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-text">{user.name}</p>
                    {user.dni ? (
                      <p className="mt-0.5 text-xs text-muted">DNI {user.dni}</p>
                    ) : null}
                    <p className="mt-1 break-all text-xs leading-5 text-muted">
                      {user.email || 'Sin email'}
                    </p>
                    {user.phone ? (
                      <p className="text-xs text-muted">{user.phone}</p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge tone={ROLE_TONES[user.role]}>{roleLabel(user.role)}</Badge>
                    <Badge tone={user.isBlocked ? 'error' : 'success'}>
                      {user.isBlocked ? 'Bloqueado' : 'Activo'}
                    </Badge>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-muted">Alta: {formatDate(user.createdAt)}</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(user)}
                    className="btn-outline px-3 py-2.5 text-xs"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(user)}
                    className="rounded-button border border-error/30 px-3 py-2.5 text-xs font-semibold text-error transition hover:border-error hover:bg-error/5"
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="px-4 pb-4"><Pagination pagination={pagination} onPageChange={setPage} /></div>
        </div>
      ) : null}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?._id ? 'Editar usuario' : 'Nuevo usuario'}
        footer={(
          <>
            <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancelar</button>
            <button type="button" onClick={save} disabled={saving} className="btn-primary">{saving ? 'Guardando...' : 'Guardar'}</button>
          </>
        )}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="user-name" required>
              <input id="user-name" value={form.name} onChange={(event) => setField('name', event.target.value)} className="field-input" />
            </Field>
            <Field label="Email" htmlFor="user-email" required>
              <input id="user-email" type="email" value={form.email} onChange={(event) => setField('email', event.target.value)} className="field-input" />
            </Field>
            <Field label={editing?._id ? 'Nueva contraseña (opcional)' : 'Contraseña'} htmlFor="user-password" hint="Mínimo 8 caracteres, una letra y un número.">
              <input id="user-password" type="password" value={form.password} onChange={(event) => setField('password', event.target.value)} className="field-input" />
            </Field>
            <Field label="Teléfono" htmlFor="user-phone">
              <input id="user-phone" value={form.phone} onChange={(event) => setField('phone', event.target.value)} className="field-input" />
            </Field>
            <Field label="DNI" htmlFor="user-dni">
              <input id="user-dni" value={form.dni} onChange={(event) => setField('dni', event.target.value)} className="field-input" />
            </Field>
            {!customersOnly ? (
              <Field label="Rol" htmlFor="user-role">
                <select id="user-role" value={form.role} onChange={(event) => setField('role', event.target.value)} className="field-input">
                  {ROLES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </Field>
            ) : null}
          </div>
          <Field label="Notas internas" htmlFor="user-notes">
            <textarea id="user-notes" rows="3" value={form.notes} onChange={(event) => setField('notes', event.target.value)} className="field-input" />
          </Field>
          {!customersOnly ? (
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={form.isBlocked} onChange={(event) => setField('isBlocked', event.target.checked)} />
                Cuenta bloqueada
              </label>
              {form.isBlocked ? (
                <Field label="Motivo del bloqueo" htmlFor="user-blocked">
                  <input id="user-blocked" value={form.blockedReason} onChange={(event) => setField('blockedReason', event.target.value)} className="field-input" />
                </Field>
              ) : null}
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
