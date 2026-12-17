'use client';

import Link from 'next/link';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatNumber } from '@/lib/format';
import { optimizedImageUrl } from '@/lib/images';
import LocationPicker from '@/components/store/location-picker';

const initialContact = {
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

function itemSubtotal(item) {
  if (item.mode === 'kilo') {
    return Math.round((Number(item.pricePerKg) || 0) * (Number(item.kg) || 0));
  }
  return Math.round((Number(item.unitPrice) || 0) * (Number(item.quantity) || 0));
}

function normalizeWhatsApp(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.replace(/^0+/, '');
  if (digits.length === 10) digits = `549${digits}`;
  return digits;
}

function frequencyLabel(frequency) {
  const weeks = Number(frequency) || 1;
  if (weeks === 1) return 'Todas las semanas (semanal)';
  return `Cada ${weeks} semanas`;
}

function QuantityControl({ item, onChange, onRemove }) {
  const isKg = item.mode === 'kilo';
  return (
    <div className="rounded-2xl border border-primary/25 bg-primary/5 p-2">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onChange(-1)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xl font-black text-text shadow-sm transition hover:bg-surface"
          aria-label={isKg ? 'Restar kilos' : 'Restar una unidad'}
        >
          −
        </button>
        <div className="min-w-0 text-center">
          <p className="text-sm font-extrabold text-text">
            {isKg
              ? `${formatNumber(item.kg, { maximumFractionDigits: 2 })} kg`
              : `${item.quantity} u.`}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted">En cada BOX</p>
        </div>
        <button
          type="button"
          onClick={() => onChange(1)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xl font-black text-text shadow-sm transition hover:bg-surface"
          aria-label={isKg ? 'Sumar kilos' : 'Sumar una unidad'}
        >
          +
        </button>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="mt-1.5 w-full text-center text-[11px] font-semibold text-muted transition hover:text-error"
      >
        Quitar
      </button>
    </div>
  );
}

export default function CustomSubscriptionWizard({
  plan,
  catalog = [],
  settings = {},
  subscriptionSettings = {},
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [selected, setSelected] = useState([]);
  const [frequencyWeeks, setFrequencyWeeks] = useState(
    plan?.frequencies?.includes(4) ? 4 : plan?.frequencies?.[0] || 4
  );
  const [preferredDeliveryDay, setPreferredDeliveryDay] = useState(
    subscriptionSettings.deliveryDays?.[0] || 'Lunes'
  );
  const [contact, setContact] = useState(initialContact);
  const [address, setAddress] = useState(initialAddress);
  const [locationCoords, setLocationCoords] = useState({ lat: null, lng: null });
  const [notes, setNotes] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  useEffect(() => {
    if (authStatus === 'idle') fetchMe();
  }, [authStatus, fetchMe]);

  useEffect(() => {
    if (!user) return;
    setContact((current) => ({
      ...current,
      firstName: current.firstName || user.name?.split(' ')[0] || '',
      lastName: current.lastName || user.name?.split(' ').slice(1).join(' ') || '',
      email: current.email || user.email || '',
      phone: current.phone || user.phone || '',
      dni: current.dni || user.dni || '',
    }));
    const saved =
      user.addresses?.find((item) => item.isDefault) || user.addresses?.[0];
    if (saved) {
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
      if (
        saved.lat !== null &&
        saved.lat !== undefined &&
        saved.lng !== null &&
        saved.lng !== undefined &&
        Number.isFinite(Number(saved.lat)) &&
        Number.isFinite(Number(saved.lng))
      ) {
        setLocationCoords({ lat: Number(saved.lat), lng: Number(saved.lng) });
      }
    }
  }, [user]);

  const categories = useMemo(() => {
    const map = new Map();
    catalog.forEach((product) => {
      if (product.category?.slug) map.set(product.category.slug, product.category.name);
    });
    return [...map.entries()].map(([slug, name]) => ({ slug, name }));
  }, [catalog]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return catalog.filter((product) => {
      if (category && product.category?.slug !== category) return false;
      if (!term) return true;
      return `${product.name} ${product.shortDescription || ''}`.toLowerCase().includes(term);
    });
  }, [catalog, category, search]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const subtotal = useMemo(
    () => selected.reduce((sum, item) => sum + itemSubtotal(item), 0),
    [selected]
  );
  const discountPercent =
    Number(plan?.discountPercent) || Number(subscriptionSettings.customDiscountPercent) || 25;
  const discount = Math.round((subtotal * discountPercent) / 100);
  const freeShippingMin = Number(subscriptionSettings.freeShippingMin) || 0;
  const shippingFee = Number(subscriptionSettings.shippingFee) || 0;
  const discountedSubtotal = Math.max(subtotal - discount, 0);
  const hasProducts = selected.length > 0;
  const shippingFree = hasProducts && freeShippingMin > 0 && discountedSubtotal >= freeShippingMin;
  const shippingCost = hasProducts && !shippingFree ? shippingFee : 0;
  const shipping = {
    freeShippingApplied: shippingFree,
    cost: shippingCost,
    pending: !hasProducts,
  };
  const estimatedTotal = Math.max(subtotal - discount + shippingCost, 0);

  const billingWeeks = Math.max(Number(frequencyWeeks) || 1, 1);
  const monthlyFactor = 4 / billingWeeks;
  const regularCycleTotal = subtotal + shippingCost;
  const monthlyAmount = Math.round(estimatedTotal * monthlyFactor);
  const regularMonthlyAmount = Math.round(regularCycleTotal * monthlyFactor);
  const monthlySavings = Math.max(regularMonthlyAmount - monthlyAmount, 0);

  useEffect(() => {
    setVisibleCount(12);
  }, [search, category]);

  const addProduct = (product, requestedMode) => {
    const mode = requestedMode || (product.type === 'bulk' ? 'kilo' : 'unit');
    if (mode === 'kilo' && !product.saleByKg) return;
    if (mode === 'kilo' && !(Number(product.stockKg) > 0)) return;
    if (mode === 'unit' && !(Number(product.stock) > 0)) return;

    setSelected((current) => {
      const key = `${product.id}:${mode}`;
      const existing = current.find((item) => item.key === key);
      const step = Number(product.bulkStepKg) || 0.5;
      if (existing) {
        return current.map((item) => {
          if (item.key !== key) return item;
          if (mode === 'kilo') {
            return { ...item, kg: Math.round(((Number(item.kg) || 0) + step) * 1000) / 1000 };
          }
          return { ...item, quantity: (Number(item.quantity) || 0) + 1 };
        });
      }
      const startKg =
        product.type === 'bulk' ? Number(product.bulkMinKg) || 0.5 : 1;
      return [
        ...current,
        {
          key,
          productId: product.id,
          name: product.name,
          slug: product.slug,
          productType: product.type,
          mode,
          quantity: mode === 'unit' ? 1 : 0,
          kg: mode === 'kilo' ? startKg : 0,
          unitPrice: mode === 'unit' ? product.price : 0,
          pricePerKg: mode === 'kilo' ? product.pricePerKg : 0,
          weightKg: product.weightKg,
          bulkStepKg: step,
          image: product.image?.url || '',
          stock: mode === 'kilo' ? product.stockKg : product.stock,
        },
      ];
    });
  };

  const changeSelectedQuantity = (key, delta) => {
    setSelected((current) =>
      current
        .map((item) => {
          if (item.key !== key) return item;
          if (item.mode === 'kilo') {
            const step = Number(item.bulkStepKg) || 0.5;
            const nextKg = Math.round(((Number(item.kg) || 0) + delta * step) * 1000) / 1000;
            return { ...item, kg: Math.max(nextKg, 0) };
          }
          return {
            ...item,
            quantity: Math.max((Number(item.quantity) || 0) + delta, 0),
          };
        })
        .filter((item) =>
          item.mode === 'kilo' ? Number(item.kg) > 0 : Number(item.quantity) > 0
        )
    );
  };

  const removeSelected = (key) => {
    setSelected((current) => current.filter((item) => item.key !== key));
  };

  const updateAddressField = (field, value) => {
    setAddress((current) => ({ ...current, [field]: value }));
    if (['street', 'number', 'city', 'province', 'postalCode'].includes(field)) {
      setLocationCoords({ lat: null, lng: null });
    }
  };

  const applyPickedLocation = (location = {}) => {
    const nextLat = Number(location.lat);
    const nextLng = Number(location.lng);
    setLocationCoords({
      lat: Number.isFinite(nextLat) ? nextLat : null,
      lng: Number.isFinite(nextLng) ? nextLng : null,
    });
    setAddress((current) => ({
      ...current,
      street: location.street || current.street,
      number: location.number || current.number,
      city: location.city || current.city,
      province: location.province || current.province,
      postalCode: location.postalCode || current.postalCode,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!selected.length) {
      setError('Agregá al menos un producto a tu suscripción.');
      return;
    }
    if (
      selected.some((item) =>
        item.mode === 'kilo' ? Number(item.kg) <= 0 : Number(item.quantity) <= 0
      )
    ) {
      setError('Revisá las cantidades: tienen que ser mayores a cero.');
      return;
    }
    if (!termsAccepted || !consentAccepted) {
      setError('Aceptá los términos y el guardado de tus datos para continuar.');
      return;
    }

    setLoading(true);
    const whatsappTab = window.open('', '_blank');
    const addressPayload = {
      ...address,
      ...(Number.isFinite(locationCoords.lat) && Number.isFinite(locationCoords.lng)
        ? { lat: locationCoords.lat, lng: locationCoords.lng }
        : {}),
    };
    try {
      const data = await apiFetch('/api/storefront/subscriptions/custom', {
        method: 'POST',
        body: {
          contact,
          address: addressPayload,
          frequencyWeeks,
          billingCycle: 'monthly',
          preferredDeliveryDay,
          items: selected.map((item) => ({
            productId: item.productId,
            modality: item.mode === 'kilo' ? 'kilo' : 'unit',
            quantity: item.mode === 'kilo' ? Number(item.kg) : Number(item.quantity),
          })),
          notes,
          termsAccepted,
          consentAccepted,
        },
      });
      setCreated(data);
      if (data.whatsapp?.url) {
        if (whatsappTab && !whatsappTab.closed) {
          whatsappTab.location.href = data.whatsapp.url;
        } else {
          window.open(data.whatsapp.url, '_blank', 'noopener,noreferrer');
        }
      } else if (whatsappTab) {
        whatsappTab.close();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (requestError) {
      if (whatsappTab) whatsappTab.close();
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  if (created?.subscription) {
    const totals = created.subscription.totals || {};
    const billing = created.subscription.billingPlan || {};
    const shippingQuote = created.quote?.shippingQuote || {};
    const shippingLabel = shippingQuote.pending
      ? 'A coordinar'
      : Number(totals.shipping) > 0
        ? formatCurrency(totals.shipping)
        : 'Sin costo';
    const paymentLabel = `${formatCurrency(totals.total)} por entrega`;
    const paymentNote = frequencyLabel(created.subscription.frequencyWeeks).toLowerCase();
    const monthlySavingsCreated = Math.max(
      (Number(billing.regularMonthlyAmount) || 0) - (Number(billing.monthlyAmount) || 0),
      0
    );
    const whatsappNumber = normalizeWhatsApp(
      settings?.whatsapp?.number || settings?.business?.whatsapp
    );
    const message = encodeURIComponent(
      `Hola, acabo de crear mi suscripción a gusto del cliente. Referencia: ${created.subscription.id}. Quiero coordinar el pago y la primera entrega.`
    );
    const whatsappUrl = created.whatsapp?.url || (whatsappNumber
      ? `https://wa.me/${whatsappNumber}?text=${message}`
      : null);

    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="surface-card p-8 text-center">
          <p className="text-4xl">🎉</p>
          <h2 className="mt-3 text-2xl font-extrabold">¡Tu suscripción quedó creada!</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Ya la recibimos. Abrimos WhatsApp para que nos envíes el detalle y coordinemos el pago
            y la primera entrega. Si no se abrió, tocá el botón.
          </p>
          <div className="mt-5 rounded-base bg-surface p-4 text-left text-sm">
            <p><strong>Referencia:</strong> {created.subscription.id}</p>
            <p className="mt-1"><strong>Frecuencia de entrega:</strong> {frequencyLabel(created.subscription.frequencyWeeks)}</p>
            <p className="mt-1 text-xs text-muted">
              Las cantidades de cada BOX son las que elegiste. El total mensual es equivalente a 4
              semanas.
            </p>
            <p className="mt-1"><strong>Subtotal de cada entrega:</strong> {formatCurrency(totals.subtotal)}</p>
            <p className="mt-1 text-success">
              <strong>Descuento recurrente ({discountPercent}%) en cada entrega:</strong> -{formatCurrency(totals.discount)}
            </p>
            <p className="mt-1"><strong>Envío por entrega:</strong> {shippingLabel}</p>
            <p className="mt-2 text-lg font-extrabold"><strong>Total de cada entrega:</strong> {paymentLabel} ({paymentNote})</p>
            <p className="text-lg font-extrabold text-primary-ink"><strong>Total mensual equivalente:</strong> {formatCurrency(billing.monthlyAmount || totals.total)}</p>
            <div className="mt-3 rounded-base border border-border bg-background p-3">
              <p><strong>Sin suscripción pagarías:</strong> {formatCurrency(billing.regularMonthlyAmount || 0)} por mes</p>
              <p className="text-success"><strong>Con suscripción:</strong> {formatCurrency(billing.monthlyAmount || 0)} por mes</p>
              <p><strong>Ahorro mensual:</strong> {formatCurrency(monthlySavingsCreated)}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-2">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full"
              >
                Enviar suscripción por WhatsApp
              </a>
            ) : null}
            <Link
              href="/cuenta"
              className="inline-flex w-full items-center justify-center rounded-full bg-brand-purple-ink px-5 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-brand-purple-ink/90"
            >
              Seguir mi suscripción en Mi cuenta
            </Link>
            <Link href="/productos" className="btn-outline w-full">
              Seguir comprando
            </Link>
          </div>
          <p className="mt-4 text-xs leading-5 text-muted">
            Entrá a Mi cuenta con tu DNI o celular. Si todavía no tenés cuenta, creala en un
            minuto y vas a ver esta suscripción.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <section className="surface-card p-6 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Paso 1 de 3</p>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Elegí tus productos</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted sm:text-base">
                Sumá lo que consumís siempre. Podés combinar alimentos, piedras y accesorios. Las
                cantidades que elijas son las de cada BOX.
              </p>
            </div>
            <span className="rounded-full bg-primary px-3 py-1.5 text-xs font-extrabold text-primary-contrast">
              {discountPercent}% OFF en cada entrega
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_240px]">
            <input
              className="field-input h-12 text-base"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar alimento, piedras, juguetes..."
              aria-label="Buscar productos"
            />
            <select
              className="field-input h-12 text-base"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filtrar por categoría"
            >
              <option value="">Todas las categorías</option>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>{item.name}</option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-3 text-xs leading-5 text-muted">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-black text-primary-contrast">
              ★
            </span>
            <p>
              <strong className="text-text">Productos exclusivos para suscripción:</strong> aparecen
              primero en la lista y no están a la venta por separado. Más abajo encontrás el catálogo
              completo de la tienda.
            </p>
          </div>

          {!filteredProducts.length ? (
            <div className="mt-5 rounded-2xl border border-border bg-surface p-6 text-sm text-muted">
              No encontramos productos con esa búsqueda. Probá con otra palabra o cambiá la
              categoría.
            </div>
          ) : (
            <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3 sm:px-5">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">
                  Mostrando {visibleProducts.length} de {filteredProducts.length} productos
                </p>
                <p className="text-xs leading-5 text-muted">
                  Tocá <strong className="text-text">Agregar</strong> y ajustá la cantidad con + y −.
                </p>
              </div>

              <div className="divide-y divide-border">
                {visibleProducts.map((product, index) => {
                  const unitItem = selected.find(
                    (item) => item.key === `${product.id}:unit`
                  );
                  const kgItem = selected.find(
                    (item) => item.key === `${product.id}:kilo`
                  );
                  const canSellUnit = product.type === 'unit' && Number(product.stock) > 0;
                  const canSellKg =
                    product.saleByKg &&
                    Number(product.pricePerKg) > 0 &&
                    Number(product.stockKg) > 0;
                  const isBulk = product.type === 'bulk';
                  const priceLine = isBulk
                    ? `${formatCurrency(product.pricePerKg || product.price)} / kg · mínimo ${formatNumber(
                        product.bulkMinKg || 0.5,
                        { maximumFractionDigits: 2 }
                      )} kg`
                    : `${formatCurrency(product.price)} por unidad${
                        product.saleByKg && product.pricePerKg
                          ? ` · ${formatCurrency(product.pricePerKg)} / kg`
                          : ''
                      }`;
                  const stockLine = !product.inStock
                    ? 'Sin stock'
                    : isBulk
                      ? `Disponible: ${formatNumber(product.stock, {
                          maximumFractionDigits: 2,
                        })} kg`
                      : [
                          Number(product.stock) > 0
                            ? `${formatNumber(product.stock, {
                                maximumFractionDigits: 2,
                              })} unidades`
                            : null,
                          product.saleByKg && Number(product.stockKg) > 0
                            ? `${formatNumber(product.stockKg, {
                                maximumFractionDigits: 2,
                              })} kg`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(' · ');
                  const previous = visibleProducts[index - 1];
                  const showExclusiveHeader =
                    product.subscriptionOnly && (index === 0 || !previous?.subscriptionOnly);
                  const showRegularHeader =
                    !product.subscriptionOnly && Boolean(previous?.subscriptionOnly);
                  const showGroupHeader = showExclusiveHeader || showRegularHeader;

                  return (
                    <Fragment key={product.id}>
                      {showGroupHeader ? (
                        <div
                          className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 ${
                            product.subscriptionOnly ? 'bg-primary/5' : 'bg-surface'
                          }`}
                        >
                          <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary-ink">
                              {product.subscriptionOnly
                                ? 'Exclusivos para suscripción'
                                : 'Catálogo completo'}
                            </p>
                            <p className="mt-0.5 text-xs leading-5 text-muted">
                              {product.subscriptionOnly
                                ? 'Creados especialmente para tu BOX. No se venden sueltos.'
                                : 'Todos los productos de la tienda, también disponibles para tu suscripción.'}
                            </p>
                          </div>
                          {product.subscriptionOnly ? (
                            <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-primary-contrast">
                              Solo suscripción
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                      <article className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                      <div className="flex min-w-0 flex-1 items-start gap-4">
                        {product.image?.url ? (
                          <img
                            src={optimizedImageUrl(product.image.url, 200)}
                            alt={product.image.alt || product.name}
                            className="h-20 w-20 shrink-0 rounded-2xl border border-border object-cover sm:h-24 sm:w-24"
                          />
                        ) : (
                          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-surface text-3xl sm:h-24 sm:w-24">
                            🐾
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {product.category?.name ? (
                              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                                {product.category.name}
                              </p>
                            ) : null}
                            {product.subscriptionOnly ? (
                              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-primary-ink">
                                Exclusivo suscripción
                              </span>
                            ) : null}
                          </div>
                          <h3 className="mt-1 break-words text-base font-black leading-6 text-text sm:text-lg">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-sm leading-6 text-muted">{priceLine}</p>
                          <p
                            className={`mt-1 text-xs font-semibold ${
                              product.inStock ? 'text-success' : 'text-error'
                            }`}
                          >
                            {stockLine}
                          </p>
                        </div>
                      </div>

                      <div className="flex w-full shrink-0 flex-col gap-2 sm:w-[230px]">
                        {canSellUnit ? (
                          unitItem ? (
                            <QuantityControl
                              item={unitItem}
                              onChange={(delta) =>
                                changeSelectedQuantity(unitItem.key, delta)
                              }
                              onRemove={() => removeSelected(unitItem.key)}
                            />
                          ) : (
                            <button
                              type="button"
                              className="btn-primary w-full py-3 text-sm"
                              onClick={() => addProduct(product, 'unit')}
                            >
                              Agregar unidad
                            </button>
                          )
                        ) : null}

                        {canSellKg ? (
                          kgItem ? (
                            <QuantityControl
                              item={kgItem}
                              onChange={(delta) => changeSelectedQuantity(kgItem.key, delta)}
                              onRemove={() => removeSelected(kgItem.key)}
                            />
                          ) : (
                            <button
                              type="button"
                              className={
                                canSellUnit
                                  ? 'btn-outline w-full py-2.5 text-xs'
                                  : 'btn-primary w-full py-3 text-sm'
                              }
                              onClick={() => addProduct(product, 'kilo')}
                            >
                              Agregar por kg
                            </button>
                          )
                        ) : null}

                        {!canSellUnit && !canSellKg ? (
                          <button
                            type="button"
                            disabled
                            className="btn-outline w-full cursor-not-allowed py-3 text-sm opacity-60"
                          >
                            Sin stock
                          </button>
                        ) : null}
                      </div>
                      </article>
                    </Fragment>
                  );
                })}
              </div>
            </div>
          )}

          {visibleCount < filteredProducts.length ? (
            <div className="mt-4 text-center">
              <button
                type="button"
                className="btn-outline px-5 py-3 text-sm"
                onClick={() => setVisibleCount((value) => value + 12)}
              >
                Ver más productos ({filteredProducts.length - visibleCount} restantes)
              </button>
            </div>
          ) : null}
        </section>

        <section className="surface-card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Paso 2</p>
          <h2 className="mt-1 text-xl font-extrabold">Elegí el ritmo de entrega</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(plan?.frequencies?.length ? plan.frequencies : [1, 2, 4, 6, 8]).map((frequency) => (
              <button
                key={frequency}
                type="button"
                onClick={() => setFrequencyWeeks(frequency)}
                className={`rounded-button border px-4 py-2 text-sm font-bold transition ${
                  Number(frequencyWeeks) === Number(frequency)
                    ? 'border-primary bg-primary text-primary-contrast'
                    : 'border-border bg-background text-text hover:border-primary'
                }`}
              >
                {frequencyLabel(frequency)}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-5 text-muted">
            Elegí cada cuánto querés recibir tu BOX. Las cantidades que armás son las de cada
            entrega; el precio de tu BOX se cobra con la frecuencia elegida y el total mensual es
            equivalente a 4 semanas.
          </p>

          <div className="mt-4">
            <label className="field-label" htmlFor="custom-delivery-day">Día de entrega</label>
            <select
              id="custom-delivery-day"
              className="field-input"
              value={preferredDeliveryDay}
              onChange={(event) => setPreferredDeliveryDay(event.target.value)}
            >
              {(subscriptionSettings.deliveryDays?.length
                ? subscriptionSettings.deliveryDays
                : ['Lunes', 'Viernes']
              ).map((day) => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-muted">
              Coordinamos la entrega para el día elegido.
            </p>
          </div>

          <div className="mt-5 border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold">Resumen de tu BOX</p>
              <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-extrabold text-primary-contrast">
                {discountPercent}% OFF
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-muted">
              El precio que ves abajo es el de cada entrega. Tu BOX se entrega{' '}
              {frequencyLabel(frequencyWeeks).toLowerCase()}. El total mensual es equivalente a 4
              semanas.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-base border border-border p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">
                  Precio de cada BOX
                </p>
                <p className="mt-1 text-lg font-extrabold">{formatCurrency(estimatedTotal)}</p>
                <p className="text-[11px] text-muted">
                  {frequencyLabel(frequencyWeeks).toLowerCase()}
                </p>
              </div>
              <div className="rounded-base border border-primary/20 bg-primary/5 p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">
                  Total mensual equivalente
                </p>
                <p className="mt-1 text-lg font-extrabold">{formatCurrency(monthlyAmount)}</p>
                <p className="text-[11px] text-muted">equivalente a 4 semanas</p>
              </div>
            </div>

            <div className="mt-3 rounded-base bg-surface p-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted">Sin suscripción pagarías</span>
                <strong>{formatCurrency(regularMonthlyAmount)} / mes</strong>
              </div>
              <div className="mt-1 flex justify-between gap-3 text-success">
                <span>Con suscripción</span>
                <strong>{formatCurrency(monthlyAmount)} / mes</strong>
              </div>
              <div className="mt-1 flex justify-between gap-3">
                <span className="text-muted">Ahorrás</span>
                <strong className="text-success">{formatCurrency(monthlySavings)} / mes</strong>
              </div>
              <p className="mt-2 text-[11px] leading-4 text-muted">
                El {discountPercent}% se aplica en cada entrega sobre el subtotal de productos. El
                envío se suma aparte.
              </p>
            </div>
          </div>
        </section>

        <section className="surface-card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">Paso 3</p>
          <h2 className="mt-1 text-xl font-extrabold">Tus datos y entrega</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="custom-first-name">Nombre *</label>
              <input
                id="custom-first-name"
                className="field-input"
                required
                value={contact.firstName}
                onChange={(event) => setContact({ ...contact, firstName: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-last-name">Apellido</label>
              <input
                id="custom-last-name"
                className="field-input"
                value={contact.lastName}
                onChange={(event) => setContact({ ...contact, lastName: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-phone">Celular *</label>
              <input
                id="custom-phone"
                className="field-input"
                required
                value={contact.phone}
                onChange={(event) => setContact({ ...contact, phone: event.target.value })}
                placeholder="Ej: 11 2345 6789"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-email">Email (opcional)</label>
              <input
                id="custom-email"
                type="email"
                className="field-input"
                value={contact.email}
                onChange={(event) => setContact({ ...contact, email: event.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="custom-dni">DNI (opcional)</label>
              <input
                id="custom-dni"
                inputMode="numeric"
                className="field-input"
                value={contact.dni}
                onChange={(event) => setContact({ ...contact, dni: event.target.value })}
                placeholder="Ej: 38.456.789"
              />
              <p className="mt-1 text-[11px] leading-4 text-muted">
                Lo usamos para vincular tu suscripción a Mi cuenta. También podés ingresar con tu
                celular.
              </p>
            </div>
          </div>

          <LocationPicker
            origin={{ lat: settings?.shipping?.originLat, lng: settings?.shipping?.originLng }}
            value={locationCoords}
            onPick={applyPickedLocation}
          />

          <div className="mt-5 grid gap-3 sm:grid-cols-[2fr_1fr]">
            <div>
              <label className="field-label" htmlFor="custom-street">Calle *</label>
              <input
                id="custom-street"
                className="field-input"
                required
                value={address.street}
                onChange={(event) => updateAddressField('street', event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-number">Número *</label>
              <input
                id="custom-number"
                className="field-input"
                required
                value={address.number}
                onChange={(event) => updateAddressField('number', event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-city">Ciudad *</label>
              <input
                id="custom-city"
                className="field-input"
                required
                value={address.city}
                onChange={(event) => updateAddressField('city', event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-province">Provincia *</label>
              <input
                id="custom-province"
                className="field-input"
                required
                value={address.province}
                onChange={(event) => updateAddressField('province', event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-postal-code">Código postal *</label>
              <input
                id="custom-postal-code"
                className="field-input"
                required
                value={address.postalCode}
                onChange={(event) => updateAddressField('postalCode', event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-floor">Piso / depto</label>
              <input
                id="custom-floor"
                className="field-input"
                value={address.floor}
                onChange={(event) => updateAddressField('floor', event.target.value)}
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="field-label" htmlFor="custom-references">Referencias</label>
            <input
              id="custom-references"
              className="field-input"
              value={address.references}
              onChange={(event) => updateAddressField('references', event.target.value)}
              placeholder="Timbre, entre calles, indicaciones..."
            />
          </div>
          <div className="mt-3">
            <label className="field-label" htmlFor="custom-notes">Notas de la suscripción</label>
            <textarea
              id="custom-notes"
              className="field-input min-h-20"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Ej: el alimento debe ser de la marca X, dejar en portería..."
            />
          </div>
        </section>

        <section className="surface-card p-5">
          <h2 className="text-lg font-extrabold">Confirmación</h2>
          <div className="mt-3 space-y-2 text-sm">
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                className="mt-1"
                checked={termsAccepted}
                onChange={(event) => setTermsAccepted(event.target.checked)}
              />
              <span>
                Acepto los{' '}
                <Link href="/terminos-y-condiciones" className="font-semibold text-primary-ink hover:underline">
                  términos y condiciones
                </Link>{' '}
                de la suscripción.
              </span>
            </label>
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                className="mt-1"
                checked={consentAccepted}
                onChange={(event) => setConsentAccepted(event.target.checked)}
              />
              <span>
                Autorizo el guardado de mis datos y el contacto por WhatsApp o email para coordinar la
                suscripción.
              </span>
            </label>
          </div>
        </section>
      </div>

      <aside className="surface-card h-fit p-5 lg:sticky lg:top-28">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">Tu BOX a medida</h2>
          {selected.length ? (
            <span className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-bold text-muted">
              {selected.length} producto{selected.length === 1 ? '' : 's'}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-primary-ink">
          {frequencyLabel(frequencyWeeks)}
        </p>
        <div className="mt-4 space-y-3">
          {!selected.length ? (
            <p className="rounded-base bg-surface p-4 text-sm text-muted">
              Todavía no agregaste productos. Elejí al menos uno para ver el precio.
            </p>
          ) : (
            selected.map((item) => (
              <div key={item.key} className="rounded-2xl border border-border p-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 text-sm font-bold leading-5">{item.name}</p>
                  <strong className="shrink-0 text-sm">{formatCurrency(itemSubtotal(item))}</strong>
                </div>
                <div className="mt-2">
                  <QuantityControl
                    item={item}
                    onChange={(delta) => changeSelectedQuantity(item.key, delta)}
                    onRemove={() => removeSelected(item.key)}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Subtotal</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <div className="flex justify-between text-success">
            <span>Descuento recurrente ({discountPercent}%)</span>
            <strong>-{formatCurrency(discount)}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Envío</span>
            <strong>
              {shipping.pending
                ? 'A calcular'
                : shipping.freeShippingApplied
                  ? 'Sin costo'
                  : formatCurrency(shipping.cost)}
            </strong>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-sm">
            <span className="text-muted">Precio de cada BOX</span>
            <strong>{formatCurrency(estimatedTotal)}</strong>
          </div>
          <div className="flex justify-between text-lg font-extrabold">
            <span>Total mensual equivalente</span>
            <span>{formatCurrency(monthlyAmount)}</span>
          </div>
          <p className="text-right text-[11px] leading-4 text-muted">
            {frequencyLabel(billingWeeks)} · total equivalente a 4 semanas.
          </p>
          {!shipping.pending && !shipping.freeShippingApplied && freeShippingMin > 0 ? (
            <p className="text-right text-[11px] leading-4 text-muted">
              Te faltan {formatCurrency(Math.max(freeShippingMin - discountedSubtotal, 0))} para
              envío gratis.
            </p>
          ) : null}
        </div>

        <div className="mt-3 rounded-base border border-border p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-primary-ink">Descuento recurrente</span>
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-extrabold text-primary-contrast">
              {discountPercent}% OFF
            </span>
          </div>
          {selected.length ? (
            <>
              <div className="mt-2 flex justify-between gap-2">
                <span className="text-muted">Sin suscripción pagarías</span>
                <strong>{formatCurrency(regularMonthlyAmount)} / mes</strong>
              </div>
              <div className="mt-1 flex justify-between gap-2 text-success">
                <span>Con suscripción</span>
                <strong>{formatCurrency(monthlyAmount)} / mes</strong>
              </div>
              <div className="mt-1 flex justify-between gap-2">
                <span className="text-muted">Ahorrás</span>
                <strong className="text-success">{formatCurrency(monthlySavings)} / mes</strong>
              </div>
            </>
          ) : (
            <p className="mt-2 text-muted">
              Agregá productos para ver el descuento y el ahorro mensual.
            </p>
          )}
          <p className="mt-2 flex justify-between gap-2 border-t border-border pt-2">
            <span className="text-muted">Entrega</span>
            <strong>{frequencyLabel(billingWeeks).toLowerCase()}</strong>
          </p>
        </div>

        {error ? (
          <div className="mt-4 rounded-base border border-error/30 bg-error/5 px-3 py-2 text-xs text-error">
            {error}
          </div>
        ) : null}

        <button type="submit" disabled={loading || !selected.length} className="btn-primary mt-4 w-full">
          {loading ? 'Creando suscripción...' : 'Confirmar suscripción'}
        </button>
        <p className="mt-3 text-xs leading-5 text-muted">
          El descuento del {discountPercent}% se aplica en cada entrega sobre el subtotal de
          productos. Las cantidades son las de cada BOX y el total mensual es equivalente a 4
          semanas; puede ajustarse si cambia el costo de envío o el precio de algún producto.
        </p>
      </aside>
    </form>
  );
}
