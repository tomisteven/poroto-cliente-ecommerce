'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import AccountAddresses from './account-addresses';
import AccountProfile from './account-profile';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatDate } from '@/lib/format';

const STATUS_LABELS = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Pago confirmado',
  en_preparacion: 'Preparando',
  enviado: 'Enviado',
  listo_retirar: 'Listo para retirar',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
};

const TABS = [
  ['orders', 'Mis pedidos'],
  ['profile', 'Mis datos'],
  ['addresses', 'Direcciones'],
];

function AuthForms() {
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');
  const [resetLink, setResetLink] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else if (mode === 'register') await register(form);
      else {
        const data = await apiFetch('/api/auth/forgot-password', {
          method: 'POST',
          body: { email: form.email },
        });
        setMessage(data.message);
        setResetLink(data.resetToken ? `/cuenta/restablecer?token=${encodeURIComponent(data.resetToken)}` : '');
        setMode('login');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="surface-card mx-auto max-w-md p-6">
      <h1 className="text-2xl font-extrabold">
        {mode === 'login' ? 'Ingresá a tu cuenta' : mode === 'register' ? 'Creá tu cuenta' : 'Recuperar contraseña'}
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        {mode === 'forgot'
          ? 'Te enviamos un enlace para restablecer tu contraseña.'
          : 'Guardá tus datos y consultá el estado de tus pedidos.'}
      </p>

      <form className="mt-5 space-y-3" onSubmit={submit}>
        {mode === 'register' ? (
          <>
            <div>
              <label className="field-label" htmlFor="account-name">Nombre y apellido</label>
              <input id="account-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="field-input" />
            </div>
            <div>
              <label className="field-label" htmlFor="account-phone">Teléfono</label>
              <input id="account-phone" required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="field-input" />
            </div>
          </>
        ) : null}
        <div>
          <label className="field-label" htmlFor="account-email">Email</label>
          <input id="account-email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="field-input" />
        </div>
        {mode !== 'forgot' ? (
          <div>
            <label className="field-label" htmlFor="account-password">Contraseña</label>
            <input id="account-password" type="password" required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="field-input" />
          </div>
        ) : null}

        {error ? <p className="text-sm text-error">{error}</p> : null}
        {message ? <p className="text-sm text-primary">{message}</p> : null}
        {resetLink ? (
          <p className="text-sm">
            <Link href={resetLink} className="font-semibold text-primary underline">
              Continuar con el restablecimiento
            </Link>
          </p>
        ) : null}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Procesando...' : mode === 'login' ? 'Ingresar' : mode === 'register' ? 'Crear cuenta' : 'Enviar enlace'}
        </button>
      </form>

      <div className="mt-4 space-y-2 text-center text-xs text-muted">
        {mode === 'login' ? (
          <>
            <p>¿No tenés cuenta? <button type="button" className="font-bold text-primary" onClick={() => setMode('register')}>Registrate</button></p>
            <p><button type="button" className="font-semibold underline" onClick={() => setMode('forgot')}>Olvidé mi contraseña</button></p>
          </>
        ) : (
          <p><button type="button" className="font-bold text-primary" onClick={() => setMode('login')}>Volver al ingreso</button></p>
        )}
      </div>
    </div>
  );
}

export default function AccountView() {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const fetchMe = useAuthStore((state) => state.fetchMe);
  const logout = useAuthStore((state) => state.logout);
  const [orders, setOrders] = useState([]);
  const [ordersStatus, setOrdersStatus] = useState('idle');
  const [activeTab, setActiveTab] = useState('orders');

  useEffect(() => {
    if (status === 'idle') fetchMe();
  }, [fetchMe, status]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    setOrdersStatus('loading');
    apiFetch('/api/account/orders')
      .then((data) => {
        setOrders(data.items || []);
        setOrdersStatus('ready');
      })
      .catch(() => setOrdersStatus('error'));
  }, [status]);

  if (status === 'idle' || status === 'loading') {
    return <div className="surface-card mx-auto h-48 max-w-md animate-pulse" />;
  }

  if (status !== 'authenticated' || !user) return <AuthForms />;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Mi cuenta</p>
          <h1 className="mt-1 text-2xl font-extrabold">{user.name}</h1>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
        </div>
        <button type="button" onClick={() => logout()} className="btn-outline">Cerrar sesión</button>
      </div>

      <div className="mt-5 flex flex-wrap gap-1 border-b border-border">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`rounded-t-base px-4 py-2 text-sm font-semibold ${
              activeTab === key
                ? 'border border-border border-b-background bg-background text-primary'
                : 'text-muted hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {activeTab === 'orders' ? (
          <div className="surface-card p-5">
            <h2 className="text-lg font-extrabold">Mis pedidos</h2>
            {ordersStatus === 'loading' ? <p className="mt-3 text-sm text-muted">Cargando pedidos...</p> : null}
            {ordersStatus === 'error' ? <p className="mt-3 text-sm text-error">No pudimos cargar tus pedidos.</p> : null}
            {ordersStatus === 'ready' && orders.length === 0 ? (
              <div className="mt-4 rounded-base bg-surface p-6 text-center">
                <p className="text-sm text-muted">Todavía no hiciste pedidos.</p>
                <Link href="/productos" className="btn-primary mt-4">Ver productos</Link>
              </div>
            ) : null}
            {orders.length ? (
              <div className="mt-4 divide-y divide-border">
                {orders.map((order) => (
                  <div key={order._id || order.orderNumber} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold">{order.orderNumber}</p>
                      <p className="text-xs text-muted">{formatDate(order.createdAt)} · {STATUS_LABELS[order.status] || order.status}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <strong>{formatCurrency(order.totals?.total)}</strong>
                      <Link href={`/pedido/${order.orderNumber}?email=${encodeURIComponent(user.email)}`} className="btn-outline px-3 py-2 text-xs">Ver detalle</Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {activeTab === 'profile' ? <AccountProfile user={user} /> : null}
        {activeTab === 'addresses' ? <AccountAddresses /> : null}
      </div>
    </div>
  );
}
