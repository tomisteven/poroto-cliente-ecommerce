'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/format';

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

export default function CustomSubscriptionWizard({
  plan,
  catalog = [],
  settings = {},
  subscriptionSettings = {},
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);
  const [selected, setSelected] = useState([]);
  const [frequencyWeeks, setFrequencyWeeks] = useState(
    plan?.frequencies?.includes(4) ? 4 : plan?.frequencies?.[0] || 4
  );
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [preferredDeliveryDay, setPreferredDeliveryDay] = useState(
    subscriptionSettings.deliveryDays?.[0] || 'Lunes'
  );
  const [contact, setContact] = useState(initialContact);
  const [address, setAddress] = useState(initialAddress);
  const [notes, setNotes] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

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
  const shippingFree = freeShippingMin > 0 && discountedSubtotal >= freeShippingMin;
  const shippingCost = shippingFree ? 0 : shippingFee;
  const shipping = { freeShippingApplied: shippingFree, cost: shippingCost };
  const estimatedTotal = Math.max(subtotal - discount + shippingCost, 0);

  const billingWeeks = Math.max(Number(frequencyWeeks) || 1, 1);
  const now = new Date();
  const weekYear = now.getFullYear();
  const weekMonth = now.getMonth();
  const weekDay = now.getDay();
  const daysInMonth = new Date(weekYear, weekMonth + 1, 0).getDate();
  let weeksInMonth = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    if (new Date(weekYear, weekMonth, day).getDay() === weekDay) weeksInMonth += 1;
  }
  weeksInMonth = Math.max(weeksInMonth, 1);
  const regularCycleTotal = subtotal + shippingCost;
  const weeklyAmount = Math.round(estimatedTotal / billingWeeks);
  const monthlyAmount = Math.round((estimatedTotal / billingWeeks) * weeksInMonth);
  const regularWeeklyAmount = Math.round(regularCycleTotal / billingWeeks);
  const regularMonthlyAmount = Math.round(
    (regularCycleTotal / billingWeeks) * weeksInMonth
  );
  const monthlySavings = Math.max(regularMonthlyAmount - monthlyAmount, 0);

  useEffect(() => {
    setVisibleCount(24);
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

  const updateSelected = (key, field, value) => {
    setSelected((current) =>
      current.map((item) => (item.key === key ? { ...item, [field]: value } : item))
    );
  };

  const removeSelected = (key) => {
    setSelected((current) => current.filter((item) => item.key !== key));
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
    try {
      const data = await apiFetch('/api/storefront/subscriptions/custom', {
        method: 'POST',
        body: {
          contact,
          address,
          frequencyWeeks,
          billingCycle,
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
    const paymentLabel =
      billing.cycle === 'weekly'
        ? `Semanal · ${formatCurrency(billing.weeklyAmount)}`
        : `Mensual · ${formatCurrency(billing.monthlyAmount)}`;
    const paymentNote =
      billing.cycle === 'weekly'
        ? 'por semana'
        : `total del mes (${formatNumber(billing.weeksInMonth || 0, { maximumFractionDigits: 1 })} semanas)`;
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
            <p className="mt-1"><strong>Frecuencia de entrega:</strong> cada {created.subscription.frequencyWeeks} semana{Number(created.subscription.frequencyWeeks) === 1 ? '' : 's'}</p>
            <p className="mt-1"><strong>Forma de pago:</strong> {paymentLabel} {paymentNote}</p>
            <p className="mt-1"><strong>Subtotal:</strong> {formatCurrency(totals.subtotal)}</p>
            <p className="mt-1 text-success">
              <strong>Descuento recurrente ({discountPercent}%):</strong> -{formatCurrency(totals.discount)}
            </p>
            <p className="mt-1"><strong>Envío:</strong> {shippingLabel}</p>
            <p className="mt-2 text-lg font-extrabold"><strong>Total por ciclo:</strong> {formatCurrency(totals.total)}</p>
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
            <Link href="/productos" className="btn-outline w-full">
              Seguir comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <section className="surface-card p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-primary">Paso 1</p>
              <h2 className="mt-1 text-xl font-extrabold">Elegí tus productos</h2>
              <p className="mt-1 text-sm text-muted">
                Sumá lo que consumís siempre. Podés combinar alimentos, piedras y accesorios.
              </p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {discountPercent}% OFF recurrente
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_220px]">
            <input
              className="field-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar alimento, piedras, juguetes..."
              aria-label="Buscar productos"
            />
            <select
              className="field-input"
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

          {!filteredProducts.length ? (
            <p className="mt-5 rounded-base bg-surface p-5 text-sm text-muted">
              No encontramos productos con esa búsqueda.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product) => {
                const unitSelected = selected.find(
                  (item) => item.key === `${product.id}:unit`
                );
                const kgSelected = selected.find(
                  (item) => item.key === `${product.id}:kilo`
                );
                const canSellUnit = product.type === 'unit' && Number(product.stock) > 0;
                const canSellKg =
                  product.saleByKg &&
                  Number(product.pricePerKg) > 0 &&
                  Number(product.stockKg) > 0;
                const isBulk = product.type === 'bulk';

                return (
                  <article key={product.id} className="flex gap-3 rounded-base border border-border p-3">
                    {product.image?.url ? (
                      <img
                        src={product.image.url}
                        alt={product.image.alt || product.name}
                        className="h-16 w-16 shrink-0 rounded-base border border-border object-cover"
                      />
                    ) : (
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-base bg-surface text-2xl">🐾</span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-bold leading-5">{product.name}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {isBulk
                          ? `${formatCurrency(product.price)} / kg · mín. ${formatNumber(product.bulkMinKg, { maximumFractionDigits: 3 })} kg`
                          : `${formatCurrency(product.price)} por unidad${
                              product.saleByKg && product.pricePerKg
                                ? ` · ${formatCurrency(product.pricePerKg)} / kg`
                                : ''
                            }`}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className={`text-[11px] font-semibold ${product.inStock ? 'text-success' : 'text-error'}`}>
                          {!product.inStock
                            ? 'Sin stock'
                            : isBulk
                              ? `Stock: ${formatNumber(product.stock, { maximumFractionDigits: 2 })} kg`
                              : [
                                  Number(product.stock) > 0
                                    ? `${formatNumber(product.stock, { maximumFractionDigits: 2 })} u.`
                                    : null,
                                  product.saleByKg && Number(product.stockKg) > 0
                                    ? `${formatNumber(product.stockKg, { maximumFractionDigits: 2 })} kg`
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {isBulk ? (
                            <button
                              type="button"
                              className="btn-outline px-2.5 py-1.5 text-[11px]"
                              onClick={() => addProduct(product, 'kilo')}
                              disabled={!canSellKg}
                            >
                              {kgSelected ? '+ kg' : 'Agregar kg'}
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn-outline px-2.5 py-1.5 text-[11px]"
                                onClick={() => addProduct(product, 'unit')}
                                disabled={!canSellUnit}
                              >
                                {unitSelected ? '+ unidad' : 'Unidad'}
                              </button>
                              {product.saleByKg ? (
                                <button
                                  type="button"
                                  className="btn-outline px-2.5 py-1.5 text-[11px]"
                                  onClick={() => addProduct(product, 'kilo')}
                                  disabled={!canSellKg}
                                >
                                  {kgSelected ? '+ kg' : 'Por kg'}
                                </button>
                              ) : null}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {visibleCount < filteredProducts.length ? (
            <div className="mt-4 text-center">
              <button
                type="button"
                className="btn-outline px-4 py-2 text-xs"
                onClick={() => setVisibleCount((value) => value + 24)}
              >
                Mostrar más productos
              </button>
            </div>
          ) : null}
        </section>

        <section className="surface-card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Paso 2</p>
          <h2 className="mt-1 text-xl font-extrabold">Elegí la frecuencia</h2>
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
                Cada {frequency} semana{frequency === 1 ? '' : 's'}
              </button>
            ))}
          </div>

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
            <p className="text-sm font-bold">Forma de pago</p>
            <p className="mt-1 text-xs leading-5 text-muted">
              El pago semanal o mensual distribuye el valor del ciclo. La entrega se sigue haciendo
              cada {frequencyWeeks} semana{frequencyWeeks === 1 ? '' : 's'}.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBillingCycle('weekly')}
                className={`rounded-button border px-4 py-2 text-sm font-bold transition ${
                  billingCycle === 'weekly'
                    ? 'border-primary bg-primary text-primary-contrast'
                    : 'border-border bg-background text-text hover:border-primary'
                }`}
              >
                Pagar semanalmente
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-button border px-4 py-2 text-sm font-bold transition ${
                  billingCycle === 'monthly'
                    ? 'border-primary bg-primary text-primary-contrast'
                    : 'border-border bg-background text-text hover:border-primary'
                }`}
              >
                Pagar mensualmente
              </button>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className={`rounded-base border p-3 ${billingCycle === 'weekly' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Semanal</p>
                <p className="mt-1 text-lg font-extrabold">{formatCurrency(weeklyAmount)}</p>
                <p className="text-[11px] text-muted">por semana</p>
              </div>
              <div className={`rounded-base border p-3 ${billingCycle === 'monthly' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Mensual</p>
                <p className="mt-1 text-lg font-extrabold">{formatCurrency(monthlyAmount)}</p>
                <p className="text-[11px] text-muted">
                  total del mes · {formatNumber(weeksInMonth, { maximumFractionDigits: 1 })} semanas
                </p>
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
                <span className="text-muted">Ahorro mensual estimado</span>
                <strong>{formatCurrency(monthlySavings)}</strong>
              </div>
              <p className="mt-2 text-[11px] leading-4 text-muted">
                El cálculo mensual usa las semanas del mes actual según el día de hoy. El pago
                semanal equivale al valor del ciclo dividido por {billingWeeks} semana
                {billingWeeks === 1 ? '' : 's'}.
              </p>
            </div>
          </div>
        </section>

        <section className="surface-card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Paso 3</p>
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
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-[2fr_1fr]">
            <div>
              <label className="field-label" htmlFor="custom-street">Calle *</label>
              <input
                id="custom-street"
                className="field-input"
                required
                value={address.street}
                onChange={(event) => setAddress({ ...address, street: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-number">Número *</label>
              <input
                id="custom-number"
                className="field-input"
                required
                value={address.number}
                onChange={(event) => setAddress({ ...address, number: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-city">Ciudad *</label>
              <input
                id="custom-city"
                className="field-input"
                required
                value={address.city}
                onChange={(event) => setAddress({ ...address, city: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-province">Provincia *</label>
              <input
                id="custom-province"
                className="field-input"
                required
                value={address.province}
                onChange={(event) => setAddress({ ...address, province: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-postal-code">Código postal *</label>
              <input
                id="custom-postal-code"
                className="field-input"
                required
                value={address.postalCode}
                onChange={(event) => setAddress({ ...address, postalCode: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="custom-floor">Piso / depto</label>
              <input
                id="custom-floor"
                className="field-input"
                value={address.floor}
                onChange={(event) => setAddress({ ...address, floor: event.target.value })}
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="field-label" htmlFor="custom-references">Referencias</label>
            <input
              id="custom-references"
              className="field-input"
              value={address.references}
              onChange={(event) => setAddress({ ...address, references: event.target.value })}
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
                <Link href="/terminos-y-condiciones" className="font-semibold text-primary hover:underline">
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
        <h2 className="text-lg font-extrabold">Tu suscripción</h2>
        <div className="mt-4 space-y-3">
          {!selected.length ? (
            <p className="rounded-base bg-surface p-4 text-sm text-muted">
              Todavía no agregaste productos. Elejí al menos uno para ver el precio.
            </p>
          ) : (
            selected.map((item) => (
              <div key={item.key} className="border-b border-border pb-3 last:border-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold leading-5">{item.name}</p>
                  <button
                    type="button"
                    className="text-[11px] font-semibold text-error"
                    onClick={() => removeSelected(item.key)}
                  >
                    Quitar
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="number"
                    min={item.mode === 'kilo' ? 0.1 : 1}
                    step={item.mode === 'kilo' ? item.bulkStepKg || 0.5 : 1}
                    className="field-input h-9 w-24 py-1 text-xs"
                    value={item.mode === 'kilo' ? item.kg : item.quantity}
                    onChange={(event) =>
                      updateSelected(
                        item.key,
                        item.mode === 'kilo' ? 'kg' : 'quantity',
                        event.target.value
                      )
                    }
                  />
                  <span className="text-xs text-muted">{item.mode === 'kilo' ? 'kg' : 'unidad(es)'}</span>
                  <span className="ml-auto text-sm font-bold">{formatCurrency(itemSubtotal(item))}</span>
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
              {shipping.freeShippingApplied ? 'Sin costo' : formatCurrency(shipping.cost)}
            </strong>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-lg font-extrabold">
            <span>Total del ciclo</span>
            <span>{formatCurrency(estimatedTotal)}</span>
          </div>
          {!shipping.freeShippingApplied && freeShippingMin > 0 ? (
            <p className="text-right text-[11px] leading-4 text-muted">
              Te faltan {formatCurrency(Math.max(freeShippingMin - discountedSubtotal, 0))} para
              envío gratis.
            </p>
          ) : null}
        </div>

        <div className="mt-3 rounded-base border border-border p-3 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-muted">Sin suscripción pagarías</span>
            <strong>{formatCurrency(regularMonthlyAmount)} / mes</strong>
          </div>
          <div className="mt-1 flex justify-between gap-2 text-success">
            <span>Con suscripción</span>
            <strong>{formatCurrency(monthlyAmount)} / mes</strong>
          </div>
          <div className="mt-1 flex justify-between gap-2">
            <span className="text-muted">Ahorro mensual estimado</span>
            <strong>{formatCurrency(monthlySavings)}</strong>
          </div>
          <div className="mt-2 flex justify-between gap-2 border-t border-border pt-2">
            <span className="text-muted">Forma de pago elegida</span>
            <strong>
              {billingCycle === 'monthly'
                ? `Mensual (total del mes) · ${formatCurrency(monthlyAmount)}`
                : `Semanal · ${formatCurrency(weeklyAmount)}`}
            </strong>
          </div>
          <p className="mt-1 text-[11px] leading-4 text-muted">
            {billingCycle === 'monthly'
              ? `Calculado con ${formatNumber(weeksInMonth, { maximumFractionDigits: 1 })} semanas de este mes.`
              : 'El pago semanal se calcula sobre el valor del ciclo.'}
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
          El descuento del {discountPercent}% se aplica por ser una suscripción recurrente. El total final
          puede ajustarse si cambia el costo de envío o el precio de algún producto.
        </p>
      </aside>
    </form>
  );
}
