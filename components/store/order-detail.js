'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatDate } from '@/lib/format';

const STATUS_LABELS = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Pago confirmado',
  en_preparacion: 'Preparando tu pedido',
  enviado: 'Enviado',
  listo_retirar: 'Listo para retirar',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
};

const PAYMENT_LABELS = {
  mercadopago: 'Mercado Pago',
  transferencia: 'Transferencia bancaria',
  efectivo: 'Efectivo al retirar',
  whatsapp: 'Pago por WhatsApp',
};

export default function OrderDetail({ orderNumber, initialEmail = '', settings }) {
  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const fetchMe = useAuthStore((state) => state.fetchMe);
  const [email, setEmail] = useState(initialEmail);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(initialEmail));
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [receiptFile, setReceiptFile] = useState(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const load = useCallback(
    async (emailToUse) => {
      const trimmedEmail = String(emailToUse || '').trim();
      const canUseSession = useAuthStore.getState().status === 'authenticated';
      if (!trimmedEmail && !canUseSession) return;
      setLoading(true);
      setError('');
      try {
        const query = trimmedEmail ? `?email=${encodeURIComponent(trimmedEmail)}` : '';
        const data = await apiFetch(
          `/api/storefront/orders/${encodeURIComponent(orderNumber)}${query}`
        );
        setOrder(data.order);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [orderNumber]
  );

  useEffect(() => {
    if (authStatus === 'idle') fetchMe();
  }, [authStatus, fetchMe]);

  useEffect(() => {
    if (initialEmail) {
      load(initialEmail);
      return;
    }
    if (authStatus === 'authenticated' && user) load('');
  }, [initialEmail, authStatus, user, load]);

  const cancelOrder = async () => {
    if (!window.confirm('¿Cancelar este pedido? El stock reservado se liberará.')) return;
    setCancelling(true);
    setActionError('');
    setActionNotice('');
    try {
      const data = await apiFetch(
        `/api/storefront/orders/${encodeURIComponent(orderNumber)}/cancel`,
        { method: 'POST', body: email ? { email } : {} }
      );
      setOrder(data.order);
      setActionNotice('El pedido fue cancelado.');
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setCancelling(false);
    }
  };

  const uploadReceipt = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!receiptFile) return;
    setUploadingReceipt(true);
    setActionError('');
    setActionNotice('');
    try {
      const body = new FormData();
      body.append('file', receiptFile);
      if (email) body.append('email', email);
      const data = await apiFetch(
        `/api/storefront/orders/${encodeURIComponent(orderNumber)}/receipt`,
        { method: 'POST', body }
      );
      setOrder(data.order);
      setReceiptFile(null);
      formElement.reset();
      setActionNotice('Comprobante enviado. Vamos a revisarlo a la brevedad.');
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setUploadingReceipt(false);
    }
  };

  if (!order) {
    const checkingSession =
      authStatus === 'idle' ||
      authStatus === 'loading' ||
      (authStatus === 'authenticated' && loading);

    if (checkingSession) {
      return <div className="surface-card mx-auto h-48 max-w-md animate-pulse" />;
    }

    const loggedIn = authStatus === 'authenticated' && Boolean(user);

    return (
      <div className="surface-card mx-auto max-w-md p-6">
        <h1 className="text-2xl font-extrabold">Ver pedido {orderNumber}</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {loggedIn
            ? 'No pudimos cargar este pedido con tu cuenta. Si lo hiciste con otro email, ingresalo acá para ver el estado.'
            : 'Ingresá el email con el que hiciste la compra para ver el estado del pedido.'}
        </p>
        <form
          className="mt-5 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            load(email);
          }}
        >
          <div>
            <label className="field-label" htmlFor="order-email">Email</label>
            <input
              id="order-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field-input"
            />
          </div>
          {error ? <p className="text-sm text-error">{error}</p> : null}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Buscando...' : 'Ver pedido'}
          </button>
        </form>
      </div>
    );
  }

  const bank = settings?.payments?.bank || {};
  const steps = [
    'pendiente_pago',
    'pagado',
    'en_preparacion',
    order.deliveryMethod === 'pickup' ? 'listo_retirar' : 'enviado',
    'entregado',
  ];
  const statusIndex = steps.indexOf(order.status);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="surface-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Pedido {order.orderNumber}</p>
            <h1 className="mt-1 text-2xl font-extrabold">{STATUS_LABELS[order.status] || order.status}</h1>
            <p className="mt-1 text-sm text-muted">Creado el {formatDate(order.createdAt)}</p>
          </div>
          <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold">
            {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
          </span>
        </div>

        {order.status === 'cancelado' ? (
          <p className="mt-4 rounded-base border border-error/30 bg-error/5 p-3 text-sm text-error">
            Este pedido fue cancelado. Si tenés dudas, escribinos.
          </p>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2">
            {steps.map((status, index) => (
              <span
                key={status}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  index <= statusIndex
                    ? 'bg-primary text-primary-contrast'
                    : 'bg-surface text-muted'
                }`}
              >
                {STATUS_LABELS[status]}
              </span>
            ))}
          </div>
        )}

        {order.paymentMethod === 'transferencia' && order.paymentStatus !== 'aprobado' ? (
          <div className="mt-5 rounded-base border border-border bg-surface p-4 text-sm leading-6">
            <p className="font-bold">Datos para transferir</p>
            {bank.alias ? <p>Alias: <strong>{bank.alias}</strong></p> : null}
            {bank.cbu ? <p>CBU: <strong>{bank.cbu}</strong></p> : null}
            {bank.accountHolder ? <p>Titular: {bank.accountHolder}</p> : null}
            <p className="mt-1">Monto: <strong>{formatCurrency(order.totals.total)}</strong></p>

            {order.payment?.receiptUrl ? (
              <div className="mt-3 rounded-base border border-success/30 bg-success/5 p-3">
                <p className="font-semibold text-success">Comprobante recibido</p>
                <a
                  href={order.payment.receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-xs font-semibold text-primary-ink underline"
                >
                  Ver comprobante
                </a>
                <p className="mt-1 text-xs text-muted">Podés reemplazarlo subiendo uno nuevo.</p>
              </div>
            ) : (
              <p className="mt-1 text-muted">
                Subí el comprobante acá o enviálo por WhatsApp indicando el número de pedido.
              </p>
            )}

            {order.status === 'cancelado' ? (
              <p className="mt-3 text-xs text-muted">
                El pedido está cancelado, no es posible subir un nuevo comprobante.
              </p>
            ) : (
              <form onSubmit={uploadReceipt} className="mt-3 flex flex-wrap items-end gap-2">
                <div className="min-w-[220px] flex-1">
                  <label className="field-label" htmlFor="order-receipt">Comprobante</label>
                  <input
                    id="order-receipt"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(event) => setReceiptFile(event.target.files?.[0] || null)}
                    className="field-input file:mr-3 file:rounded-base file:border-0 file:bg-surface file:px-3 file:py-1 file:text-xs file:font-semibold"
                  />
                </div>
                <button type="submit" disabled={!receiptFile || uploadingReceipt} className="btn-primary">
                  {uploadingReceipt ? 'Subiendo...' : 'Subir comprobante'}
                </button>
              </form>
            )}
          </div>
        ) : null}

        {actionError ? (
          <p className="mt-4 rounded-base border border-error/30 bg-error/5 p-3 text-sm text-error">
            {actionError}
          </p>
        ) : null}
        {actionNotice ? (
          <p className="mt-4 rounded-base border border-success/30 bg-success/5 p-3 text-sm text-success">
            {actionNotice}
          </p>
        ) : null}

        {order.status === 'pendiente_pago' && order.paymentStatus !== 'aprobado' ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-sm text-muted">
              ¿Ya no querés este pedido? Podés cancelarlo mientras siga pendiente de pago.
            </p>
            <button
              type="button"
              onClick={cancelOrder}
              disabled={cancelling}
              className="btn-outline text-error"
            >
              {cancelling ? 'Cancelando...' : 'Cancelar pedido'}
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_300px]">
        <div className="surface-card p-5">
          <h2 className="font-extrabold">Productos</h2>
          <div className="mt-3 divide-y divide-border">
            {order.items.map((item) => (
              <div key={item._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-xs text-muted">
                    {item.type === 'bulk' ? `${item.kg} kg` : `${item.quantity} × ${formatCurrency(item.unitPrice)}`}
                  </p>
                </div>
                <strong>{formatCurrency(item.subtotal)}</strong>
              </div>
            ))}
          </div>
        </div>

        <aside className="surface-card h-fit p-5 text-sm">
          <h2 className="font-extrabold">Resumen</h2>
          <div className="mt-3 space-y-2">
            <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatCurrency(order.totals.subtotal)}</span></div>
            {order.totals.discount ? <div className="flex justify-between"><span className="text-muted">Descuentos</span><span>-{formatCurrency(order.totals.discount)}</span></div> : null}
            <div className="flex justify-between"><span className="text-muted">Envío</span><span>{order.shipping?.cost ? formatCurrency(order.shipping.cost) : 'Sin costo'}</span></div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold"><span>Total</span><span>{formatCurrency(order.totals.total)}</span></div>
          </div>
          <div className="mt-4 border-t border-border pt-3 text-muted">
            <p className="font-semibold text-text">{order.deliveryMethod === 'pickup' ? 'Retiro en el local' : 'Envío a domicilio'}</p>
            {order.deliveryMethod === 'delivery' && order.shipping?.address ? (
              <p className="mt-1">
                {order.shipping.address.street} {order.shipping.address.number}, {order.shipping.address.city}, {order.shipping.address.province}
              </p>
            ) : null}
            <p className="mt-1">{order.customer.firstName} {order.customer.lastName}</p>
            {order.customer.email ? <p>{order.customer.email}</p> : null}
            <p>{order.customer.phone}</p>
          </div>
          <Link href="/productos" className="btn-outline mt-4 w-full">Seguir comprando</Link>
        </aside>
      </div>
    </div>
  );
}
