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
import { formatCurrency, formatDate } from '@/lib/format';

const ORDER_STATUS = [
  ['pendiente_pago', 'Pendiente de pago'],
  ['pagado', 'Pagado'],
  ['en_preparacion', 'En preparación'],
  ['listo_retirar', 'Listo para retirar'],
  ['enviado', 'Enviado'],
  ['entregado', 'Entregado'],
  ['cancelado', 'Cancelado'],
  ['reembolsado', 'Reembolsado'],
];

const PAYMENT_STATUS = [
  ['pendiente', 'Pendiente'],
  ['aprobado', 'Aprobado'],
  ['rechazado', 'Rechazado'],
  ['reembolsado', 'Reembolsado'],
];

const PAYMENT_METHODS = [
  ['mercadopago', 'Mercado Pago'],
  ['transferencia', 'Transferencia'],
  ['efectivo', 'Efectivo'],
  ['whatsapp', 'WhatsApp'],
];

const STATUS_TONES = {
  pendiente_pago: 'warning',
  pagado: 'info',
  en_preparacion: 'info',
  listo_retirar: 'success',
  enviado: 'success',
  entregado: 'success',
  cancelado: 'error',
  reembolsado: 'neutral',
};

const PAYMENT_TONES = { pendiente: 'warning', aprobado: 'success', rechazado: 'error', reembolsado: 'neutral' };

function label(options, value) {
  return options.find(([key]) => key === value)?.[1] || value || '—';
}

