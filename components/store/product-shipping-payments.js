'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { formatCurrency } from '@/lib/format';

function Icon({ children, className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function TruckIcon(props) {
  return (
    <Icon {...props}>
      <path d="M3 6h11v10H3z" />
      <path d="M14 9h4l3 3v4h-7z" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </Icon>
  );
}

function StoreIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 10v10h16V10" />
      <path d="M3 10 5 4h14l2 6" />
      <path d="M8 20v-6h8v6" />
    </Icon>
  );
}

function ShieldIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3 4.5 6v5.5c0 4.8 3.1 8.1 7.5 9.5 4.4-1.4 7.5-4.7 7.5-9.5V6z" />
      <path d="m9 12 2 2 4-4" />
    </Icon>
  );
}

function LocationIcon(props) {
  return (
    <Icon {...props}>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </Icon>
  );
}

function DeliveryOption({ active, icon, title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-base border p-3 text-left transition ${
        active
          ? 'border-primary bg-primary/5 text-text shadow-sm'
          : 'border-border bg-background text-muted hover:border-primary/50'
      }`}
    >
      <span className={`flex items-center gap-2 text-sm font-bold ${active ? 'text-primary-ink' : ''}`}>
        {icon}
        {title}
      </span>
      <span className="mt-1 block text-[11px] leading-4 text-muted">{description}</span>
    </button>
  );
}

function formatHours(hours = []) {
  return (Array.isArray(hours) ? hours : [])
    .filter((entry) => !entry.closed && entry.open && entry.close)
    .map((entry) => `${entry.day}: ${entry.open} a ${entry.close}`)
    .join(' · ');
}

export default function ProductShippingPayments({
  product,
  settings = {},
  subtotal = 0,
  weightKg = 0,
  embedded = false,
}) {
  const shipping = settings.shipping || {};
  const payments = settings.payments || {};
  const business = settings.business || {};
  const deliveryEnabled = shipping.deliveryEnabled !== false;
  const pickupEnabled = shipping.pickupEnabled !== false;
  const freeShippingMin = Number(shipping.freeShippingMin) || 0;
  const maxDistanceKm = Number(shipping.maxDistanceKm) || 0;
  const transferDiscount = Number(payments.transferDiscountPercent) || 0;

  const [method, setMethod] = useState(deliveryEnabled ? 'delivery' : 'pickup');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [coords, setCoords] = useState(null);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    setQuote(null);
    setError('');
  }, [subtotal, weightKg, method, postalCode, city]);

  const freeShippingGap = Math.max(freeShippingMin - Number(subtotal || 0), 0);
  const hoursText = formatHours(business.hours);

  const quoteDelivery = async (nextCoords = coords) => {
    if (!nextCoords && (!postalCode.trim() || !city.trim())) {
      setError('Ingresá tu código postal y localidad para calcular el envío.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await apiFetch('/api/storefront/shipping/quote', {
        method: 'POST',
        body: {
          deliveryMethod: 'delivery',
          postalCode,
          city,
          lat: nextCoords?.lat,
          lng: nextCoords?.lng,
          subtotal,
          weightKg,
        },
      });
      setQuote(data);
    } catch (requestError) {
      setQuote(null);
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no permite usar la ubicación. Ingresá código postal y localidad.');
      return;
    }

    setLocating(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCoords(nextCoords);
        setLocating(false);
        quoteDelivery(nextCoords);
      },
      () => {
        setLocating(false);
        setError(
          'No pudimos obtener tu ubicación. Permití el acceso o completá código postal y localidad.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const changePostalCode = (value) => {
    setPostalCode(value.toUpperCase());
    setCoords(null);
  };

  const changeCity = (value) => {
    setCity(value);
    setCoords(null);
  };

  return (
    <section className={embedded ? '' : 'mt-6 border-t border-border pt-5'}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary-ink">
          <TruckIcon />
        </span>
        <div>
          <h2 className="text-base font-extrabold">Envío y retiro</h2>
          <p className="mt-0.5 text-xs leading-5 text-muted">
            Calculá el costo y elegí cómo recibir tu compra.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {deliveryEnabled ? (
          <DeliveryOption
            active={method === 'delivery'}
            icon={<TruckIcon className="h-4 w-4" />}
            title="Envío a domicilio"
            description={shipping.estimatedDeliveryText || 'Calculamos según tu zona.'}
            onClick={() => setMethod('delivery')}
          />
        ) : null}
        {pickupEnabled ? (
          <DeliveryOption
            active={method === 'pickup'}
            icon={<StoreIcon className="h-4 w-4" />}
            title="Retiro en el local"
            description="Sin costo. Te avisamos cuando esté listo."
            onClick={() => setMethod('pickup')}
          />
        ) : null}
      </div>

      {method === 'delivery' && deliveryEnabled ? (
        <div className="mt-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              value={postalCode}
              onChange={(event) => changePostalCode(event.target.value)}
              placeholder="Código postal"
              autoComplete="postal-code"
              maxLength={12}
              className="field-input"
              aria-label="Código postal"
            />
            <input
              value={city}
              onChange={(event) => changeCity(event.target.value)}
              placeholder="Localidad"
              autoComplete="address-level2"
              maxLength={80}
              className="field-input"
              aria-label="Localidad"
            />
            <button
              type="button"
              onClick={() => quoteDelivery()}
              disabled={loading}
              className="btn-primary px-5 py-3 text-xs sm:col-span-2 sm:text-sm"
            >
              {loading ? 'Calculando...' : 'Calcular envío'}
            </button>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locating || loading}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-ink underline-offset-4 hover:underline disabled:opacity-60"
            >
              <LocationIcon className="h-4 w-4" />
              {locating ? 'Ubicando...' : 'Usar mi ubicación'}
            </button>
            {maxDistanceKm > 0 ? (
              <p className="text-[11px] text-muted">Cobertura hasta {maxDistanceKm} km</p>
            ) : null}
          </div>

          {error ? <p className="mt-2 text-xs font-semibold text-error">{error}</p> : null}

          {quote ? (
            <div className="mt-3 rounded-base border border-primary/30 bg-primary/5 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold">
                  {quote.freeShippingApplied ? 'Envío sin costo' : formatCurrency(quote.cost)}
                </p>
                {quote.distanceKm != null ? (
                  <span className="rounded-full bg-background px-2 py-0.5 text-[11px] font-semibold text-muted">
                    {quote.distanceKm} km
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs leading-5 text-muted">
                {quote.zoneLabel ? `${quote.zoneLabel} · ` : ''}
                {quote.estimatedDeliveryText || shipping.estimatedDeliveryText}
              </p>
              {!quote.freeShippingApplied && freeShippingGap > 0 ? (
                <p className="mt-1 text-[11px] font-semibold text-primary-ink">
                  Sumá {formatCurrency(freeShippingGap)} para acceder al envío gratis.
                </p>
              ) : null}
              <p className="mt-1 text-[11px] text-muted">
                Costo estimado. El valor final se confirma con la dirección completa en el checkout.
              </p>
            </div>
          ) : (
            <div className="mt-3 rounded-base bg-surface p-3 text-xs leading-5 text-muted">
              <p>{shipping.estimatedDeliveryText || 'Calculamos el costo según tu zona.'}</p>
              {freeShippingMin > 0 ? (
                <p className="mt-1">
                  {freeShippingGap > 0
                    ? `Envío gratis desde ${formatCurrency(freeShippingMin)}. Te faltan ${formatCurrency(freeShippingGap)}.`
                    : 'Tu compra accede al envío gratis.'}
                </p>
              ) : null}
            </div>
          )}
        </div>
      ) : null}

      {method === 'pickup' && pickupEnabled ? (
        <div className="mt-3 rounded-base bg-surface p-3 text-xs leading-5 text-muted">
          <p className="text-sm font-bold text-text">Retiro sin costo</p>
          {business.address ? (
            <p className="mt-1 flex items-start gap-1.5">
              <LocationIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
              <span>
                {business.address}
                {business.city ? `, ${business.city}` : ''}
              </span>
            </p>
          ) : null}
          <p className="mt-1">Te avisamos por email cuando el pedido esté listo para retirar.</p>
          {hoursText ? <p className="mt-1">Horarios: {hoursText}</p> : null}
          <Link href="/envios" className="mt-2 inline-block font-bold text-primary-ink underline-offset-4 hover:underline">
            Ver horarios y ubicación
          </Link>
        </div>
      ) : null}

      {!deliveryEnabled && !pickupEnabled ? (
        <p className="mt-3 rounded-base bg-surface p-3 text-xs text-muted">
          Consultanos para coordinar la entrega de este producto.
        </p>
      ) : null}

      <div className="mt-4 flex items-start gap-2.5 rounded-base border border-primary/20 bg-primary/5 px-3 py-2.5">
        <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
        <div className="text-[11px] leading-5 text-muted">
          <p>
            <strong className="text-text">Compra protegida.</strong>{' '}
            {transferDiscount > 0
              ? `${transferDiscount}% OFF pagando por transferencia. Elegís el medio de pago en el checkout.`
              : 'Elegís el medio de pago y completás el pago en el checkout.'}
            {product?.inStock === false ? ' Este producto está sin stock.' : ''}
          </p>
          <Link
            href="/politica-de-devoluciones"
            className="mt-1 inline-block font-bold text-primary-ink underline-offset-4 hover:underline"
          >
            Ver política de devoluciones
          </Link>
        </div>
      </div>
    </section>
  );
}
