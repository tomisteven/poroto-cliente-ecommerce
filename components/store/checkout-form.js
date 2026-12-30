'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { markPurchasePending, trackBeginCheckout, trackPurchase } from '@/lib/analytics';
import { cartPayload, cartSubtotal, cartWeight, useCartStore } from '@/lib/cart-store';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatNumber } from '@/lib/format';
import { saveOrderVerification, trackingPath } from '@/lib/order-tracking';
import { SITE_URL } from '@/lib/seo';
import LocationPicker from '@/components/store/location-picker';
import Spinner from '@/components/ui/spinner';

const MercadoPagoPaymentBrick = dynamic(
  () => import('@/components/store/mercadopago-payment-brick'),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-40 items-center justify-center gap-2.5 rounded-base border border-dashed border-border bg-surface p-6 text-sm font-semibold text-muted">
        <Spinner className="h-4 w-4" />
        Cargando formulario de pago seguro…
      </div>
    ),
  }
);

const initialCustomer = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dni: '',
};

const initialAddress = {
  street: '',
  number: '',
  floor: '',
  city: '',
  province: '',
  postalCode: '',
  references: '',
};

function ShieldCheckIcon({ className = 'h-4 w-4' }) {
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
      <path d="M12 3 5 6v5c0 4.4 2.9 8.4 7 9.7 4.1-1.3 7-5.3 7-9.7V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function Alert({ children, tone = 'error' }) {
  if (!children) return null;
  return (
    <div
      className={`rounded-base border px-4 py-3 text-sm ${
        tone === 'error'
          ? 'border-error/30 bg-error/5 text-error'
          : 'border-primary/30 bg-primary/5 text-primary-ink'
      }`}
    >
      {children}
    </div>
  );
}

function normalizeWhatsAppNumber(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.replace(/^0+/, '');
  if (digits.length === 10) digits = `549${digits}`;
  return digits;
}

function buildWhatsAppOrderMessage({ order, intro }) {
  const lines = [];
  if (intro) lines.push(intro, '');
  lines.push(`Pedido ${order.orderNumber}`);
  lines.push('');
  lines.push('Productos:');
  (order.items || []).forEach((item) => {
    const detail =
      item.type === 'bulk'
        ? `${formatNumber(item.kg, { maximumFractionDigits: 3 })} kg de ${item.name}`
        : `${item.quantity} x ${item.name}`;
    lines.push(`• ${detail} — ${formatCurrency(item.subtotal)}`);
  });
  lines.push('');
  lines.push(`Subtotal: ${formatCurrency(order.totals?.subtotal)}`);
  if (Number(order.totals?.discount) > 0) {
    if (order.coupon?.code) {
      lines.push(`Cupón ${order.coupon.code}: -${formatCurrency(order.coupon.discount || 0)}`);
    } else {
      lines.push(`Descuento: -${formatCurrency(order.totals.discount)}`);
    }
  }
  if (order.deliveryMethod === 'pickup') {
    lines.push('Entrega: retiro en el local');
    lines.push('Envío: sin costo');
  } else {
    const orderAddress = order.shipping?.address || {};
    const addressLine = [
      orderAddress.street,
      orderAddress.number,
      orderAddress.floor,
      orderAddress.city,
      orderAddress.province,
      orderAddress.postalCode ? `CP ${orderAddress.postalCode}` : '',
    ]
      .filter(Boolean)
      .join(', ');
    lines.push(`Entrega: envío a domicilio — ${addressLine || 'dirección a confirmar'}`);
    const orderShippingCost = Number(order.shipping?.cost) || 0;
    lines.push(
      `Envío: ${
        order.shipping?.freeShippingApplied
          ? 'sin costo'
          : orderShippingCost > 0
            ? formatCurrency(orderShippingCost)
            : 'a coordinar'
      }`
    );
  }
  lines.push(`Total: ${formatCurrency(order.totals?.total)}`);
  lines.push('Pago: a coordinar por WhatsApp');
  lines.push('');
  const orderCustomer = order.customer || {};
  const customerName = `${orderCustomer.firstName || ''} ${orderCustomer.lastName || ''}`.trim();
  lines.push(`Cliente: ${customerName}`);
  lines.push(`Teléfono: ${orderCustomer.phone || ''}`);
  if (orderCustomer.email) lines.push(`Email: ${orderCustomer.email}`);
  const references = order.shipping?.address?.references;
  if (references) lines.push(`Referencias: ${references}`);
  if (order.notes) {
    lines.push('');
    lines.push(`Notas: ${order.notes}`);
  }
  lines.push('');
  lines.push(`Seguí tu pedido en tiempo real: ${SITE_URL}/seguimiento/${order.orderNumber}`);
  return lines.join('\n');
}

