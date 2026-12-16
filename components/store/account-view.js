'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import AccountAddresses from './account-addresses';
import AccountProfile from './account-profile';
import AccountSubscriptions from './account-subscriptions';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatDate } from '@/lib/format';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

const ORDER_STATUS_LABELS = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Pago confirmado',
  en_preparacion: 'Preparando',
  enviado: 'Enviado',
  listo_retirar: 'Listo para retirar',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
};

const inputClass =
  'w-full rounded-2xl border border-brand-ink/10 bg-brand-cream/30 px-4 py-3 text-sm font-semibold text-brand-ink outline-none transition placeholder:font-normal placeholder:text-brand-ink/35 focus:border-brand-orange focus:bg-white focus:ring-2 focus:ring-brand-orange/15';
const labelClass =
  'mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand-ink/55';

function PawIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="7" cy="8" r="1.7" />
      <circle cx="12" cy="6.5" r="1.7" />
      <circle cx="17" cy="8" r="1.7" />
      <path d="M12 11c-3.2 0-6 2.5-6 5.2 0 1.6 1.4 2.4 2.9 2 1-.3 2-.9 3.1-.9s2.1.6 3.1.9c1.5.4 2.9-.4 2.9-2C18 13.5 15.2 11 12 11Z" />
    </svg>
  );
}