export default function AdminOrdersPage() {
  const [filters, setFilters] = useState({ search: '', status: '', paymentStatus: '', paymentMethod: '' });
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ status: '', paymentStatus: '', note: '', internalNotes: '' });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      try {
        const data = await apiFetch(`/api/admin/orders?${params.toString()}`);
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

  const openOrder = (order) => {
    setSelected(order);
    setError('');
    setNotice('');
    setForm({
      status: order.status,
      paymentStatus: order.paymentStatus,
      note: '',
      internalNotes: order.internalNotes || '',
    });
  };

  const saveOrder = async () => {
    if (!selected) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/admin/orders/${selected._id}`, { method: 'PATCH', body: form });
      setSelected(null);
      setNotice('Pedido actualizado.');
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteOrder = async (order) => {
    if (!order || deletingId) return;
    const confirmed = window.confirm(
      `¿Eliminar definitivamente el pedido ${order.orderNumber}? Esta acción no se puede deshacer.`
    );
    if (!confirmed) return;
    setDeletingId(order._id);
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/admin/orders/${order._id}`, { method: 'DELETE' });
      if (selected?._id === order._id) setSelected(null);
      setNotice(`Pedido ${order.orderNumber} eliminado.`);
      if (items.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setReloadKey((value) => value + 1);
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingId('');
    }
  };

  const expireOrders = async () => {
    if (!window.confirm('¿Expirar todos los pedidos pendientes vencidos?')) return;
    try {
      const data = await apiFetch('/api/admin/orders/expire', { method: 'POST' });
      setNotice(`${data.expired} pedidos expirados.`);
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const updateFilter = (name, value) => {
    setPage(1);
    setFilters((current) => ({ ...current, [name]: value }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ventas"
        title="Pedidos"
        description="Revisá pagos, preparación, envíos y retiros."
        actions={<button type="button" onClick={expireOrders} className="btn-outline">Expirar vencidos</button>}
      />

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <div className="surface-card p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="field-label" htmlFor="orders-search">Buscar</label>
            <input
              id="orders-search"
              type="search"
              value={filters.search}
              onChange={(event) => updateFilter('search', event.target.value)}
              placeholder="N° de pedido, DNI, email o teléfono"
              className="field-input"
            />
            <p className="mt-1 text-[11px] leading-4 text-muted">
              Podés escribir el DNI con o sin puntos y el teléfono con o sin guiones.
            </p>
          </div>
          <div>
            <label className="field-label" htmlFor="orders-status">Estado</label>
            <select id="orders-status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)} className="field-input">
              <option value="">Todos</option>
              {ORDER_STATUS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="orders-payment">Pago</label>
            <select id="orders-payment" value={filters.paymentStatus} onChange={(event) => updateFilter('paymentStatus', event.target.value)} className="field-input">
              <option value="">Todos</option>
              {PAYMENT_STATUS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="orders-method">Medio de pago</label>
            <select id="orders-method" value={filters.paymentMethod} onChange={(event) => updateFilter('paymentMethod', event.target.value)} className="field-input">
              <option value="">Todos</option>
              {PAYMENT_METHODS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </div>
        </div>
      </div>

      {loading ? <Spinner label="Cargando pedidos..." /> : null}

      {!loading && items.length === 0 ? (
        <EmptyState
          title="No hay pedidos"
          description={
            filters.search || filters.status || filters.paymentStatus || filters.paymentMethod
              ? 'No encontramos pedidos con esos filtros. Probá con otro N° de pedido, DNI, email o teléfono.'
              : 'Cuando ingrese un pedido aparecerá acá.'
          }
        />
      ) : null}

      {!loading && items.length ? (
        <div className="surface-card overflow-hidden">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Pedido</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Entrega</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Pago</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((order) => (
                  <tr key={order._id}>
                    <td className="px-4 py-3">
                      <p className="font-bold">{order.orderNumber}</p>
                      <p className="text-xs text-muted">{formatDate(order.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{order.customer?.firstName} {order.customer?.lastName}</p>
                      <p className="text-xs text-muted">{order.customer?.email || 'Sin email'}</p>
                      <p className="text-xs text-muted">
                        {[
                          order.customer?.phone,
                          order.customer?.dni ? `DNI ${order.customer.dni}` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Sin teléfono'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">{order.deliveryMethod === 'pickup' ? 'Retiro' : 'Envío'}</td>
                    <td className="px-4 py-3"><Badge tone={STATUS_TONES[order.status]}>{label(ORDER_STATUS, order.status)}</Badge></td>
                    <td className="px-4 py-3">
                      <Badge tone={PAYMENT_TONES[order.paymentStatus]}>{label(PAYMENT_STATUS, order.paymentStatus)}</Badge>
                      <p className="mt-1 text-xs text-muted">{label(PAYMENT_METHODS, order.paymentMethod)}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-bold">{formatCurrency(order.totals?.total)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => openOrder(order)} className="btn-outline px-3 py-2 text-xs">Ver</button>
                        {order.status === 'cancelado' ? (
                          <button
                            type="button"
                            onClick={() => deleteOrder(order)}
                            disabled={deletingId === order._id}
                            className="rounded-button border border-error/30 px-3 py-2 text-xs font-semibold text-error transition hover:border-error hover:bg-error/5 disabled:opacity-50"
                          >
                            {deletingId === order._id ? 'Eliminando...' : 'Eliminar'}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {items.map((order) => (
              <article key={order._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-extrabold text-text">{order.orderNumber}</p>
                    <p className="text-xs text-muted">{formatDate(order.createdAt)}</p>
                  </div>
                  <p className="shrink-0 text-right text-base font-black text-text">
                    {formatCurrency(order.totals?.total)}
                  </p>
                </div>

                <div className="mt-2.5 text-sm">
                  <p className="font-semibold text-text">
                    {order.customer?.firstName} {order.customer?.lastName}
                  </p>
                  <p className="break-all text-xs text-muted">
                    {order.customer?.email || 'Sin email'}
                  </p>
                  <p className="text-xs leading-5 text-muted">
                    {[
                      order.customer?.phone,
                      order.customer?.dni ? `DNI ${order.customer.dni}` : '',
                      order.deliveryMethod === 'pickup' ? 'Retiro' : 'Envío',
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Sin teléfono'}
                  </p>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge tone={STATUS_TONES[order.status]}>{label(ORDER_STATUS, order.status)}</Badge>
                  <Badge tone={PAYMENT_TONES[order.paymentStatus]}>
                    {label(PAYMENT_STATUS, order.paymentStatus)}
                  </Badge>
                  <span className="text-xs text-muted">
                    {label(PAYMENT_METHODS, order.paymentMethod)}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                  <button
                    type="button"
                    onClick={() => openOrder(order)}
                    className="btn-outline px-3 py-2.5 text-xs"
                  >
                    Ver y gestionar
                  </button>
                  {order.status === 'cancelado' ? (
                    <button
                      type="button"
                      onClick={() => deleteOrder(order)}
                      disabled={deletingId === order._id}
                      className="rounded-button border border-error/30 px-3 py-2.5 text-xs font-semibold text-error transition hover:border-error hover:bg-error/5 disabled:opacity-50"
                    >
                      {deletingId === order._id ? 'Eliminando...' : 'Eliminar'}
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>

          <div className="px-4 pb-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </div>
      ) : null}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Pedido ${selected.orderNumber}` : ''}
        description={
          selected
            ? [
                `${selected.customer?.firstName || ''} ${selected.customer?.lastName || ''}`.trim(),
                selected.customer?.email || selected.customer?.phone,
              ]
                .filter(Boolean)
                .join(' · ')
            : ''
        }
        footer={(
          <>
            {selected?.status === 'cancelado' ? (
              <button
                type="button"
                onClick={() => deleteOrder(selected)}
                disabled={deletingId === selected._id || saving}
                className="mr-auto rounded-button border border-error/40 px-4 py-2 text-xs font-bold text-error transition hover:border-error hover:bg-error/5 disabled:opacity-50"
              >
                {deletingId === selected._id ? 'Eliminando...' : 'Eliminar pedido cancelado'}
              </button>
            ) : null}
            <button type="button" onClick={() => setSelected(null)} className="btn-outline">Cancelar</button>
            <button type="button" onClick={saveOrder} disabled={saving || deletingId === selected?._id} className="btn-primary">{saving ? 'Guardando...' : 'Guardar cambios'}</button>
          </>
        )}
      >
        {selected ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Estado del pedido" htmlFor="order-status">
                <select id="order-status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="field-input">
                  {ORDER_STATUS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </Field>
              <Field label="Estado del pago" htmlFor="order-payment">
                <select id="order-payment" value={form.paymentStatus} onChange={(event) => setForm({ ...form, paymentStatus: event.target.value })} className="field-input">
                  {PAYMENT_STATUS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </Field>
              <Field label="Nota del cambio (se envía al cliente)" htmlFor="order-note">
                <input id="order-note" value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} className="field-input" />
              </Field>
              <Field label="Nota interna" htmlFor="order-internal">
                <input id="order-internal" value={form.internalNotes} onChange={(event) => setForm({ ...form, internalNotes: event.target.value })} className="field-input" />
              </Field>
            </div>

            <div className="rounded-base border border-border p-4 text-sm">
              <h3 className="font-bold">Cliente</h3>
              <p className="mt-1 text-muted">
                {selected.customer?.firstName} {selected.customer?.lastName}
              </p>
              <p className="text-muted">Teléfono: {selected.customer?.phone || '—'}</p>
              <p className="text-muted">Email: {selected.customer?.email || 'No informado'}</p>
              {selected.notes ? (
                <p className="mt-2">
                  <strong>Notas del cliente:</strong> {selected.notes}
                </p>
              ) : null}
            </div>

            <div className="rounded-base border border-border p-4">
              <h3 className="font-bold">Productos</h3>
              <div className="mt-2 divide-y divide-border text-sm">
                {selected.items?.map((item) => (
                  <div key={item._id} className="flex justify-between py-2">
                    <span>{item.name} {item.type === 'bulk' ? `· ${item.kg} kg` : `× ${item.quantity}`}</span>
                    <strong>{formatCurrency(item.subtotal)}</strong>
                  </div>
                ))}
              </div>
              <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
                <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatCurrency(selected.totals?.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted">Descuento</span><span>-{formatCurrency(selected.totals?.discount)}</span></div>
                <div className="flex justify-between"><span className="text-muted">Envío</span><span>{formatCurrency(selected.totals?.shipping)}</span></div>
                <div className="flex justify-between text-base font-extrabold"><span>Total</span><span>{formatCurrency(selected.totals?.total)}</span></div>
              </div>
            </div>

            {selected.deliveryMethod === 'delivery' && selected.shipping?.address ? (
              <div className="rounded-base border border-border p-4 text-sm">
                <h3 className="font-bold">Envío</h3>
                <p className="mt-1 text-muted">
                  {selected.shipping.address.street} {selected.shipping.address.number}, {selected.shipping.address.city}, {selected.shipping.address.province} ({selected.shipping.address.postalCode})
                </p>
                {selected.shipping.address.references ? (
                  <p className="text-xs text-muted">Referencias: {selected.shipping.address.references}</p>
                ) : null}
                {selected.shipping.distanceKm != null ? <p className="text-xs text-muted">{selected.shipping.distanceKm} km</p> : null}
                {selected.shipping.zoneLabel ? <p className="text-xs text-muted">{selected.shipping.zoneLabel}</p> : null}
              </div>
            ) : null}

            {selected.paymentMethod === 'transferencia' ? (
              <div className="rounded-base border border-border p-4 text-sm">
                <h3 className="font-bold">Comprobante de transferencia</h3>
                {selected.payment?.receiptUrl ? (
                  <a
                    href={selected.payment.receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-xs font-semibold text-primary underline"
                  >
                    Abrir comprobante
                  </a>
                ) : (
                  <p className="mt-1 text-xs text-muted">El cliente todavía no subió el comprobante.</p>
                )}
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