export default function CheckoutForm({ settings }) {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  const [mounted, setMounted] = useState(false);
  const [customer, setCustomer] = useState(initialCustomer);
  const [address, setAddress] = useState(initialAddress);
  const [savedAddressId, setSavedAddressId] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('delivery');
  const [paymentMethod, setPaymentMethod] = useState('transferencia');
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [shipping, setShipping] = useState(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [locationCoords, setLocationCoords] = useState({ lat: null, lng: null });
  const [mapSourced, setMapSourced] = useState(false);
  const [whatsappSent, setWhatsappSent] = useState(null);
  const [pendingPayment, setPendingPayment] = useState(null);
  const checkoutTrackedRef = useRef(false);

  const checkoutMode = settings?.checkout?.mode === 'whatsapp' ? 'whatsapp' : 'online';
  const isWhatsapp = checkoutMode === 'whatsapp';
  const payments = useMemo(() => settings?.payments || {}, [settings]);
  const mpBricksAvailable = Boolean(payments.mercadopagoBricksAvailable);
  const isMercadoPagoCard = paymentMethod === 'mercadopago_card';
  const isMercadoPagoRedirect = paymentMethod === 'mercadopago';
  const mpBrickSelected = !isWhatsapp && isMercadoPagoCard && mpBricksAvailable;
  const primaryActionLabel = loading
    ? isWhatsapp
      ? 'Preparando pedido...'
      : mpBrickSelected
        ? 'Reservando pedido...'
        : 'Procesando...'
    : isWhatsapp
      ? 'Enviar pedido por WhatsApp'
      : mpBrickSelected
        ? 'Continuar al pago'
        : isMercadoPagoRedirect
          ? 'Ir a pagar con Mercado Pago'
          : 'Completar compra';
  const actionHelperText = isWhatsapp
    ? 'Al continuar se abre WhatsApp con el resumen. El pedido queda confirmado cuando lo respondemos.'
    : mpBrickSelected
      ? 'Al continuar reservamos tu pedido y pasás a cargar los datos de tu tarjeta. No necesitás cuenta de Mercado Pago.'
      : isMercadoPagoRedirect
        ? 'Al continuar reservamos tu pedido y te llevamos al sitio seguro de Mercado Pago para completar el pago.'
        : 'Al confirmar aceptás nuestros términos y condiciones. Te enviaremos la confirmación por email.';
  const subtotal = cartSubtotal(items);
  const weightKg = cartWeight(items);
  const shippingCost = deliveryMethod === 'pickup' ? 0 : Number(shipping?.cost) || 0;

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!mounted || checkoutTrackedRef.current || !items.length) return;
    checkoutTrackedRef.current = true;
    trackBeginCheckout(items);
  }, [mounted, items]);
  useEffect(() => {
    if (status === 'idle') fetchMe();
  }, [fetchMe, status]);
  useEffect(() => {
    if (user) {
      setCustomer((current) => ({
        ...current,
        firstName: current.firstName || user.name?.split(' ')[0] || '',
        lastName: current.lastName || user.name?.split(' ').slice(1).join(' ') || '',
        email: current.email || user.email || '',
        phone: current.phone || user.phone || '',
        dni: current.dni || user.dni || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    const saved = user?.addresses?.find((item) => item.isDefault) || user?.addresses?.[0];
    if (!saved) return;

    setSavedAddressId(String(saved._id || saved.id || ''));
    setAddress((current) => {
      if (current.street) return current;
      return {
        ...current,
        street: saved.street || '',
        number: saved.number || '',
        floor: saved.floor || '',
        city: saved.city || '',
        province: saved.province || '',
        postalCode: saved.postalCode || '',
        references: saved.references || '',
      };
    });
  }, [user]);

  useEffect(() => {
    if (
      payments.cashOnlyPickup !== false &&
      deliveryMethod === 'delivery' &&
      paymentMethod === 'efectivo'
    ) {
      setPaymentMethod('transferencia');
    }
  }, [deliveryMethod, paymentMethod, payments.cashOnlyPickup]);

  const updateAddressField = (field, value) => {
    setAddress((current) => ({ ...current, [field]: value }));
    if (['street', 'number', 'city', 'province', 'postalCode'].includes(field)) {
      setLocationCoords({ lat: null, lng: null });
    }
    setShipping(null);
    setInfo('');
  };

  const selectSavedAddress = (id) => {
    setSavedAddressId(id);
    const saved = (user?.addresses || []).find(
      (item) => String(item._id || item.id) === String(id)
    );
    if (!saved) return;
    setAddress({
      street: saved.street || '',
      number: saved.number || '',
      floor: saved.floor || '',
      city: saved.city || '',
      province: saved.province || '',
      postalCode: saved.postalCode || '',
      references: saved.references || '',
    });
    setShipping(null);
    setInfo('');
    setMapSourced(false);
    setLocationCoords({ lat: null, lng: null });
  };

  const onMapPick = (location) => {
    setMapSourced(true);
    setLocationCoords({ lat: location.lat, lng: location.lng });
    setAddress((current) => ({
      ...current,
      street: location.street || current.street,
      number: location.number || current.number,
      city: location.city || current.city,
      province: location.province || current.province,
      postalCode: location.postalCode || current.postalCode,
      references:
        location.source === 'search'
          ? current.references
          : current.references ||
            (location.displayName ? `Ubicación: ${location.displayName}` : ''),
    }));
    setShipping(null);
    setInfo('');
    if (deliveryMethod === 'delivery') {
      quote();
    }
  };

  const transferDiscount = useMemo(() => {
    if (isWhatsapp || paymentMethod !== 'transferencia') return 0;
    const base = Math.max(
      subtotal -
        (coupon?.discount || 0) +
        (payments.transferDiscountAppliesToShipping ? shippingCost : 0),
      0
    );
    return Math.round((base * (Number(payments.transferDiscountPercent) || 0)) / 100);
  }, [coupon, isWhatsapp, paymentMethod, payments, shippingCost, subtotal]);

  const total = Math.max(
    subtotal - (coupon?.discount || 0) - transferDiscount + shippingCost,
    0
  );

  if (!mounted) return <div className="surface-card h-64 animate-pulse" />;

  if (whatsappSent) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="surface-card p-8 text-center">
          <p className="text-4xl">💬</p>
          <h2 className="mt-3 text-2xl font-extrabold">Pedido registrado</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Guardamos tu pedido y te abrimos WhatsApp con el resumen. Enviá el mensaje para
            coordinar el pago y la entrega.
          </p>
          <div className="mt-4 rounded-base bg-surface p-4 text-left text-xs text-muted">
            <p>
              <strong className="text-text">Pedido:</strong> {whatsappSent.reference}
            </p>
            <p className="mt-1">
              <strong className="text-text">Total:</strong> {formatCurrency(whatsappSent.total)}
            </p>
            <p className="mt-1">
              <strong className="text-text">Productos:</strong> {whatsappSent.itemCount}
            </p>
          </div>
          <a
            href={whatsappSent.link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-5 block w-full text-center"
          >
            Abrir WhatsApp
          </a>
          <Link
            href={trackingPath(whatsappSent.reference, whatsappSent.email)}
            className="btn-outline mt-2 block w-full text-center"
          >
            Ver estado del pedido
          </Link>
          <button
            type="button"
            onClick={() => {
              setWhatsappSent(null);
              router.push('/productos');
            }}
            className="btn-outline mt-2 w-full"
          >
            Seguir comprando
          </button>
        </div>
        <p className="text-center text-xs text-muted">
          Si WhatsApp no se abrió automáticamente, usá el botón.
        </p>
      </div>
    );
  }

  if (pendingPayment) {
    const trackingUrl = trackingPath(pendingPayment.orderNumber, pendingPayment.email);
    const withPaymentResult = (result) =>
      `${trackingUrl}${trackingUrl.includes('?') ? '&' : '?'}pago=${result}`;
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="surface-card p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">
                Pedido {pendingPayment.orderNumber}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold">Pagá con tarjeta</h2>
            </div>
            <span className="rounded-full bg-surface px-4 py-2 text-sm font-extrabold text-brand-ink">
              {formatCurrency(pendingPayment.total)}
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted">
            Ingresá los datos de tu tarjeta de crédito o débito. No necesitás cuenta de Mercado
            Pago: el pago se procesa de forma segura a través de Mercado Pago.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold text-muted">
            {['Crédito', 'Débito', 'Cuotas', 'Sin cuenta de Mercado Pago'].map((label) => (
              <span
                key={label}
                className="rounded-full border border-brand-ink/10 bg-surface px-2.5 py-1"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="surface-card p-4 sm:p-6">
          <MercadoPagoPaymentBrick
            publicKey={pendingPayment.publicKey}
            orderNumber={pendingPayment.orderNumber}
            amount={pendingPayment.total}
            email={pendingPayment.email}
            customer={pendingPayment.customer}
            onApproved={() => {
              router.push(withPaymentResult('exitoso'));
            }}
            onPending={() => {
              router.push(withPaymentResult('pendiente'));
            }}
          />
        </div>

        <p className="text-center text-xs leading-5 text-muted">
          Tu pedido queda reservado por 1 hora. Si el pago no se completa, podés volver a
          intentarlo desde esta pantalla.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="surface-card p-10 text-center">
        <h2 className="text-xl font-extrabold">No hay productos para pagar</h2>
        <p className="mt-2 text-sm text-muted">Agregá productos al carrito para continuar.</p>
        <Link href="/productos" className="btn-primary mt-6">Ver productos</Link>
      </div>
    );
  }

  const quote = async () => {
    setQuoting(true);
    setError('');
    try {
      const data = await apiFetch('/api/storefront/shipping/quote', {
        method: 'POST',
        body: {
          deliveryMethod,
          ...address,
          lat: locationCoords.lat,
          lng: locationCoords.lng,
          subtotal,
          weightKg,
        },
      });
      setShipping(data);
      setInfo(data.freeShippingApplied ? 'Aplicamos envío sin costo para tu zona.' : '');
    } catch (err) {
      setShipping(null);
      if (isWhatsapp) {
        setInfo('No pudimos calcular el envío automáticamente. Podés coordinarlo por WhatsApp.');
      } else {
        setError(err.message);
      }
    } finally {
      setQuoting(false);
    }
  };

  const applyCoupon = async () => {
    if (applyingCoupon) return;
    setApplyingCoupon(true);
    setError('');
    setInfo('');
    try {
      const data = await apiFetch('/api/storefront/coupons/validate', {
        method: 'POST',
        body: {
          code: couponCode,
          subtotal,
          items: items.map((item) => ({
            productId: item.productId,
            categoryId: item.categoryId,
            categoryIds:
              Array.isArray(item.categoryIds) && item.categoryIds.length
                ? item.categoryIds
                : item.categoryId
                  ? [item.categoryId]
                  : [],
            subtotal:
              item.type === 'bulk' ? item.pricePerKg * item.kg : item.unitPrice * item.quantity,
          })),
        },
      });
      setCoupon(data.coupon);
      setInfo(`Cupón aplicado: ${data.coupon.description || data.coupon.code}`);
    } catch (err) {
      setCoupon(null);
      setError(err.message);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    let waWindow = null;

    try {
      if (isWhatsapp) {
        const number = normalizeWhatsAppNumber(
          settings?.whatsapp?.number || settings?.business?.whatsapp
        );
        if (!number) {
          throw new Error(
            'Todavía no hay un número de WhatsApp configurado para recibir pedidos. Escribinos desde Contacto.'
          );
        }

        // Abrimos la pestaña antes del await para que el navegador no la bloquee.
        waWindow = window.open('', '_blank');

        const shippingPayload =
          deliveryMethod === 'delivery'
            ? {
                ...address,
                ...(Number.isFinite(locationCoords.lat) && Number.isFinite(locationCoords.lng)
                  ? { lat: locationCoords.lat, lng: locationCoords.lng }
                  : {}),
              }
            : {};

        const data = await apiFetch('/api/storefront/orders', {
          method: 'POST',
          body: {
            customer,
            items: cartPayload(items),
            deliveryMethod,
            shipping: shippingPayload,
            paymentMethod: 'whatsapp',
            couponCode: coupon?.code || '',
            notes,
          },
        });

        const order = data.order;
        trackPurchase(order);
        const verification = order.customer?.email || customer.phone || customer.email || '';
        saveOrderVerification(order.orderNumber, verification);
        const message = buildWhatsAppOrderMessage({
          order,
          intro: settings?.checkout?.whatsappMessage || '',
        });
        const link = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

        setWhatsappSent({
          link,
          reference: order.orderNumber,
          total: order.totals?.total,
          itemCount: order.items?.length || items.length,
          email: order.customer?.email || '',
        });
        clear();

        if (waWindow) {
          try {
            waWindow.opener = null;
            waWindow.location.href = link;
          } catch (openError) {
            waWindow = null;
          }
        }
        if (!waWindow) {
          window.open(link, '_blank', 'noopener,noreferrer');
        }
        setLoading(false);
        return;
      }

      if (deliveryMethod === 'delivery' && !shipping) {
        throw new Error('Calculá el costo de envío antes de confirmar el pedido.');
      }

      const data = await apiFetch('/api/storefront/orders', {
        method: 'POST',
        body: {
          customer,
          items: cartPayload(items),
          deliveryMethod,
          shipping: deliveryMethod === 'delivery' ? address : {},
          paymentMethod: isMercadoPagoCard ? 'mercadopago' : paymentMethod,
          mpFlow: isMercadoPagoCard ? 'card' : isMercadoPagoRedirect ? 'checkout' : undefined,
          couponCode: coupon?.code || '',
          notes,
        },
      });

      clear();

      if (data.payment?.initPoint) {
        markPurchasePending(data.order.orderNumber);
        window.location.href = data.payment.initPoint;
        return;
      }

      if (data.payment?.mode === 'brick' && data.payment?.publicKey) {
        const orderVerification = data.order.customer?.email || customer.email;
        saveOrderVerification(data.order.orderNumber, orderVerification);
        markPurchasePending(data.order.orderNumber);
        setPendingPayment({
          orderNumber: data.order.orderNumber,
          total: data.order.totals?.total,
          email: orderVerification,
          publicKey: data.payment.publicKey,
          customer: {
            firstName: customer.firstName,
            lastName: customer.lastName,
            dni: customer.dni,
          },
        });
        setLoading(false);
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      markPurchasePending(data.order.orderNumber);
      router.push(trackingPath(data.order.orderNumber, customer.email));
    } catch (err) {
      if (waWindow && !waWindow.closed) waWindow.close();
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <section className="surface-card p-5">
          <h2 className="text-lg font-extrabold">Tus datos</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="firstName">Nombre</label>
              <input
                id="firstName"
                required
                value={customer.firstName}
                onChange={(e) => setCustomer({ ...customer, firstName: e.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="lastName">Apellido</label>
              <input
                id="lastName"
                required
                value={customer.lastName}
                onChange={(e) => setCustomer({ ...customer, lastName: e.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="email">
                Email {isWhatsapp ? '(opcional)' : ''}
              </label>
              <input
                id="email"
                type="email"
                required={!isWhatsapp}
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="phone">Teléfono</label>
              <input
                id="phone"
                required
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="dni">DNI (opcional)</label>
              <input
                id="dni"
                value={customer.dni}
                onChange={(e) => setCustomer({ ...customer, dni: e.target.value })}
                className="field-input"
              />
            </div>
          </div>
        </section>

        <section className="surface-card p-5">
          <h2 className="text-lg font-extrabold">Entrega</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label
              className={`cursor-pointer rounded-base border p-4 text-sm ${
                deliveryMethod === 'delivery' ? 'border-primary bg-primary/5' : 'border-border'
              }`}
            >
              <input
                type="radio"
                name="delivery"
                value="delivery"
                checked={deliveryMethod === 'delivery'}
                onChange={() => {
                  setDeliveryMethod('delivery');
                  setShipping(null);
                }}
                className="mr-2"
              />
              <strong>Envío a domicilio</strong>
              <p className="mt-1 text-xs text-muted">
                {settings?.shipping?.estimatedDeliveryText || 'Calculamos el costo según tu zona.'}
              </p>
            </label>
            <label
              className={`cursor-pointer rounded-base border p-4 text-sm ${
                deliveryMethod === 'pickup' ? 'border-primary bg-primary/5' : 'border-border'
              }`}
            >
              <input
                type="radio"
                name="delivery"
                value="pickup"
                checked={deliveryMethod === 'pickup'}
                onChange={() => {
                  setDeliveryMethod('pickup');
                  setShipping(null);
                }}
                className="mr-2"
              />
              <strong>Retiro en el local</strong>
              <p className="mt-1 text-xs text-muted">Sin costo. Te avisamos cuando esté listo.</p>
            </label>
          </div>

          {deliveryMethod === 'delivery' ? (
            <div className="mt-4 space-y-3">
              {user?.addresses?.length ? (
                <div>
                  <label className="field-label" htmlFor="saved-address">Usar dirección guardada</label>
                  <select
                    id="saved-address"
                    value={savedAddressId}
                    onChange={(event) => selectSavedAddress(event.target.value)}
                    className="field-input"
                  >
                    <option value="">Elegir una dirección...</option>
                    {user.addresses.map((saved) => {
                      const id = String(saved._id || saved.id || '');
                      return (
                        <option key={id} value={id}>
                          {(saved.label || 'Dirección')} · {saved.street} {saved.number}
                        </option>
                      );
                    })}
                  </select>
                </div>
              ) : null}
              <LocationPicker
                origin={{ lat: settings?.shipping?.originLat, lng: settings?.shipping?.originLng }}
                value={locationCoords}
                onPick={onMapPick}
              />
              <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
                <div>
                  <label className="field-label" htmlFor="street">Calle</label>
                  <input
                    id="street"
                    required
                    value={address.street}
                    onChange={(e) => updateAddressField('street', e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="number">Número</label>
                  <input
                    id="number"
                    required
                    value={address.number}
                    onChange={(e) => updateAddressField('number', e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="city">Ciudad</label>
                  <input
                    id="city"
                    required
                    value={address.city}
                    onChange={(e) => updateAddressField('city', e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="province">Provincia</label>
                  <input
                    id="province"
                    required
                    value={address.province}
                    onChange={(e) => updateAddressField('province', e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="postalCode">Código postal</label>
                  <input
                    id="postalCode"
                    required
                    value={address.postalCode}
                    onChange={(e) => updateAddressField('postalCode', e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="floor">Piso / depto (opcional)</label>
                  <input
                    id="floor"
                    value={address.floor}
                    onChange={(e) => updateAddressField('floor', e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="references">Referencias</label>
                <input
                  id="references"
                  value={address.references}
                  onChange={(e) => updateAddressField('references', e.target.value)}
                  className="field-input"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={quote} disabled={quoting} className="btn-outline">
                  {quoting ? <Spinner className="h-4 w-4" /> : null}
                  {quoting ? 'Calculando...' : 'Calcular envío'}
                </button>
                {shipping ? (
                  <p className="text-sm font-semibold text-primary-ink">
                    {shipping.freeShippingApplied ? 'Envío sin costo' : formatCurrency(shipping.cost)}
                    {shipping.distanceKm != null ? ` · ${shipping.distanceKm} km` : ''}
                  </p>
                ) : isWhatsapp ? (
                  <p className="text-xs text-muted">Si no lo calculás, lo coordinamos por WhatsApp.</p>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>

        <section className="surface-card p-5">
          <h2 className="text-lg font-extrabold">
            {isWhatsapp ? 'Confirmación por WhatsApp' : 'Pago'}
          </h2>
          {isWhatsapp ? (
            <div className="mt-4 rounded-base border border-primary/30 bg-primary/5 p-4 text-sm leading-6">
              <strong>Coordinamos el pago por WhatsApp</strong>
              <p className="mt-1 text-xs leading-5 text-muted">
                Al confirmar se abre WhatsApp con el resumen del pedido. No se realiza ningún cobro
                en la web.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-4 space-y-2">
                {payments.mercadopagoAvailable && mpBricksAvailable ? (
                  <>
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-base border p-4 text-sm ${
                        isMercadoPagoCard ? 'border-primary bg-primary/5' : 'border-border'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value="mercadopago_card"
                        checked={isMercadoPagoCard}
                        onChange={() => setPaymentMethod('mercadopago_card')}
                        className="mt-1"
                      />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <strong>Tarjeta de crédito o débito</strong>
                          <span className="rounded-full bg-brand-mint px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-brand-teal-ink">
                            Sin cuenta MP
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted">
                          Pagás en la tienda con Mercado Pago, sin iniciar sesión.
                        </span>
                      </span>
                    </label>
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-base border p-4 text-sm ${
                        isMercadoPagoRedirect ? 'border-primary bg-primary/5' : 'border-border'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value="mercadopago"
                        checked={isMercadoPagoRedirect}
                        onChange={() => setPaymentMethod('mercadopago')}
                        className="mt-1"
                      />
                      <span className="min-w-0">
                        <strong>Pagar con Mercado Pago</strong>
                        <span className="mt-0.5 block text-xs leading-5 text-muted">
                          Te llevamos al sitio seguro de Mercado Pago para pagar con tu cuenta,
                          saldo o tarjetas guardadas.
                        </span>
                      </span>
                    </label>
                  </>
                ) : payments.mercadopagoAvailable ? (
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-base border p-4 text-sm ${
                      isMercadoPagoRedirect ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="mercadopago"
                      checked={isMercadoPagoRedirect}
                      onChange={() => setPaymentMethod('mercadopago')}
                      className="mt-1"
                    />
                    <span className="min-w-0">
                      <strong>Mercado Pago</strong>
                      <span className="mt-0.5 block text-xs leading-5 text-muted">
                        Tarjetas, dinero en cuenta y más.
                      </span>
                    </span>
                  </label>
                ) : null}
                {payments.transferEnabled !== false ? (
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-base border p-4 text-sm ${
                      paymentMethod === 'transferencia' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="transferencia"
                      checked={paymentMethod === 'transferencia'}
                      onChange={() => setPaymentMethod('transferencia')}
                    />
                    <span>
                      <strong>Transferencia bancaria</strong>
                      <br />
                      <span className="text-xs text-muted">
                        {payments.transferDiscountPercent || 0}% OFF. Enviás el comprobante.
                      </span>
                    </span>
                  </label>
                ) : null}
                {payments.cashEnabled !== false ? (
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-base border p-4 text-sm ${
                      paymentMethod === 'efectivo' ? 'border-primary bg-primary/5' : 'border-border'
                    } ${deliveryMethod !== 'pickup' ? 'opacity-60' : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="efectivo"
                      checked={paymentMethod === 'efectivo'}
                      disabled={deliveryMethod !== 'pickup'}
                      onChange={() => setPaymentMethod('efectivo')}
                    />
                    <span>
                      <strong>Efectivo al retirar</strong>
                      <br />
                      <span className="text-xs text-muted">
                        Sólo para retiro en el local. Reservamos tu pedido.
                      </span>
                    </span>
                  </label>
                ) : null}
              </div>
              {payments.mercadopagoAvailable ? (
                <p className="mt-3 flex items-start gap-2 rounded-base border border-brand-teal/20 bg-brand-mint/50 px-3 py-2.5 text-[11px] font-semibold leading-5 text-brand-teal-ink">
                  <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Pagos protegidos por Mercado Pago. Los datos de tu tarjeta se ingresan en un
                    entorno seguro y no se guardan en Poroto Petshop.
                  </span>
                </p>
              ) : null}
            </>
          )}
          <div className="mt-4">
            <label className="field-label" htmlFor="notes">Notas del pedido (opcional)</label>
            <textarea
              id="notes"
              rows="2"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="field-input"
            />
          </div>
        </section>

        <div className="hidden lg:block">
          {error ? (
            <div className="mb-4">
              <Alert>{error}</Alert>
            </div>
          ) : null}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-sm">
            {loading ? <Spinner className="h-4 w-4" /> : null}
            {primaryActionLabel}
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-muted">{actionHelperText}</p>
        </div>
      </div>

      <aside className="surface-card h-fit p-5">
        <h2 className="text-lg font-extrabold">Resumen</h2>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Subtotal</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          {coupon ? (
            <div className="flex justify-between text-primary-ink">
              <span>Cupón {coupon.code}</span>
              <strong>-{formatCurrency(coupon.discount)}</strong>
            </div>
          ) : null}
          {transferDiscount > 0 ? (
            <div className="flex justify-between text-primary-ink">
              <span>Descuento transferencia</span>
              <strong>-{formatCurrency(transferDiscount)}</strong>
            </div>
          ) : null}
          <div className="flex justify-between">
            <span className="text-muted">Envío</span>
            <strong>
              {deliveryMethod === 'pickup'
                ? 'Sin costo'
                : shipping
                  ? formatCurrency(shipping.cost)
                  : isWhatsapp
                    ? 'A coordinar'
                    : 'A calcular'}
            </strong>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-lg font-extrabold">
            <span>{isWhatsapp ? 'Total estimado' : 'Total'}</span>
            <span>{formatCurrency(total)}</span>
          </div>
          {isWhatsapp && deliveryMethod === 'delivery' && !shipping ? (
            <p className="text-right text-[11px] leading-4 text-muted">
              El envío se coordina por WhatsApp.
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            placeholder="Código de cupón"
            className="field-input"
            aria-label="Cupón"
          />
          <button
            type="button"
            onClick={applyCoupon}
            disabled={applyingCoupon || !couponCode.trim()}
            className="btn-outline shrink-0"
          >
            {applyingCoupon ? <Spinner className="h-4 w-4" /> : null}
            {applyingCoupon ? 'Aplicando...' : 'Aplicar'}
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <Alert>{error}</Alert>
          {info ? <Alert tone="success">{info}</Alert> : null}
        </div>

        <button type="submit" disabled={loading} className="btn-primary mt-4 w-full">
          {loading ? <Spinner className="h-4 w-4" /> : null}
          {primaryActionLabel}
        </button>
        <p className="mt-3 text-xs leading-5 text-muted">{actionHelperText}</p>
      </aside>
    </form>
  );
}