function AuthForms({ site = {} }) {
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    identifier: '',
    email: '',
    password: '',
    name: '',
    phone: '',
    dni: '',
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resetLink, setResetLink] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setMessage('');
    setResetLink('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setResetLink('');

    if (mode === 'register' && !form.dni.trim() && !form.phone.trim() && !form.email.trim()) {
      setError('Ingresá tu DNI o teléfono para poder ingresar a tu cuenta.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.identifier.trim(), form.password);
      } else if (mode === 'register') {
        await register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          dni: form.dni,
          password: form.password,
        });
      } else {
        const data = await apiFetch('/api/auth/forgot-password', {
          method: 'POST',
          body: { email: form.email },
        });
        setMessage(data.message || 'Revisá tu email para continuar.');
        if (data.resetToken) {
          setResetLink(
            `/cuenta/restablecer?token=${encodeURIComponent(data.resetToken)}`
          );
        }
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const helpWhatsappUrl = buildWhatsAppUrl(
    site,
    'Hola, necesito ayuda para ingresar a mi cuenta de Poroto.'
  );

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-5 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-purple/15 bg-brand-lilac/60 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-purple">
          <PawIcon className="h-3 w-3 text-brand-orange" />
          Mi cuenta Poroto
        </p>
        <h1 className="mt-3 text-3xl font-black leading-tight tracking-[-0.02em] text-brand-ink">
          {mode === 'login'
            ? 'Ingresá a tu cuenta'
            : mode === 'register'
              ? 'Creá tu cuenta'
              : 'Recuperar contraseña'}
        </h1>
        <p className="mt-2 text-sm leading-6 text-brand-ink/60">
          {mode === 'login'
            ? 'Entrá con tu DNI o teléfono para ver tus suscripciones, pedidos y direcciones.'
            : mode === 'register'
              ? 'Con tu DNI o teléfono podés ingresar y seguir todo lo que pedís.'
              : 'Te enviamos un enlace al email de tu cuenta para restablecer la contraseña.'}
        </p>
      </div>

      <div className="rounded-[2rem] border border-brand-ink/5 bg-white p-5 shadow-lift sm:p-7">
        {mode !== 'forgot' ? (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-brand-cream/80 p-1">
            {[
              ['login', 'Ingresar'],
              ['register', 'Crear cuenta'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => switchMode(key)}
                aria-pressed={mode === key}
                className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                  mode === key
                    ? 'bg-white text-brand-ink shadow-sm'
                    : 'text-brand-ink/50 hover:text-brand-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}

        <form className="space-y-3.5" onSubmit={submit}>
          {mode === 'login' ? (
            <>
              <div>
                <label className={labelClass} htmlFor="account-identifier">
                  DNI o teléfono
                </label>
                <input
                  id="account-identifier"
                  required
                  autoComplete="username"
                  value={form.identifier}
                  onChange={(event) =>
                    setForm({ ...form, identifier: event.target.value })
                  }
                  className={inputClass}
                  placeholder="Ej: 38.456.789 o 11 2345 6789"
                />
                <p className="mt-1.5 text-[11px] leading-4 text-brand-ink/45">
                  También podés ingresar con tu email.
                </p>
              </div>
              <div>
                <label className={labelClass} htmlFor="account-password">
                  Contraseña
                </label>
                <input
                  id="account-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  className={inputClass}
                />
              </div>
            </>
          ) : null}

          {mode === 'register' ? (
            <>
              <div>
                <label className={labelClass} htmlFor="account-name">
                  Nombre y apellido
                </label>
                <input
                  id="account-name"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="account-dni">
                    DNI
                  </label>
                  <input
                    id="account-dni"
                    inputMode="numeric"
                    value={form.dni}
                    onChange={(event) => setForm({ ...form, dni: event.target.value })}
                    className={inputClass}
                    placeholder="Ej: 38.456.789"
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="account-phone">
                    Teléfono
                  </label>
                  <input
                    id="account-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    className={inputClass}
                    placeholder="Ej: 11 2345 6789"
                  />
                </div>
              </div>
              <p className="-mt-1 text-[11px] leading-4 text-brand-ink/45">
                Ingresá al menos tu DNI o tu teléfono. Si ya te suscribiste o compraste como
                invitado con esos datos, vinculamos tus compras automáticamente.
              </p>
              <div>
                <label className={labelClass} htmlFor="account-email">
                  Email (opcional)
                </label>
                <input
                  id="account-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className={inputClass}
                  placeholder="Para recuperar tu contraseña"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="account-new-password">
                  Contraseña
                </label>
                <input
                  id="account-new-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  className={inputClass}
                />
                <p className="mt-1.5 text-[11px] leading-4 text-brand-ink/45">
                  Mínimo 8 caracteres, con al menos una letra y un número.
                </p>
              </div>
            </>
          ) : null}

          {mode === 'forgot' ? (
            <div>
              <label className={labelClass} htmlFor="account-forgot-email">
                Email de tu cuenta
              </label>
              <input
                id="account-forgot-email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className={inputClass}
              />
            </div>
          ) : null}

          {error ? (
            <p className="rounded-2xl border border-brand-coral/20 bg-brand-rose/50 px-3.5 py-2.5 text-xs font-semibold leading-5 text-brand-coral">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="rounded-2xl border border-brand-teal/15 bg-brand-mint/70 px-3.5 py-2.5 text-xs font-semibold leading-5 text-brand-teal">
              {message}
            </p>
          ) : null}
          {resetLink ? (
            <p className="text-xs">
              <Link href={resetLink} className="font-extrabold text-brand-purple underline">
                Continuar con el restablecimiento
              </Link>
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3.5 text-sm font-black text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Procesando...'
              : mode === 'login'
                ? 'Ingresar'
                : mode === 'register'
                  ? 'Crear mi cuenta'
                  : 'Enviar enlace'}
          </button>
        </form>

        {mode === 'login' ? (
          <div className="mt-4 space-y-2 text-center text-xs text-brand-ink/55">
            <p>
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="font-bold text-brand-ink/65 underline decoration-brand-ink/20 underline-offset-2 hover:text-brand-orange"
              >
                Olvidé mi contraseña
              </button>
            </p>
          </div>
        ) : null}

        {mode === 'forgot' ? (
          <div className="mt-4 space-y-2 text-center text-xs text-brand-ink/55">
            <p>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-extrabold text-brand-purple hover:underline"
              >
                Volver al ingreso
              </button>
            </p>
            {helpWhatsappUrl ? (
              <p>
                ¿No tenés email cargado?{' '}
                <a
                  href={helpWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-brand-ink underline underline-offset-2 hover:text-brand-orange"
                >
                  Escribinos por WhatsApp
                </a>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function OrdersPanel({ orders = [], status, user, onRetry }) {
  return (
    <div className="rounded-[2rem] border border-brand-ink/5 bg-white p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-brand-ink">Mis pedidos</h2>
          <p className="mt-0.5 text-xs text-brand-ink/50">
            Seguí el estado de tus compras y mirá el detalle de cada pedido.
          </p>
        </div>
      </div>

      {status === 'loading' || status === 'idle' ? (
        <div className="mt-4 space-y-2">
          <div className="h-16 animate-pulse rounded-2xl bg-brand-cream/70" />
          <div className="h-16 animate-pulse rounded-2xl bg-brand-cream/70" />
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="mt-4 rounded-2xl bg-brand-rose/40 p-4 text-center">
          <p className="text-sm text-brand-coral">No pudimos cargar tus pedidos.</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink hover:border-brand-orange hover:text-brand-orange"
            >
              Reintentar
            </button>
          ) : null}
        </div>
      ) : null}

      {status === 'ready' && !orders.length ? (
        <div className="mt-4 rounded-2xl bg-brand-cream/60 p-6 text-center">
          <p className="text-sm text-brand-ink/55">Todavía no hiciste pedidos.</p>
          <Link
            href="/productos"
            className="mt-4 inline-flex items-center justify-center rounded-full bg-brand-orange px-5 py-2.5 text-sm font-black text-white shadow-glow transition hover:bg-brand-coral"
          >
            Ver productos
          </Link>
        </div>
      ) : null}

      {orders.length ? (
        <div className="mt-4 divide-y divide-brand-ink/5">
          {orders.map((order) => {
            const detailHref = `/pedido/${order.orderNumber}${
              user?.email ? `?email=${encodeURIComponent(user.email)}` : ''
            }`;
            return (
              <div
                key={order._id || order.orderNumber}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="font-black text-brand-ink">{order.orderNumber}</p>
                  <p className="mt-0.5 text-xs text-brand-ink/50">
                    {formatDate(order.createdAt)} ·{' '}
                    <span className="font-bold text-brand-ink/65">
                      {ORDER_STATUS_LABELS[order.status] || order.status}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <strong className="text-sm text-brand-ink">
                    {formatCurrency(order.totals?.total)}
                  </strong>
                  <Link
                    href={detailHref}
                    className="inline-flex items-center rounded-full border border-brand-ink/10 bg-white px-3.5 py-2 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange"
                  >
                    Ver detalle
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export default function AccountView({ site = {} }) {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const fetchMe = useAuthStore((state) => state.fetchMe);
  const logout = useAuthStore((state) => state.logout);
  const [orders, setOrders] = useState([]);
  const [ordersStatus, setOrdersStatus] = useState('idle');
  const [subscriptions, setSubscriptions] = useState([]);
  const [subscriptionsStatus, setSubscriptionsStatus] = useState('idle');
  const [activeTab, setActiveTab] = useState('subscriptions');

  const loadOrders = useCallback(() => {
    setOrdersStatus('loading');
    apiFetch('/api/account/orders?limit=30')
      .then((data) => {
        setOrders(data.items || []);
        setOrdersStatus('ready');
      })
      .catch(() => setOrdersStatus('error'));
  }, []);

  const loadSubscriptions = useCallback(() => {
    setSubscriptionsStatus('loading');
    apiFetch('/api/account/subscriptions')
      .then((data) => {
        setSubscriptions(data.items || []);
        setSubscriptionsStatus('ready');
      })
      .catch(() => setSubscriptionsStatus('error'));
  }, []);

  useEffect(() => {
    if (status === 'idle') fetchMe();
  }, [fetchMe, status]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    loadOrders();
    loadSubscriptions();
  }, [
    status,
    user?._id,
    user?.email,
    user?.phone,
    user?.dni,
    loadOrders,
    loadSubscriptions,
  ]);

  if (status === 'idle' || status === 'loading') {
    return <div className="surface-card mx-auto h-56 max-w-md animate-pulse" />;
  }

  if (status !== 'authenticated' || !user) return <AuthForms site={site} />;

  const tabs = [
    {
      key: 'subscriptions',
      label: 'Mis suscripciones',
      count: subscriptionsStatus === 'ready' ? subscriptions.length : null,
    },
    {
      key: 'orders',
      label: 'Mis pedidos',
      count: ordersStatus === 'ready' ? orders.length : null,
    },
    { key: 'profile', label: 'Mis datos' },
    { key: 'addresses', label: 'Direcciones' },
  ];
  const initial = String(user.name || 'P').trim().charAt(0).toUpperCase() || 'P';

  return (
    <div className="mx-auto max-w-4xl">
      <div className="relative overflow-hidden rounded-[2rem] border border-white bg-gradient-to-br from-brand-lilac via-white to-brand-cream p-5 shadow-lift sm:p-6">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-sun/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-brand-purple/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-ink text-xl font-black text-white shadow-soft">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-purple">
                Mi cuenta
              </p>
              <h1 className="mt-0.5 text-2xl font-black leading-tight tracking-[-0.02em] text-brand-ink sm:text-3xl">
                {user.name}
              </h1>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold text-brand-ink/60">
                {user.email ? (
                  <span className="rounded-full bg-white/85 px-2.5 py-1">{user.email}</span>
                ) : null}
                {user.phone ? (
                  <span className="rounded-full bg-white/85 px-2.5 py-1">
                    Tel: {user.phone}
                  </span>
                ) : null}
                {user.dni ? (
                  <span className="rounded-full bg-white/85 px-2.5 py-1">
                    DNI: {user.dni}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center rounded-full border border-brand-ink/10 bg-white/85 px-4 py-2.5 text-xs font-extrabold text-brand-ink/70 transition hover:border-brand-orange hover:text-brand-orange"
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-1 rounded-[1.75rem] border border-brand-ink/5 bg-white p-1.5 shadow-sm sm:inline-flex sm:w-fit sm:max-w-full sm:items-center sm:rounded-full">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              aria-pressed={active}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                active
                  ? 'bg-brand-ink text-white shadow-soft'
                  : 'text-brand-ink/55 hover:bg-brand-cream hover:text-brand-ink'
              }`}
            >
              {tab.label}
              {tab.count ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? 'bg-white/15 text-white' : 'bg-brand-cream text-brand-orange'
                  }`}
                >
                  {tab.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {activeTab === 'subscriptions' ? (
          <AccountSubscriptions
            items={subscriptions}
            status={subscriptionsStatus}
            site={site}
            onRetry={loadSubscriptions}
          />
        ) : null}

        {activeTab === 'orders' ? (
          <OrdersPanel
            orders={orders}
            status={ordersStatus}
            user={user}
            onRetry={loadOrders}
          />
        ) : null}

        {activeTab === 'profile' ? <AccountProfile user={user} /> : null}
        {activeTab === 'addresses' ? <AccountAddresses /> : null}
      </div>
    </div>
  );
}
