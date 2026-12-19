'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import {
  clearOrderVerification,
  getOrderVerification,
  normalizeOrderNumber,
  saveOrderVerification,
} from '@/lib/order-tracking';
import Spinner from '@/components/ui/spinner';

const STATUS_LABELS = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Pago confirmado',
  en_preparacion: 'En preparación',
  enviado: 'En camino',
  listo_retirar: 'Listo para retirar',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
};

const PAYMENT_METHOD_LABELS = {
  mercadopago: 'Mercado Pago',
  transferencia: 'Transferencia bancaria',
  efectivo: 'Efectivo al retirar',
  whatsapp: 'A coordinar por WhatsApp',
};

const PAYMENT_STATUS_LABELS = {
  pendiente: 'Pendiente',
  aprobado: 'Aprobado',
  rechazado: 'Rechazado',
  reembolsado: 'Reembolsado',
};

const PAYMENT_STATUS_TONES = {
  pendiente: 'border border-brand-orange/25 bg-brand-cream text-brand-orange-ink',
  aprobado: 'border border-brand-teal/25 bg-brand-mint text-brand-teal-ink',
  rechazado: 'border border-error/25 bg-brand-rose text-brand-coral-ink',
  reembolsado: 'border border-brand-ink/10 bg-surface text-brand-ink/70',
};

const TONES = {
  amber: {
    box: 'border-brand-orange/25 bg-brand-cream text-brand-orange-ink',
    badge: 'border border-brand-orange/25 bg-brand-sun/30 text-brand-orange-ink',
    icon: 'bg-brand-sun/50 text-brand-orange-ink',
    border: 'border-brand-orange/20',
  },
  green: {
    box: 'border-brand-teal/25 bg-brand-mint text-brand-teal-ink',
    badge: 'border border-brand-teal/25 bg-brand-mint text-brand-teal-ink',
    icon: 'bg-brand-mint text-brand-teal-ink',
    border: 'border-brand-teal/20',
  },
  blue: {
    box: 'border-[#b5d2ea] bg-[#eaf3fb] text-[#0b5a8a]',
    badge: 'border border-[#b5d2ea] bg-[#eaf3fb] text-[#0b5a8a]',
    icon: 'bg-[#eaf3fb] text-[#0b5a8a]',
    border: 'border-[#b5d2ea]/70',
  },
  red: {
    box: 'border-error/25 bg-brand-rose text-brand-coral-ink',
    badge: 'border border-error/25 bg-brand-rose text-brand-coral-ink',
    icon: 'bg-brand-rose text-brand-coral-ink',
    border: 'border-error/20',
  },
  gray: {
    box: 'border-brand-ink/10 bg-surface text-brand-ink/75',
    badge: 'border border-brand-ink/10 bg-surface text-brand-ink/75',
    icon: 'bg-surface text-brand-ink/70',
    border: 'border-brand-ink/10',
  },
};

const NOTE_REPLACEMENTS = {
  cc_rejected_insufficient_amount: 'fondos insuficientes',
  cc_rejected_bad_filled_security_code: 'código de seguridad inválido',
  cc_rejected_bad_filled_date: 'fecha de vencimiento inválida',
  cc_rejected_bad_filled_card_number: 'número de tarjeta inválido',
  cc_rejected_bad_filled_other: 'datos de la tarjeta inválidos',
  cc_rejected_call_for_authorize: 'el banco requiere autorización',
  cc_rejected_card_disabled: 'la tarjeta no está habilitada',
  cc_rejected_duplicated_payment: 'pago duplicado',
  cc_rejected_high_risk: 'rechazado por prevención de fraude',
  cc_rejected_max_attempts: 'máximo de intentos alcanzado',
  cc_rejected_other_reason: 'rechazado por el banco',
  rejected_by_bank: 'rechazado por el banco',
};

function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

function humanizeHistoryNote(note) {
  const text = String(note || '').trim();
  if (!text) return '';
  return text.replace(/(cc_rejected_[a-z_]+|rejected_by_bank|expired|cancelled)/gi, (match) => {
    return NOTE_REPLACEMENTS[match.toLowerCase()] || 'pago no aprobado';
  });
}

function businessHours(settings) {
  return (Array.isArray(settings?.business?.hours) ? settings.business.hours : [])
    .filter((entry) => entry && !entry.closed && entry.open && entry.close)
    .map((entry) => `${entry.day}: ${entry.open} a ${entry.close} h`);
}

function businessAddress(settings) {
  const business = settings?.business || {};
  return [
    business.address,
    [business.city, business.province].filter(Boolean).join(', '),
  ]
    .filter(Boolean)
    .join(', ');
}

function mapsUrl(settings) {
  const business = settings?.business || {};
  const hasCoords =
    business.lat !== null &&
    business.lat !== undefined &&
    business.lng !== null &&
    business.lng !== undefined &&
    Number.isFinite(Number(business.lat)) &&
    Number.isFinite(Number(business.lng));
  const query = hasCoords
    ? `${business.lat},${business.lng}`
    : businessAddress(settings);
  return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : '';
}

