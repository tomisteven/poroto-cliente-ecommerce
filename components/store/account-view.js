'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import AccountAddresses from './account-addresses';
import AccountProfile from './account-profile';
import AccountSubscriptions from './account-subscriptions';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatDate } from '@/lib/format';
import { trackingPath } from '@/lib/order-tracking';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import Spinner from '@/components/ui/spinner';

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

const ORDER_STATUS_TONES = {
  pendiente_pago: 'bg-brand-sun text-brand-ink',
  pagado: 'bg-brand-mint text-brand-teal-ink',
  en_preparacion: 'bg-brand-lilac text-brand-purple-ink',
  enviado: 'bg-brand-lilac text-brand-purple-ink',
  listo_retirar: 'bg-brand-mint text-brand-teal-ink',
  entregado: 'bg-brand-mint text-brand-teal-ink',
  cancelado: 'bg-brand-rose text-brand-coral-ink',
  reembolsado: 'bg-brand-rose text-brand-coral-ink',
};

const PAYMENT_LABELS = {
  mercadopago: 'Mercado Pago',
  transferencia: 'Transferencia',
  efectivo: 'Efectivo',
  whatsapp: 'WhatsApp',
};

const inputClass =
  'w-full rounded-2xl border border-brand-ink/10 bg-brand-cream/30 px-4 py-3 text-sm font-semibold text-brand-ink outline-none transition placeholder:font-normal placeholder:text-brand-ink/70 focus:border-brand-orange focus:bg-white focus:ring-2 focus:ring-brand-orange/15';
const labelClass =
  'mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand-ink/70';

function authErrorMessage(error) {
  if (error?.details && typeof error.details === 'object') {
    const messages = Object.values(error.details)
      .flat()
      .filter((item) => typeof item === 'string' && item.trim());
    if (messages.length) return messages.join(' ');
  }
  return error?.message || 'No pudimos completar la operación.';
}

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