function whatsappUrl(settings, orderNumber) {
  const whatsapp = settings?.whatsapp;
  if (whatsapp && whatsapp.enabled === false) return '';
  const raw =
    whatsapp?.number || settings?.business?.whatsapp || settings?.business?.phone || '';
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  const message = `Hola, quiero consultar por mi pedido ${orderNumber}.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function getStatusMeta(order, settings) {
  const pickup = order.deliveryMethod === 'pickup';
  const address = businessAddress(settings);
  const hours = businessHours(settings);
  const pickupInfo = [address, hours.length ? `Horarios: ${hours.join(' · ')}` : '']
    .filter(Boolean)
    .join('. ');

  switch (order.status) {
    case 'pendiente_pago':
      if (order.paymentStatus === 'rechazado') {
        return {
          label: 'Pago rechazado',
          title: 'El último pago no se completó',
          message:
            'Mercado Pago rechazó el intento de pago y el pedido no está confirmado. Podés reintentar o escribirnos por WhatsApp para ayudarte.',
          tone: 'red',
        };
      }
      return {
        label: STATUS_LABELS.pendiente_pago,
        title: 'Estamos esperando tu pago',
        message:
          order.paymentMethod === 'transferencia'
            ? 'Transferí el total y subí el comprobante para que confirmemos tu pedido. Esta pantalla se actualiza sola.'
            : order.paymentMethod === 'efectivo'
              ? 'Tu pedido está reservado. Abonás en efectivo cuando lo retirás en el local.'
              : order.paymentMethod === 'whatsapp'
                ? 'Coordinamos el pago y la entrega por WhatsApp. El pedido queda confirmado cuando lo respondemos.'
                : 'Si ya pagaste, en unos instantes se confirma automáticamente. Esta pantalla se actualiza sola.',
        tone: 'amber',
      };
    case 'pagado':
      return {
        label: STATUS_LABELS.pagado,
        title: '¡Recibimos tu pago!',
        message: 'Confirmamos el pago y ya empezamos a preparar tu pedido.',
        tone: 'green',
      };
    case 'en_preparacion':
      return {
        label: STATUS_LABELS.en_preparacion,
        title: 'Estamos preparando tu pedido',
        message: pickup
          ? 'Estamos armando tu pedido. Te avisamos en cuanto esté listo para retirar.'
          : 'Estamos armando tu pedido. En breve sale para tu domicilio.',
        tone: 'amber',
      };
    case 'listo_retirar':
      return {
        label: STATUS_LABELS.listo_retirar,
        title: 'Tu pedido te espera en el local',
        message: pickupInfo
          ? `Ya podés retirarlo en ${pickupInfo}.`
          : 'Ya podés retirar tu pedido en el local.',
        tone: 'green',
      };
    case 'enviado':
      return {
        label: STATUS_LABELS.enviado,
        title: 'Tu pedido está en camino',
        message: 'Despachamos tu pedido y está viajando hacia tu domicilio.',
        tone: 'blue',
      };
    case 'entregado':
      return {
        label: STATUS_LABELS.entregado,
        title: '¡Tu pedido llegó!',
        message: 'Entregamos tu pedido. ¡Gracias por elegir Poroto Petshop!',
        tone: 'green',
      };
    case 'cancelado':
      return {
        label: STATUS_LABELS.cancelado,
        title: 'Pedido cancelado',
        message:
          'Este pedido fue cancelado y el stock reservado se liberó. Si tenés dudas, escribinos por WhatsApp.',
        tone: 'red',
      };
    case 'reembolsado':
      return {
        label: STATUS_LABELS.reembolsado,
        title: 'Procesamos tu reembolso',
        message:
          'Registramos el reembolso de tu pedido. Si tenés dudas sobre el plazo, escribinos por WhatsApp.',
        tone: 'gray',
      };
    default:
      return {
        label: STATUS_LABELS[order.status] || order.status,
        title: 'Estado de tu pedido',
        message: 'Podés ver todos los detalles y actualizaciones en esta pantalla.',
        tone: 'gray',
      };
  }
}

function StatusIcon({ status, className = 'h-7 w-7' }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': 'true',
  };
  if (status === 'cancelado') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 9 6 6M15 9l-6 6" />
      </svg>
    );
  }
  if (status === 'reembolsado') {
    return (
      <svg {...common}>
        <path d="M4 12a8 8 0 1 0 2.3-5.6" />
        <path d="M4 4v4h4" />
      </svg>
    );
  }
  if (status === 'pagado' || status === 'entregado') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12.5 2.6 2.6L16 9.5" />
      </svg>
    );
  }
  if (status === 'enviado') {
    return (
      <svg {...common}>
        <path d="M3 6.5h11v9H3z" />
        <path d="M14 9.5h3.6l3.4 3.2v2.8h-7z" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17.5" cy="18" r="1.6" />
      </svg>
    );
  }
  if (status === 'listo_retirar') {
    return (
      <svg {...common}>
        <path d="M4 9.5V19h16V9.5" />
        <path d="M3 9.5 5 4h14l2 5.5" />
        <path d="M3 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
        <path d="M10 19v-4h4v4" />
      </svg>
    );
  }
  if (status === 'en_preparacion') {
    return (
      <svg {...common}>
        <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" />
        <path d="m4 8.5 8 4.5 8-4.5M12 13v7" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

function CheckIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function ArrowLeftIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </svg>
  );
}

function RefreshIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" />
      <path d="M20 20v-4h-4" />
    </svg>
  );
}

function BagIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 8h12l-1 12H7L6 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  );
}

function ChatIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.2 8.2 0 0 1-8.2 8.2H7l-4 1.8 1.3-4A8.2 8.2 0 1 1 21 11.5Z" />
      <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
    </svg>
  );
}

function OrderStepper({ steps, states }) {
  const reached = (state) => state === 'done' || state === 'current';
  return (
    <ol className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-5 sm:gap-2">
      {steps.map((step, index) => {
        const state = states[index] || 'pending';
        const done = state === 'done';
        const current = state === 'current';
        const isReached = reached(state);
        return (
          <li key={step.key} className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-black transition ${
                  isReached
                    ? 'bg-brand-orange text-brand-ink shadow-glow'
                    : 'bg-brand-cream text-brand-ink/45'
                }`}
              >
                {done ? <CheckIcon className="h-3.5 w-3.5" /> : index + 1}
              </span>
              {index < steps.length - 1 ? (
                <span
                  className={`hidden h-0.5 flex-1 rounded-full sm:block ${
                    done ? 'bg-brand-orange' : 'bg-brand-ink/10'
                  }`}
                  aria-hidden="true"
                />
              ) : null}
            </div>
            <p
              className={`mt-1.5 text-[11px] font-extrabold leading-4 sm:text-xs ${
                current
                  ? 'text-brand-orange-ink'
                  : done
                    ? 'text-brand-ink'
                    : 'text-brand-ink/45'
              }`}
            >
              {step.label}
            </p>
            {current ? (
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-brand-orange-ink">
                Ahora
              </p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function InfoTile({ label, children }) {
  return (
    <div className="rounded-2xl border border-brand-ink/10 bg-white px-3.5 py-3">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-brand-ink">{children}</p>
    </div>
  );
}

export default function OrderDetail({
  orderNumber,
  initialVerification = '',
  paymentResult = '',
  settings = {},
}) {
  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  const normalizedOrderNumber = normalizeOrderNumber(orderNumber);
  const [order, setOrder] = useState(null);
  const [verification, setVerification] = useState('');
  const [verificationInput, setVerificationInput] = useState('');
  const [booted, setBooted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [statusChanged, setStatusChanged] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [receiptFile, setReceiptFile] = useState(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const bootRef = useRef(false);
  const orderRef = useRef(null);
  const orderStatus = order?.status || '';

  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  const load = useCallback(
    async (verificationToUse = '') => {
      const trimmed = String(verificationToUse || '').trim();
      const hasSession = useAuthStore.getState().status === 'authenticated';
      if (!trimmed && !hasSession) {
        setBooted(true);
        return;
      }
      setLoading(true);
      setError('');
      setErrorCode('');
      try {
        const query = trimmed ? `?verification=${encodeURIComponent(trimmed)}` : '';
        const data = await apiFetch(
          `/api/storefront/orders/${encodeURIComponent(normalizedOrderNumber)}${query}`
        );
        const nextOrder = data.order;
        const previous = orderRef.current;
        if (
          previous &&
          (previous.status !== nextOrder.status ||
            previous.paymentStatus !== nextOrder.paymentStatus)
        ) {
          setStatusChanged(true);
        }
        setOrder(nextOrder);
        setLastUpdatedAt(new Date());
        if (trimmed) {
          setVerification(trimmed);
          setVerificationInput(trimmed);
          saveOrderVerification(normalizedOrderNumber, trimmed);
        }
      } catch (requestError) {
        setOrder(null);
        setError(
          requestError?.message || 'No pudimos cargar el pedido. Intentá nuevamente en unos segundos.'
        );
        setErrorCode(requestError?.code || '');
        if (requestError?.code === 'ORDER_FORBIDDEN') {
          clearOrderVerification(normalizedOrderNumber);
        }
      } finally {
        setLoading(false);
        setBooted(true);
      }
    },
    [normalizedOrderNumber]
  );

  useEffect(() => {
    if (bootRef.current) return;
    const saved = getOrderVerification(normalizedOrderNumber);
    const initial = String(initialVerification || saved || '').trim();
    if (initial) {
      bootRef.current = true;
      setVerification(initial);
      setVerificationInput(initial);
      load(initial);
      return;
    }
    if (authStatus === 'idle') {
      fetchMe();
      return;
    }
    if (authStatus === 'loading') return;
    bootRef.current = true;
    if (authStatus === 'authenticated' && user) {
      load('');
      return;
    }
    setBooted(true);
  }, [
    authStatus,
    user,
    fetchMe,
    initialVerification,
    normalizedOrderNumber,
    load,
  ]);

  const refresh = useCallback(
    async ({ silent = false } = {}) => {
      const trimmed = String(verification || '').trim();
      const hasSession = useAuthStore.getState().status === 'authenticated';
      if (!trimmed && !hasSession) return;
      if (!silent) {
        setRefreshing(true);
        setActionError('');
      }
      try {
        const query = trimmed ? `?verification=${encodeURIComponent(trimmed)}` : '';
        const data = await apiFetch(
          `/api/storefront/orders/${encodeURIComponent(normalizedOrderNumber)}${query}`
        );
        const nextOrder = data.order;
        const previous = orderRef.current;
        if (
          previous &&
          (previous.status !== nextOrder.status ||
            previous.paymentStatus !== nextOrder.paymentStatus)
        ) {
          setStatusChanged(true);
        }
        setOrder(nextOrder);
        setLastUpdatedAt(new Date());
      } catch (requestError) {
        if (!silent) {
          setActionError(
            requestError?.message || 'No pudimos actualizar el estado. Intentá nuevamente.'
          );
        }
      } finally {
        if (!silent) setRefreshing(false);
      }
    },
    [normalizedOrderNumber, verification]
  );

  useEffect(() => {
    if (!orderStatus) return undefined;
    if (['entregado', 'cancelado', 'reembolsado'].includes(orderStatus)) return undefined;

    const tick = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        refresh({ silent: true });
      }
    };
    const interval = window.setInterval(tick, 15000);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', tick);
    };
  }, [orderStatus, refresh]);

  useEffect(() => {
    if (!statusChanged) return undefined;
    const timeout = window.setTimeout(() => setStatusChanged(false), 10000);
    return () => window.clearTimeout(timeout);
  }, [statusChanged]);

  const submitVerification = (event) => {
    event.preventDefault();
    const value = verificationInput.trim();
    if (!value) {
      setError('Ingresá el email, teléfono o DNI con el que hiciste la compra.');
      setErrorCode('');
      return;
    }
    load(value);
  };

  const cancelOrder = async () => {
    if (
      !window.confirm(
        '¿Cancelar este pedido? El stock reservado se liberará y el pedido quedará cancelado.'
      )
    ) {
      return;
    }
    setCancelling(true);
    setActionError('');
    setActionNotice('');
    try {
      const data = await apiFetch(
        `/api/storefront/orders/${encodeURIComponent(normalizedOrderNumber)}/cancel`,
        {
          method: 'POST',
          body: verification ? { verification } : {},
        }
      );
      setOrder(data.order);
      setLastUpdatedAt(new Date());
      setActionNotice('El pedido fue cancelado. Ya liberamos el stock reservado.');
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
      if (verification) body.append('verification', verification);
      const data = await apiFetch(
        `/api/storefront/orders/${encodeURIComponent(normalizedOrderNumber)}/receipt`,
        { method: 'POST', body }
      );
      setOrder(data.order);
      setLastUpdatedAt(new Date());
      setReceiptFile(null);
      formElement.reset();
      setActionNotice('Comprobante recibido. Lo vamos a revisar y te confirmamos el pago.');
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setUploadingReceipt(false);
    }
  };

  if (!booted) {
    return (
      <div className="mx-auto max-w-5xl space-y-4" aria-label="Cargando seguimiento del pedido">
        <div className="h-56 animate-pulse rounded-[2rem] border border-brand-ink/5 bg-white shadow-soft" />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-64 animate-pulse rounded-[1.75rem] border border-brand-ink/5 bg-white shadow-soft" />
          <div className="h-64 animate-pulse rounded-[1.75rem] border border-brand-ink/5 bg-white shadow-soft" />
        </div>
      </div>
    );
  }

  if (!order) {
    const notFound = errorCode === 'ORDER_NOT_FOUND';
    const helpLink = whatsappUrl(settings, normalizedOrderNumber);
    return (
      <div className="mx-auto max-w-xl">
        <div className="overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-white shadow-soft">
          <div className="relative overflow-hidden bg-brand-ink px-6 py-7 text-white sm:px-8">
            <span
              className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-brand-sun/20 blur-2xl"
              aria-hidden="true"
            />
            <p className="relative text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-sun">
              Seguimiento de pedidos
            </p>
            <h1 className="relative mt-2 text-2xl font-black sm:text-3xl">
              Ver pedido {normalizedOrderNumber}
            </h1>
            <p className="relative mt-2 max-w-md text-sm leading-6 text-white/75">
              No necesitás crear una cuenta. Verificá el pedido con el email, teléfono o DNI
              que usaste al comprar.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {notFound ? (
              <div className="space-y-4">
                <p className="rounded-2xl border border-error/25 bg-brand-rose/60 px-4 py-3 text-sm font-semibold text-brand-coral-ink">
                  No encontramos el pedido {normalizedOrderNumber}. Revisá que el número esté
                  completo (por ejemplo, PP-20261219-1234).
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link href="/seguimiento" className="btn-primary flex-1 text-center">
                    Probar con otro número
                  </Link>
                  <Link href="/productos" className="btn-outline flex-1 text-center">
                    Volver a la tienda
                  </Link>
                </div>
                {helpLink ? (
                  <p className="text-center text-xs text-muted">
                    ¿Tenés dudas?{' '}
                    <a
                      href={helpLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-primary-ink underline"
                    >
                      Escribinos por WhatsApp
                    </a>
                  </p>
                ) : null}
              </div>
            ) : (
              <form onSubmit={submitVerification} className="space-y-4" noValidate>
                <div>
                  <label className="field-label" htmlFor="tracking-verification">
                    Email, teléfono o DNI con el que compraste
                  </label>
                  <input
                    id="tracking-verification"
                    value={verificationInput}
                    onChange={(event) => {
                      setVerificationInput(event.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Ej.: ana@email.com o 11 2345-6789"
                    autoComplete="off"
                    spellCheck={false}
                    className="field-input"
                  />
                  <p className="mt-1.5 text-xs leading-5 text-muted">
                    Lo pedimos solo para proteger tus datos. Si entrás desde el link del email,
                    el campo ya viene completo.
                  </p>
                </div>
                {error ? (
                  <p
                    role="alert"
                    className="rounded-2xl border border-error/25 bg-error/5 px-4 py-3 text-sm font-semibold text-error"
                  >
                    {error}
                  </p>
                ) : null}
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? (
                    <>
                      <Spinner className="h-4 w-4" />
                      Verificando...
                    </>
                  ) : (
                    'Ver mi pedido'
                  )}
                </button>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <Link href="/seguimiento" className="text-primary-ink hover:underline">
                    Probar con otro número de pedido
                  </Link>
                  <Link href="/productos" className="text-muted hover:text-brand-ink">
                    Volver a la tienda
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const paymentApproved = order.paymentStatus === 'aprobado';
  const failedPaymentView =
    !paymentApproved &&
    order.paymentMethod === 'mercadopago' &&
    (order.paymentStatus === 'rechazado' || paymentResult === 'fallido');
  const effectivePaymentStatus = failedPaymentView ? 'rechazado' : order.paymentStatus;
  const statusMeta = getStatusMeta(
    failedPaymentView ? { ...order, paymentStatus: 'rechazado' } : order,
    settings
  );
  const tone = TONES[statusMeta.tone] || TONES.gray;
  const isClosed = ['cancelado', 'reembolsado'].includes(order.status);
  const pickup = order.deliveryMethod === 'pickup';
  const steps = [
    { key: 'pendiente_pago', label: 'Pedido recibido' },
    { key: 'pagado', label: 'Pago confirmado' },
    { key: 'en_preparacion', label: 'En preparación' },
    pickup
      ? { key: 'listo_retirar', label: 'Listo para retirar' }
      : { key: 'enviado', label: 'En camino' },
    { key: 'entregado', label: 'Entregado' },
  ];
  const statusIndex = steps.findIndex((step) => step.key === order.status);
  const progressOrder = steps.map((step) => step.key);
  const currentStatusIndex = progressOrder.indexOf(order.status);
  const activeStatuses = [
    'pendiente_pago',
    'pagado',
    'en_preparacion',
    'listo_retirar',
    'enviado',
    'entregado',
  ];
  const stepStates = steps.map((step, index) => {
    if (index === 0) {
      return activeStatuses.includes(order.status) ? 'done' : 'pending';
    }
    if (step.key === 'pagado') {
      if (paymentApproved) return order.status === 'pagado' ? 'current' : 'done';
      if (order.status === 'pendiente_pago') return 'current';
      if (order.paymentMethod === 'efectivo' && order.status === 'entregado') return 'done';
      return 'pending';
    }
    if (order.status === 'pagado') return 'pending';
    if (currentStatusIndex > index) return 'done';
    if (currentStatusIndex === index) return 'current';
    return 'pending';
  });
  const paymentMethod = order.paymentMethod;
  const paymentMethodLabel =
    PAYMENT_METHOD_LABELS[paymentMethod] || paymentMethod || 'A coordinar';
  const paymentStatusLabel =
    order.status === 'cancelado' && effectivePaymentStatus === 'pendiente'
      ? 'Sin pago'
      : PAYMENT_STATUS_LABELS[effectivePaymentStatus] ||
        effectivePaymentStatus ||
        'Pendiente';
  const paymentTone =
    PAYMENT_STATUS_TONES[effectivePaymentStatus] || PAYMENT_STATUS_TONES.pendiente;
  const bank = settings?.payments?.bank || {};
  const helpLink = whatsappUrl(settings, order.orderNumber);
  const history = [...(Array.isArray(order.statusHistory) ? order.statusHistory : [])].sort(
    (a, b) => new Date(b.at || 0).getTime() - new Date(a.at || 0).getTime()
  );
  const shippingAddress = order.shipping?.address || {};
  const deliveryAddressLine = [
    [shippingAddress.street, shippingAddress.number].filter(Boolean).join(' '),
    shippingAddress.floor,
    shippingAddress.city,
    shippingAddress.province,
    shippingAddress.postalCode ? `CP ${shippingAddress.postalCode}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  const shippingCost = Number(order.shipping?.cost ?? order.totals?.shipping ?? 0);
  const shippingText =
    pickup || order.shipping?.freeShippingApplied || shippingCost <= 0
      ? 'Sin costo'
      : formatCurrency(shippingCost);
  const canCancel = order.status === 'pendiente_pago' && !paymentApproved;

  let resultNotice = null;
  if (paymentResult === 'exitoso') {
    resultNotice = paymentApproved
      ? {
          tone: 'green',
          text: '¡Pago aprobado! Ya estamos preparando tu pedido.',
        }
      : {
          tone: 'amber',
          text: 'Estamos confirmando tu pago con Mercado Pago. En unos segundos se actualiza automáticamente.',
        };
  } else if (paymentResult === 'pendiente') {
    resultNotice = paymentApproved
      ? { tone: 'green', text: '¡Pago aprobado! Ya estamos preparando tu pedido.' }
      : {
          tone: 'amber',
          text: 'Tu pago quedó pendiente de confirmación. Si Mercado Pago lo aprueba, esta pantalla se actualiza sola.',
        };
  }

  const showPaymentCard = !paymentApproved && !isClosed;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-muted">
        <Link
          href="/seguimiento"
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition hover:bg-brand-cream hover:text-brand-ink"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Seguimiento de pedidos
        </Link>
        <div className="flex items-center gap-2">
          {!isClosed ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-teal/25 bg-brand-mint/70 px-2.5 py-1 text-[11px] font-extrabold text-brand-teal-ink">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-teal opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-teal" />
              </span>
              En tiempo real
            </span>
          ) : (
            <span className="rounded-full border border-brand-ink/10 bg-surface px-2.5 py-1 text-[11px] font-extrabold text-brand-ink/60">
              Estado final
            </span>
          )}
          <button
            type="button"
            onClick={() => refresh()}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/10 bg-white px-3 py-1.5 text-[11px] font-extrabold text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink disabled:opacity-60"
          >
            {refreshing ? <Spinner className="h-3.5 w-3.5" /> : <RefreshIcon className="h-3.5 w-3.5" />}
            Actualizar
          </button>
        </div>
      </div>

      <section
        className={`relative overflow-hidden rounded-[2rem] border bg-white p-5 shadow-soft sm:p-7 ${tone.border}`}
      >
        <span
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-sun/15 blur-3xl"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-brand-teal/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${tone.icon}`}
            >
              <StatusIcon status={order.status} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                Pedido {order.orderNumber}
              </p>
              <h1
                className="mt-1 text-2xl font-black leading-tight text-balance text-brand-ink sm:text-3xl"
                aria-live="polite"
              >
                {statusMeta.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-brand-ink/70">
                {statusMeta.message}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold text-muted">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/10 bg-brand-ink/[0.03] px-2.5 py-1">
                  Creado el {formatDate(order.createdAt)}
                </span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${tone.badge}`}>
                  {statusMeta.label}
                </span>
                {statusChanged ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal/15 px-2.5 py-1 text-brand-teal-ink">
                    Se actualizó el estado
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl border border-brand-ink/5 bg-brand-cream/60 px-4 py-3 md:text-right">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Total del pedido
            </p>
            <p className="mt-1 text-2xl font-black text-brand-ink">
              {formatCurrency(order.totals?.total)}
            </p>
            {lastUpdatedAt ? (
              <p className="mt-1 text-[11px] font-semibold text-muted">
                Actualizado {formatTime(lastUpdatedAt)}
              </p>
            ) : null}
          </div>
        </div>

        {resultNotice ? (
          <div
            className={`relative mt-5 rounded-2xl border px-4 py-3 text-sm font-semibold ${TONES[resultNotice.tone].box}`}
          >
            {resultNotice.text}
          </div>
        ) : null}

        {!isClosed && statusIndex >= 0 ? (
          <div className="relative mt-6 border-t border-brand-ink/5 pt-5">
            <OrderStepper steps={steps} states={stepStates} />
          </div>
        ) : null}
      </section>

      {showPaymentCard ? (
        <section className="mt-5 rounded-[1.75rem] border border-brand-orange/20 bg-white p-5 shadow-soft sm:p-6">
          {paymentMethod === 'transferencia' ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                    Pago pendiente
                  </p>
                  <h2 className="mt-1 text-xl font-black text-balance text-brand-ink">
                    Transferí {formatCurrency(order.totals?.total)} y subí tu comprobante
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Cuando recibamos el comprobante, confirmamos el pago y te avisamos. Estos son
                    los datos para transferir:
                  </p>
                </div>
                <span className="rounded-full border border-brand-orange/25 bg-brand-cream px-3 py-1 text-[11px] font-extrabold text-brand-orange-ink">
                  Transferencia bancaria
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {bank.alias ? <InfoTile label="Alias">{bank.alias}</InfoTile> : null}
                {bank.cbu ? <InfoTile label="CBU">{bank.cbu}</InfoTile> : null}
                {bank.accountHolder ? <InfoTile label="Titular">{bank.accountHolder}</InfoTile> : null}
              </div>
              {settings?.payments?.transferInstructions ? (
                <p className="mt-3 text-xs leading-5 text-muted">
                  {settings.payments.transferInstructions}
                </p>
              ) : null}

              <div className="mt-5 rounded-2xl border border-brand-ink/10 bg-brand-cream/50 p-4">
                {order.payment?.receiptUrl ? (
                  <div className="rounded-2xl border border-brand-teal/25 bg-brand-mint/60 p-3">
                    <p className="text-sm font-extrabold text-brand-teal-ink">
                      Comprobante recibido
                    </p>
                    <a
                      href={order.payment.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs font-bold text-primary-ink underline"
                    >
                      Ver comprobante
                    </a>
                    <p className="mt-1 text-xs text-muted">
                      Podés reemplazarlo subiendo uno nuevo.
                    </p>
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-brand-ink/70">
                    Subí el comprobante acá o enviálo por WhatsApp indicando el número de pedido.
                  </p>
                )}

                {order.status === 'cancelado' ? (
                  <p className="mt-3 text-xs text-muted">
                    El pedido está cancelado, no es posible subir un nuevo comprobante.
                  </p>
                ) : (
                  <form
                    onSubmit={uploadReceipt}
                    className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
                  >
                    <div className="min-w-0 flex-1 sm:min-w-[220px]">
                      <label className="field-label" htmlFor="order-receipt">
                        Comprobante de transferencia
                      </label>
                      <input
                        id="order-receipt"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={(event) => setReceiptFile(event.target.files?.[0] || null)}
                        className="field-input file:mr-3 file:rounded-base file:border-0 file:bg-surface file:px-3 file:py-1 file:text-xs file:font-semibold"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!receiptFile || uploadingReceipt}
                      className="btn-primary w-full sm:w-auto"
                    >
                      {uploadingReceipt ? (
                        <>
                          <Spinner className="h-4 w-4" />
                          Subiendo...
                        </>
                      ) : (
                        'Subir comprobante'
                      )}
                    </button>
                  </form>
                )}
              </div>
            </>
          ) : null}

          {paymentMethod === 'efectivo' ? (
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                Pago al retirar
              </p>
              <h2 className="mt-1 text-xl font-black text-balance text-brand-ink">
                Abonás en efectivo cuando retirás tu pedido
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Reservamos tu pedido por{' '}
                <strong className="text-brand-ink">
                  {Number(settings?.payments?.cashReservationHours) || 24} horas
                </strong>
                . Acercate al local con tu número de pedido y aboná{' '}
                <strong className="text-brand-ink">{formatCurrency(order.totals?.total)}</strong>.
              </p>
              {order.expiresAt ? (
                <p className="mt-2 text-xs font-semibold text-brand-orange-ink">
                  Reserva válida hasta el {formatDateTime(order.expiresAt)}.
                </p>
              ) : null}
            </div>
          ) : null}

          {paymentMethod === 'whatsapp' ? (
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                Pago por WhatsApp
              </p>
              <h2 className="mt-1 text-xl font-black text-balance text-brand-ink">
                Coordiná el pago y la entrega por WhatsApp
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Escribinos con tu número de pedido y te respondemos para coordinar el pago y la
                entrega. El pedido queda confirmado cuando lo respondemos.
              </p>
              {helpLink ? (
                <a
                  href={helpLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-4"
                >
                  <ChatIcon />
                  Abrir WhatsApp
                </a>
              ) : null}
            </div>
          ) : null}

          {paymentMethod === 'mercadopago' ? (
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                Mercado Pago
              </p>
              <h2 className="mt-1 text-xl font-black text-balance text-brand-ink">
                {failedPaymentView
                  ? 'El último pago no se completó'
                  : 'Estamos esperando la confirmación de Mercado Pago'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                {failedPaymentView
                  ? 'Mercado Pago rechazó el intento de pago y el pedido no fue confirmado como venta. Si querés reintentar, escribinos por WhatsApp o iniciá una nueva compra.'
                  : 'Si ya pagaste, Mercado Pago nos avisa automáticamente y esta pantalla se actualiza sola. No cierres el pedido hasta ver el pago confirmado.'}
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                {helpLink ? (
                  <a
                    href={helpLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <ChatIcon />
                    Escribinos por WhatsApp
                  </a>
                ) : null}
                <Link href="/productos" className="btn-outline">
                  Volver a la tienda
                </Link>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {actionError ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-error/25 bg-error/5 px-4 py-3 text-sm font-semibold text-error"
        >
          {actionError}
        </p>
      ) : null}
      {actionNotice ? (
        <p
          role="status"
          className="mt-4 rounded-2xl border border-brand-teal/25 bg-brand-mint px-4 py-3 text-sm font-semibold text-brand-teal-ink"
        >
          {actionNotice}
        </p>
      ) : null}

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <section className="rounded-[1.75rem] border border-brand-ink/5 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-black text-brand-ink">Productos</h2>
              <span className="text-xs font-bold text-muted">
                {order.items?.length || 0} {order.items?.length === 1 ? 'producto' : 'productos'}
              </span>
            </div>
            <div className="mt-3 divide-y divide-brand-ink/5">
              {(order.items || []).map((item) => (
                <div key={item._id || `${item.name}-${item.optionId || ''}`} className="flex items-start gap-3 py-3 text-sm">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      className="h-12 w-12 shrink-0 rounded-xl border border-brand-ink/5 bg-brand-cream object-cover"
                    />
                  ) : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-brand-ink/5 bg-brand-cream text-brand-orange-ink">
                      <BagIcon />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-snug text-brand-ink">{item.name}</p>
                    {item.variantLabel ? (
                      <p className="text-xs text-muted">{item.variantLabel}</p>
                    ) : null}
                    <p className="mt-0.5 text-xs text-muted">
                      {item.type === 'bulk'
                        ? `${formatNumber(item.kg, { maximumFractionDigits: 3 })} kg`
                        : `${item.quantity} × ${formatCurrency(item.unitPrice)}`}
                    </p>
                  </div>
                  <strong className="shrink-0 text-brand-ink">
                    {formatCurrency(item.subtotal)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="mt-3 space-y-2 rounded-2xl bg-brand-cream/60 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted">Subtotal</span>
                <span className="font-semibold text-brand-ink">
                  {formatCurrency(order.totals?.subtotal)}
                </span>
              </div>
              {Number(order.totals?.discount) > 0 ? (
                <div className="flex justify-between gap-3">
                  <span className="text-muted">
                    Descuento{order.coupon?.code ? ` (${order.coupon.code})` : ''}
                  </span>
                  <span className="font-semibold text-brand-teal-ink">
                    -{formatCurrency(order.totals.discount)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between gap-3">
                <span className="text-muted">Envío</span>
                <span className="font-semibold text-brand-ink">{shippingText}</span>
              </div>
              <div className="flex justify-between gap-3 border-t border-brand-ink/10 pt-2 text-base font-black text-brand-ink">
                <span>Total</span>
                <span>{formatCurrency(order.totals?.total)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-[1.75rem] border border-brand-ink/5 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black text-brand-ink">Historial del pedido</h2>
              <span className="text-[11px] font-semibold text-muted">
                Cada cambio queda registrado con fecha y hora
              </span>
            </div>
            {history.length ? (
              <ol className="mt-4">
                {history.map((entry, index) => {
                  const label = STATUS_LABELS[entry.status] || entry.status;
                  const note = humanizeHistoryNote(entry.note);
                  const active = index === 0;
                  return (
                    <li
                      key={entry._id || `${entry.status}-${entry.at || index}`}
                      className="relative flex gap-3 pb-5 last:pb-0"
                    >
                      {index < history.length - 1 ? (
                        <span
                          className="absolute left-[6px] top-4 h-full w-px bg-brand-ink/10"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={`relative z-10 mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full ring-4 ${
                          active
                            ? 'bg-brand-orange ring-brand-orange/20'
                            : 'bg-brand-ink/20 ring-transparent'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <p
                            className={`text-sm font-extrabold ${
                              active ? 'text-brand-ink' : 'text-brand-ink/80'
                            }`}
                          >
                            {label}
                          </p>
                          {entry.at ? (
                            <time
                              dateTime={entry.at}
                              className="text-[11px] font-semibold text-muted"
                            >
                              {formatDateTime(entry.at)}
                            </time>
                          ) : null}
                        </div>
                        {note ? (
                          <p className="mt-1 text-xs leading-5 text-muted">{note}</p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-muted">
                Todavía no hay movimientos registrados para este pedido.
              </p>
            )}
          </section>
        </div>

        <aside className="min-w-0 space-y-5">
          <section className="rounded-[1.75rem] border border-brand-ink/5 bg-white p-5 shadow-soft">
            <h2 className="text-base font-black text-brand-ink">Resumen del pago</h2>
            <div className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Medio de pago</span>
                <span className="text-right font-bold text-brand-ink">{paymentMethodLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Estado del pago</span>
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-extrabold ${paymentTone}`}
                >
                  {paymentStatusLabel}
                </span>
              </div>
              {paymentApproved && order.payment?.approvedAt ? (
                <p className="text-xs text-muted">
                  Acreditado el {formatDateTime(order.payment.approvedAt)}
                </p>
              ) : null}
              {order.coupon?.code ? (
                <div className="flex items-center justify-between gap-3 border-t border-brand-ink/5 pt-2.5">
                  <span className="text-muted">Cupón</span>
                  <span className="font-bold text-brand-ink">{order.coupon.code}</span>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3 border-t border-brand-ink/10 pt-2.5 text-base font-black text-brand-ink">
                <span>Total</span>
                <span>{formatCurrency(order.totals?.total)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-[1.75rem] border border-brand-ink/5 bg-white p-5 shadow-soft">
            <h2 className="text-base font-black text-brand-ink">
              {pickup ? 'Retiro en el local' : 'Envío a domicilio'}
            </h2>
            <div className="mt-2 space-y-2 text-sm leading-6 text-brand-ink/75">
              {pickup ? (
                <>
                  {businessAddress(settings) ? (
                    <p className="font-semibold text-brand-ink">{businessAddress(settings)}</p>
                  ) : null}
                  {businessHours(settings).length ? (
                    <div className="space-y-0.5 text-xs text-muted">
                      {businessHours(settings).map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  ) : null}
                  <p className="text-xs text-muted">
                    Te avisamos por email cuando el pedido esté listo para retirar.
                  </p>
                  {mapsUrl(settings) ? (
                    <a
                      href={mapsUrl(settings)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-bold text-primary-ink underline"
                    >
                      Cómo llegar
                    </a>
                  ) : null}
                </>
              ) : (
                <>
                  {deliveryAddressLine ? (
                    <p className="font-semibold text-brand-ink">{deliveryAddressLine}</p>
                  ) : null}
                  {shippingAddress.references ? (
                    <p className="text-xs text-muted">Referencias: {shippingAddress.references}</p>
                  ) : null}
                  {order.shipping?.zoneLabel ? (
                    <p className="text-xs text-muted">Zona: {order.shipping.zoneLabel}</p>
                  ) : null}
                  {settings?.shipping?.estimatedDeliveryText ? (
                    <p className="text-xs text-muted">
                      {settings.shipping.estimatedDeliveryText}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted">Costo de envío: {shippingText}</p>
                </>
              )}
              {order.notes ? (
                <p className="rounded-xl bg-brand-cream/60 px-3 py-2 text-xs text-brand-ink/75">
                  <strong className="text-brand-ink">Notas:</strong> {order.notes}
                </p>
              ) : null}
              <div className="border-t border-brand-ink/5 pt-2 text-xs text-muted">
                <p className="font-bold text-brand-ink">
                  {order.customer?.firstName} {order.customer?.lastName}
                </p>
                {order.customer?.email ? <p className="break-all">{order.customer.email}</p> : null}
                {order.customer?.phone ? <p>{order.customer.phone}</p> : null}
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-[1.75rem] bg-brand-ink p-5 text-white shadow-soft">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-sun text-brand-ink">
              <ChatIcon className="h-5 w-5" />
            </span>
            <h2 className="mt-3 text-base font-black">¿Necesitás ayuda?</h2>
            <p className="mt-1 text-xs leading-5 text-white/70">
              Escribinos con tu número de pedido y te respondemos a la brevedad.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {helpLink ? (
                <a
                  href={helpLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-4 py-2.5 text-xs font-extrabold text-brand-ink transition hover:bg-brand-orange/90"
                >
                  <ChatIcon />
                  Consultar por WhatsApp
                </a>
              ) : null}
              <Link
                href="/productos"
                className="inline-flex items-center justify-center rounded-full border border-white/20 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-white/10"
              >
                Seguir comprando
              </Link>
            </div>
          </section>

          {canCancel ? (
            <section className="rounded-[1.75rem] border border-brand-ink/5 bg-white p-5 shadow-soft">
              <p className="text-xs leading-5 text-muted">
                ¿Ya no querés este pedido? Podés cancelarlo mientras siga pendiente de pago. Se
                libera el stock reservado.
              </p>
              <button
                type="button"
                onClick={cancelOrder}
                disabled={cancelling}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-error/30 px-4 py-2.5 text-xs font-extrabold text-error transition hover:border-error hover:bg-error/5 disabled:opacity-60"
              >
                {cancelling ? (
                  <>
                    <Spinner className="h-4 w-4" />
                    Cancelando...
                  </>
                ) : (
                  'Cancelar pedido'
                )}
              </button>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