function AuthForms({ site = {}, onSuccess }) {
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
        const loggedUser = await login(form.identifier.trim(), form.password);
        onSuccess?.({ mode: 'login', name: loggedUser?.name || '' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (mode === 'register') {
        const createdUser = await register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          dni: form.dni,
          password: form.password,
        });
        onSuccess?.({ mode: 'register', name: createdUser?.name || form.name || '' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
      setError(authErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const helpWhatsappUrl = buildWhatsAppUrl(
    site,
    'Hola, necesito ayuda para ingresar a mi cuenta de Poroto.'
  );
  const submitLabel = loading
    ? mode === 'login'
      ? 'Ingresando...'
      : mode === 'register'
        ? 'Creando tu cuenta...'
        : 'Enviando...'
    : mode === 'login'
      ? 'Ingresar'
      : mode === 'register'
        ? 'Crear mi cuenta'
        : 'Enviar enlace';

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-5 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-purple/15 bg-brand-lilac/60 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-purple-ink">
          <PawIcon className="h-3 w-3 text-brand-orange-ink" />
          Mi cuenta Poroto
        </p>
        <h1 className="mt-3 text-3xl font-black leading-tight tracking-[-0.02em] text-brand-ink">
          {mode === 'login'
            ? 'Ingresá a tu cuenta'
            : mode === 'register'
              ? 'Creá tu cuenta'
              : 'Recuperar contraseña'}
        </h1>
        <p className="mt-2 text-sm leading-6 text-brand-ink/70">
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
                    : 'text-brand-ink/70 hover:text-brand-ink'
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
                <p className="mt-1.5 text-[11px] leading-4 text-brand-ink/70">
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
              <p className="-mt-1 text-[11px] leading-4 text-brand-ink/70">
                Ingresá al menos tu DNI o tu teléfono. Si ya te suscribiste o compraste como
                invitado con los mismos datos (por ejemplo, si coinciden tu email y tu teléfono),
                vinculamos tus compras automáticamente.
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
                <p className="mt-1.5 text-[11px] leading-4 text-brand-ink/70">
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
            <p
              role="alert"
              className="rounded-2xl border border-brand-coral/20 bg-brand-rose/50 px-3.5 py-2.5 text-xs font-semibold leading-5 text-brand-coral-ink"
            >
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="rounded-2xl border border-brand-teal/15 bg-brand-mint/70 px-3.5 py-2.5 text-xs font-semibold leading-5 text-brand-teal-ink">
              {message}
            </p>
          ) : null}
          {resetLink ? (
            <p className="text-xs">
              <Link href={resetLink} className="font-extrabold text-brand-purple-ink underline">
                Continuar con el restablecimiento
              </Link>
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-3.5 text-sm font-black text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Spinner className="h-4 w-4" /> : null}
            {submitLabel}
          </button>
        </form>

        {mode === 'login' ? (
          <div className="mt-4 space-y-2 text-center text-xs text-brand-ink/70">
            <p>
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="font-bold text-brand-ink/65 underline decoration-brand-ink/20 underline-offset-2 hover:text-brand-orange-ink"
              >
                Olvidé mi contraseña
              </button>
            </p>
          </div>
        ) : null}

        {mode === 'forgot' ? (
          <div className="mt-4 space-y-2 text-center text-xs text-brand-ink/70">
            <p>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-extrabold text-brand-purple-ink hover:underline"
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
                  className="font-bold text-brand-ink underline underline-offset-2 hover:text-brand-orange-ink"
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
    <section className="rounded-[2rem] border border-brand-ink/5 bg-white shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-lg font-black text-brand-ink">Mis pedidos</h2>
          <p className="mt-0.5 text-xs text-brand-ink/70">
            Historial de compras, entrega y estado de cada pedido.
          </p>
        </div>
        {status === 'ready' ? (
          <span className="rounded-full bg-brand-cream px-2.5 py-1 text-[11px] font-extrabold text-brand-orange-ink">
            {orders.length} pedido{orders.length === 1 ? '' : 's'}
          </span>
        ) : null}
      </div>

      {status === 'loading' || status === 'idle' ? (
        <div className="space-y-3 border-t border-brand-ink/5 p-5 sm:p-6">
          <div className="h-12 animate-pulse rounded-xl bg-brand-cream/70" />
          <div className="h-12 animate-pulse rounded-xl bg-brand-cream/70" />
          <div className="h-12 animate-pulse rounded-xl bg-brand-cream/70" />
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="border-t border-brand-ink/5 p-6 text-center sm:p-8">
          <h3 className="text-base font-black text-brand-ink">No pudimos cargar tus pedidos</h3>
          <p className="mt-1 text-sm text-brand-ink/70">
            Revisá tu conexión o intentá de nuevo en unos segundos.
          </p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 rounded-full border border-brand-ink/10 bg-white px-5 py-2.5 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink"
            >
              Reintentar
            </button>
          ) : null}
        </div>
      ) : null}

      {status === 'ready' && !orders.length ? (
        <div className="border-t border-brand-ink/5 p-6 text-center sm:p-10">
          <div className="mx-auto max-w-md">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream text-brand-orange-ink">
              <PawIcon className="h-6 w-6" />
            </span>
            <h3 className="mt-3 text-lg font-black text-brand-ink">Todavía no hiciste pedidos</h3>
            <p className="mt-1.5 text-sm leading-6 text-brand-ink/70">
              Cuando hagas tu primera compra, la vas a ver acá con su estado y el detalle de entrega.
            </p>
            <Link
              href="/productos"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-brand-orange px-5 py-3 text-sm font-black text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-coral"
            >
              Ver productos
            </Link>
          </div>
        </div>
      ) : null}

      {orders.length ? (
        <>
          <p className="border-t border-brand-ink/5 px-5 py-2 text-[11px] text-brand-ink/70 sm:hidden">
            Deslizá la tabla para ver todas las columnas.
          </p>
          <div className="overflow-x-auto border-t border-brand-ink/5">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="bg-brand-cream/50 text-[10px] uppercase tracking-[0.1em] text-brand-ink/70">
                  <th className="px-4 py-3 font-extrabold sm:px-6">Pedido</th>
                  <th className="px-4 py-3 font-extrabold">Fecha</th>
                  <th className="px-4 py-3 font-extrabold">Entrega</th>
                  <th className="px-4 py-3 font-extrabold">Estado</th>
                  <th className="px-4 py-3 font-extrabold">Total</th>
                  <th className="px-4 py-3 text-right font-extrabold sm:px-6">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-ink/5">
                {orders.map((order) => {
                  const detailHref = trackingPath(
                    order.orderNumber,
                    order.customer?.email || user?.email || ''
                  );
                  return (
                    <tr
                      key={order._id || order.orderNumber}
                      className="align-middle transition hover:bg-brand-cream/25"
                    >
                      <td className="px-4 py-3.5 sm:px-6">
                        <p className="font-black text-brand-ink">{order.orderNumber}</p>
                        <p className="mt-0.5 text-xs text-brand-ink/70">
                          Pago: {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod || 'A coordinar'}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-brand-ink/65">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-brand-ink/65">
                        {order.deliveryMethod === 'pickup' ? 'Retiro en local' : 'Envío a domicilio'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
                            ORDER_STATUS_TONES[order.status] || 'bg-brand-cream text-brand-ink/70'
                          }`}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-current opacity-70"
                            aria-hidden="true"
                          />
                          {ORDER_STATUS_LABELS[order.status] || order.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-black text-brand-ink">
                        {formatCurrency(order.totals?.total)}
                      </td>
                      <td className="px-4 py-3.5 text-right sm:px-6">
                        <Link
                          href={detailHref}
                          className="inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-white px-3.5 py-1.5 text-xs font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink"
                        >
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </section>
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
  const [authNotice, setAuthNotice] = useState(null);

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

  const handleLogout = async () => {
    setAuthNotice(null);
    setActiveTab('subscriptions');
    setOrders([]);
    setOrdersStatus('idle');
    setSubscriptions([]);
    setSubscriptionsStatus('idle');
    await logout();
  };

  if (status === 'idle' || status === 'loading') {
    return (
      <div className="surface-card mx-auto flex min-h-56 max-w-md flex-col items-center justify-center gap-3 p-6" role="status">
        <Spinner className="h-7 w-7 text-brand-orange-ink" />
        <p className="text-sm font-bold text-brand-ink/65">Cargando tu cuenta…</p>
      </div>
    );
  }

  if (status !== 'authenticated' || !user) {
    return (
      <AuthForms
        site={site}
        onSuccess={({ mode, name }) => setAuthNotice({ mode, name })}
      />
    );
  }

  const tabs = [
    {
      key: 'subscriptions',
      label: 'Suscripciones',
      count: subscriptionsStatus === 'ready' ? subscriptions.length : null,
    },
    {
      key: 'orders',
      label: 'Pedidos',
      count: ordersStatus === 'ready' ? orders.length : null,
    },
    { key: 'profile', label: 'Mis datos' },
    { key: 'addresses', label: 'Direcciones' },
  ];
  const initial = String(user.name || 'P').trim().charAt(0).toUpperCase() || 'P';
  const firstName = String(user.name || '').trim().split(' ')[0] || '';

  return (
    <div className="mx-auto max-w-5xl">
      {authNotice ? (
        <div
          role="status"
          className="mb-4 flex animate-fade-up items-start justify-between gap-3 rounded-2xl border border-brand-teal/20 bg-brand-mint/70 px-4 py-3 shadow-sm"
        >
          <div className="flex items-start gap-2.5">
            <span
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-teal-ink text-[11px] font-black text-white"
              aria-hidden="true"
            >
              ✓
            </span>
            <div>
              <p className="text-sm font-black text-brand-ink">
                {authNotice.mode === 'register'
                  ? '¡Tu cuenta fue creada correctamente!'
                  : '¡Ingresaste correctamente!'}
              </p>
              <p className="mt-0.5 text-xs leading-5 text-brand-ink/70">
                {authNotice.mode === 'register'
                  ? `Ya podés ver tus suscripciones, pedidos y direcciones${
                      firstName ? `, ${firstName}` : ''
                    }.`
                  : `Qué bueno verte de nuevo${firstName ? `, ${firstName}` : ''}.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuthNotice(null)}
            aria-label="Cerrar aviso"
            className="shrink-0 rounded-full px-2 py-0.5 text-base font-black leading-none text-brand-ink/70 transition hover:bg-white/60 hover:text-brand-ink"
          >
            ×
          </button>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-[2rem] border border-brand-ink/5 bg-white shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-ink/5 bg-gradient-to-r from-brand-lilac/50 via-white to-brand-cream px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-ink text-base font-black text-white shadow-soft">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-purple-ink">
                Mi cuenta
              </p>
              <h1 className="truncate text-xl font-black leading-tight tracking-[-0.02em] text-brand-ink sm:text-2xl">
                {user.name}
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center rounded-full border border-brand-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-brand-ink/70 transition hover:border-brand-orange hover:text-brand-orange-ink"
          >
            Cerrar sesión
          </button>
        </div>
        <dl className="grid grid-cols-1 divide-y divide-brand-ink/5 text-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-3 sm:px-6">
            <dt className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
              Email
            </dt>
            <dd className="mt-1 break-words font-bold text-brand-ink">
              {user.email || 'Sin email'}
            </dd>
          </div>
          <div className="px-5 py-3 sm:px-6">
            <dt className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
              Teléfono
            </dt>
            <dd className="mt-1 font-bold text-brand-ink">{user.phone || 'Sin cargar'}</dd>
          </div>
          <div className="px-5 py-3 sm:px-6">
            <dt className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
              DNI
            </dt>
            <dd className="mt-1 font-bold text-brand-ink">{user.dni || 'Sin cargar'}</dd>
          </div>
        </dl>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-brand-ink/5 bg-white p-1.5 shadow-sm sm:inline-flex sm:w-fit sm:items-center">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              aria-pressed={active}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                active
                  ? 'bg-brand-ink text-white shadow-soft'
                  : 'text-brand-ink/70 hover:bg-brand-cream hover:text-brand-ink'
              }`}
            >
              {tab.label}
              {tab.count ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? 'bg-white/15 text-white' : 'bg-brand-cream text-brand-orange-ink'
                  }`}
                >
                  {tab.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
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
