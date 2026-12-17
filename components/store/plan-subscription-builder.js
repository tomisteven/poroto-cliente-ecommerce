'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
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

function normalizeWhatsApp(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.replace(/^0+/, '');
  if (digits.length === 10) digits = `549${digits}`;
  return digits;
}

function levelLabel(level) {
  return { basico: 'Básico', premium: 'Premium', completo: 'Completo' }[level] || '';
}

function frequencyLabel(frequency) {
  const weeks = Number(frequency) || 1;
  if (weeks === 1) return 'Semanal (1 BOX por semana)';
  if (weeks === 4) return 'Cada 4 semanas';
  return `Cada ${weeks} semanas`;
}

function extraSubtotal(extra) {
  if (extra.modality === 'kilo') {
    return Math.round((Number(extra.pricePerKg) || 0) * (Number(extra.kg) || 0));
  }
  return Math.round((Number(extra.unitPrice) || 0) * (Number(extra.quantity) || 0));
}

function extraWeightKg(extra) {
  if (extra.modality === 'kilo') return Number(extra.kg) || 0;
  return (Number(extra.weightKg) || 0) * (Number(extra.quantity) || 0);
}

function PlanNotice({ plan, site, subscriptionSettings }) {
  const waitlist = normalizeWhatsApp(site?.whatsapp?.number || site?.business?.whatsapp);
  const link = waitlist
    ? `https://wa.me/${waitlist}?text=${encodeURIComponent(
        `Hola, quiero que me avisen cuando esté disponible el plan ${plan.name}.`
      )}`
    : '/contacto';

  return (
    <div className="container-page pb-16">
      <div className="rounded-[2rem] border border-brand-purple/15 bg-white p-7 shadow-soft sm:p-9">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-purple/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-purple-ink">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-purple" aria-hidden="true" />
          {subscriptionSettings.comingSoonBadge || 'Próximamente'}
        </span>
        <h2 className="mt-4 text-2xl font-black leading-tight text-brand-ink sm:text-3xl">
          {subscriptionSettings.comingSoonTitle || 'Estamos preparando el club de suscripciones'}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-ink/70">
          {subscriptionSettings.comingSoonText ||
            'Muy pronto vas a poder elegir este plan y recibir tu pedido en casa.'}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {waitlist ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand-purple-ink"
            >
              Quiero que me avisen
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <Link href="/contacto" className="rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white">
              Quiero que me avisen
            </Link>
          )}
          <Link
            href="/suscripcion#planes"
            className="rounded-full border border-brand-ink/10 bg-brand-cream/60 px-5 py-3 text-sm font-extrabold text-brand-ink/70"
          >
            Ver todos los planes
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PlanSubscriptionBuilder({
  plan,
  site = {},
  subscriptionSettings = {},
  catalog = [],
  comingSoon = false,
}) {
  const variants = useMemo(
    () => (Array.isArray(plan.priceVariants) ? plan.priceVariants : []),
    [plan.priceVariants]
  );
  const defaultVariant = useMemo(
    () =>
      variants.reduce(
        (best, variant) =>
          !best || Number(variant.price) < Number(best.price) ? variant : best,
        null
      ),
    [variants]
  );
  const [variantKey, setVariantKey] = useState(defaultVariant?.key || '');
  const [extras, setExtras] = useState([]);
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [frequencyWeeks, setFrequencyWeeks] = useState(
    Number(plan.frequencies?.[0]) || Number(plan.deliveryFrequencyWeeks) || 1
  );
  const [deliveryDay, setDeliveryDay] = useState(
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

  const variant = variants.find((item) => item.key === variantKey) || variants[0] || null;
  const basePrice = Number(variant?.price) || Number(plan.price) || 0;
  const isWeeklyMonthly = Number(frequencyWeeks) === 1 && (plan.billingPeriod || 'monthly') === 'monthly';
  const boxesPerMonth = isWeeklyMonthly ? 4 : 1;
  const extrasPerDelivery = extras.reduce((sum, item) => sum + extraSubtotal(item), 0);
  const extrasTotal = extrasPerDelivery * boxesPerMonth;
  const discountPercent = Number(plan.discountPercent) || 0;
  const discount = Math.round(((basePrice + extrasTotal) * discountPercent) / 100);
  const discountedSubtotal = Math.max(basePrice + extrasTotal - discount, 0);
  const freeShippingMin = Number(subscriptionSettings.freeShippingMin) || 0;
  const shippingFee = Number(subscriptionSettings.shippingFee) || 0;
  const shippingFree = freeShippingMin > 0 && discountedSubtotal >= freeShippingMin;
  const shipping = shippingFree ? 0 : shippingFee;
  const total = discountedSubtotal + shipping;
  const weightKg = extras.reduce((sum, item) => sum + extraWeightKg(item), 0);

  const variantProductIds = useMemo(
    () =>
      new Set(
        variants.map((item) => String(item.product?.id || item.product || '')).filter(Boolean)
      ),
    [variants]
  );

  const availableExtras = useMemo(() => {
    const term = search.trim().toLowerCase();
    return catalog
      .filter((product) => product.inStock && product.price > 0)
      .filter((product) => !variantProductIds.has(String(product.id)))
      .filter((product) => {
        if (!term) return true;
        return `${product.name} ${product.shortDescription || ''}`.toLowerCase().includes(term);
      })
      .slice(0, visibleCount);
  }, [catalog, search, visibleCount, variantProductIds]);

  const addExtra = (product) => {
    const isKilo = product.type === 'bulk' || (!product.price && product.pricePerKg > 0);
    const key = `${product.id}:${isKilo ? 'kilo' : 'unit'}`;
    setExtras((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        return current.map((item) => {
          if (item.key !== key) return item;
          if (item.modality === 'kilo') {
            const step = Number(product.bulkStepKg) || 0.5;
            return { ...item, kg: Math.round((item.kg + step) * 1000) / 1000 };
          }
          return { ...item, quantity: item.quantity + 1 };
        });
      }
      return [
        ...current,
        {
          key,
          productId: product.id,
          name: product.name,
          modality: isKilo ? 'kilo' : 'unit',
          quantity: isKilo ? 0 : 1,
          kg: isKilo ? Number(product.bulkMinKg) || 0.5 : 0,
          unitPrice: isKilo ? 0 : Number(product.price) || 0,
          pricePerKg: isKilo ? Number(product.pricePerKg) || 0 : 0,
          weightKg: Number(product.weightKg) || 0,
          stepKg: Number(product.bulkStepKg) || 0.5,
          image: product.image?.url || '',
        },
      ];
    });
  };

  const changeExtra = (key, delta) => {
    setExtras((current) =>
      current
        .map((item) => {
          if (item.key !== key) return item;
          if (item.modality === 'kilo') {
            const next = Math.round((Number(item.kg) + delta * (item.stepKg || 0.5)) * 1000) / 1000;
            return { ...item, kg: next };
          }
          return { ...item, quantity: Number(item.quantity) + delta };
        })
        .filter((item) =>
          item.modality === 'kilo' ? Number(item.kg) > 0 : Number(item.quantity) > 0
        )
    );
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
    setLoading(true);
    const whatsappTab = window.open('', '_blank');
    const addressPayload = {
      ...address,
      ...(Number.isFinite(locationCoords.lat) && Number.isFinite(locationCoords.lng)
        ? { lat: locationCoords.lat, lng: locationCoords.lng }
        : {}),
    };
    try {
      const data = await apiFetch(`/api/storefront/subscriptions/plans/${encodeURIComponent(plan.slug)}`, {
        method: 'POST',
        body: {
          variantKey,
          extras: extras.map((item) => ({
            productId: item.productId,
            modality: item.modality,
            quantity: item.modality === 'kilo' ? Number(item.kg) : Number(item.quantity),
            amount: 0,
          })),
          contact,
          address: addressPayload,
          frequencyWeeks: Number(frequencyWeeks),
          billingCycle: 'monthly',
          preferredDeliveryDay: deliveryDay,
          notes,
          termsAccepted,
          consentAccepted,
          paymentMethod: 'transferencia',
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
    const number = normalizeWhatsApp(site.whatsapp?.number || site.business?.whatsapp);
    const message = encodeURIComponent(
      `Hola, acabo de crear la suscripción ${created.subscription.planName}. Referencia: ${created.subscription.id}. Quiero coordinar el pago y la primera entrega.`
    );
    const whatsappUrl = created.whatsapp?.url || (number ? `https://wa.me/${number}?text=${message}` : null);

    return (
      <div className="container-page pb-16">
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-brand-ink/5 bg-white p-8 text-center shadow-soft">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-mint text-brand-teal-ink">
            ✓
          </span>
          <h1 className="mt-4 text-3xl font-black text-brand-ink">Tu suscripción quedó creada</h1>
          <p className="mt-2 text-sm leading-6 text-brand-ink/70">
            Ya recibimos tu pedido. Abrimos WhatsApp para que nos envíes el detalle y coordinemos
            el pago y la primera entrega. Si no se abrió, tocá el botón.
          </p>
          <div className="mt-6 rounded-2xl bg-brand-cream p-4 text-left text-sm text-brand-ink/70">
            <p><strong>Plan:</strong> {created.subscription.planName}</p>
            <p className="mt-1"><strong>Referencia:</strong> {created.subscription.id}</p>
            <p className="mt-1"><strong>Frecuencia:</strong> {frequencyLabel(created.subscription.frequencyWeeks)}</p>
            <p className="mt-1"><strong>Día de entrega:</strong> {created.subscription.preferredDeliveryDay || deliveryDay}</p>
            <p className="mt-1"><strong>Total mensual:</strong> {formatCurrency(created.subscription.totals?.total || total)}</p>
            <p className="mt-2 text-xs leading-5 text-brand-ink/70">
              Las cantidades de tu plan son por semana y el total es mensual.
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-brand-ink px-5 py-3 text-sm font-extrabold text-white"
              >
                Enviar suscripción por WhatsApp
              </a>
            ) : null}
            <Link
              href="/cuenta"
              className="inline-flex items-center justify-center rounded-full bg-brand-purple-ink px-5 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-brand-purple-ink/90"
            >
              Seguir mi suscripción en Mi cuenta
            </Link>
            <Link
              href="/suscripcion#planes"
              className="inline-flex items-center justify-center rounded-full border border-brand-ink/10 bg-brand-cream/60 px-5 py-3 text-sm font-extrabold text-brand-ink/70"
            >
              Volver a los planes
            </Link>
          </div>
          <p className="mt-4 text-xs leading-5 text-brand-ink/70">
            Entrá a Mi cuenta con tu DNI o celular. Si todavía no tenés cuenta, creala en un
            minuto y vas a ver esta suscripción.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page pb-16 pt-2">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div>
          <header className="rounded-[2rem] border border-brand-ink/5 bg-white p-6 shadow-soft sm:p-8">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-ink/10 bg-brand-cream px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-ink/70">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
              {[plan.category?.name || 'Programa de suscripciones', levelLabel(plan.level)]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <h1 className="mt-4 text-3xl font-black leading-tight tracking-[-0.02em] text-brand-ink sm:text-4xl">
              {plan.name}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-brand-ink/70 sm:text-base">
              {plan.description}
            </p>
            <div className="mt-4 rounded-2xl bg-brand-orange px-4 py-3 text-brand-ink">
              <p className="text-sm font-extrabold">
                Suscripción mensual = 1 BOX por semana (4 entregas al mes)
              </p>
              <p className="mt-1 text-xs leading-5 text-brand-ink/80">
                El precio es mensual. Las cantidades de este plan están indicadas por semana y se
                entregan en cada BOX semanal.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-end gap-2">
              <p className="text-3xl font-black text-brand-orange-ink">
                {basePrice > 0 ? formatCurrency(basePrice) : 'A cotizar'}
                <span className="ml-1 text-xs font-bold text-brand-ink/70">/ mes</span>
              </p>
              <span className="pb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
                Precio mensual
              </span>
            </div>
            {plan.includedItems?.length ? (
              <ul className="mt-5 grid gap-2 text-sm text-brand-ink/70 sm:grid-cols-2">
                {plan.includedItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-brand-teal-ink">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          <section className="mt-5 rounded-[2rem] border border-brand-ink/5 bg-white p-6 shadow-soft sm:p-8">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
              Personalizá tu plan
            </p>
            <h2 className="mt-2 text-2xl font-black text-brand-ink">Elegí los detalles</h2>

            {variants.length ? (
              <div className="mt-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
                  Alimento
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {variants.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setVariantKey(option.key)}
                      className={`rounded-2xl border px-4 py-2.5 text-left transition ${
                        variantKey === option.key
                          ? 'border-brand-purple bg-brand-lilac text-brand-purple-ink'
                          : 'border-brand-ink/10 bg-white text-brand-ink/70 hover:border-brand-purple/40'
                      }`}
                    >
                      <span className="block text-sm font-black">{option.label}</span>
                      <span className="mt-0.5 block text-[11px] font-bold">
                        {formatCurrency(option.price)} / mes
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Día de entrega</span>
                <select
                  className="field-input"
                  value={deliveryDay}
                  onChange={(event) => setDeliveryDay(event.target.value)}
                >
                  {(subscriptionSettings.deliveryDays?.length
                    ? subscriptionSettings.deliveryDays
                    : ['Lunes', 'Viernes']
                  ).map((day) => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Frecuencia de entrega</span>
                <select
                  className="field-input"
                  value={frequencyWeeks}
                  onChange={(event) => setFrequencyWeeks(event.target.value)}
                >
                  {(plan.frequencies?.length ? plan.frequencies : [1]).map((frequency) => (
                    <option key={frequency} value={frequency}>
                      {frequencyLabel(frequency)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="mt-2 text-xs leading-5 text-brand-ink/70">
              {isWeeklyMonthly
                ? 'Recibís 1 BOX por semana (4 entregas al mes). Las cantidades del plan son por semana y el precio es mensual.'
                : `Entrega ${frequencyLabel(frequencyWeeks)}. El precio es mensual.`}
            </p>

            {plan.allowExtras !== false && catalog.length ? (
              <div className="mt-6 border-t border-brand-ink/5 pt-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-brand-ink/70">
                      Productos extra
                    </p>
                    <p className="mt-1 text-xs text-brand-ink/70">
                      Sumá lo que quieras a cada entrega. Se cobran por entrega y se multiplican por
                      las entregas del mes.
                    </p>
                  </div>
                  <input
                    className="field-input h-9 max-w-[220px] py-1 text-xs"
                    placeholder="Buscar producto..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {availableExtras.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => addExtra(product)}
                      className="flex items-center gap-3 rounded-2xl border border-brand-ink/5 bg-brand-cream/45 p-3 text-left transition hover:border-brand-orange/40 hover:bg-brand-cream"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-ink/5 bg-white">
                        {product.image?.url ? (
                          <img
                            src={optimizedImageUrl(product.image.url, 160)}
                            alt={product.image.alt || product.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-lg" aria-hidden="true">
                            🐾
                          </span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-black text-brand-ink">
                          {product.name}
                        </span>
                        <span className="mt-0.5 block text-[10px] font-bold text-brand-ink/70">
                          {product.type === 'bulk' || (!product.price && product.pricePerKg)
                            ? `${formatCurrency(product.pricePerKg)} / kg`
                            : formatCurrency(product.price)}
                        </span>
                      </span>
                      <span className="ml-auto text-brand-orange-ink">+</span>
                    </button>
                  ))}
                </div>

                {!availableExtras.length ? (
                  <p className="mt-3 rounded-2xl bg-brand-cream p-4 text-xs text-brand-ink/70">
                    No encontramos productos con esa búsqueda.
                  </p>
                ) : null}
                {catalog.length > visibleCount && search === '' ? (
                  <button
                    type="button"
                    className="mt-3 text-xs font-bold text-brand-purple-ink hover:underline"
                    onClick={() => setVisibleCount((value) => value + 12)}
                  >
                    Ver más productos
                  </button>
                ) : null}

                {extras.length ? (
                  <div className="mt-4 space-y-2">
                    {extras.map((item) => (
                      <div
                        key={item.key}
                        className="flex flex-wrap items-center gap-2 rounded-2xl bg-brand-lilac/40 px-3 py-2.5 text-xs"
                      >
                        {item.image ? (
                          <img
                            src={optimizedImageUrl(item.image, 96)}
                            alt={item.name}
                            loading="lazy"
                            className="h-9 w-9 shrink-0 rounded-lg border border-white object-cover shadow-sm"
                          />
                        ) : null}
                        <span className="min-w-0 flex-1 truncate font-bold text-brand-ink">
                          {item.name}
                        </span>
                        <button
                          type="button"
                          className="h-7 w-7 rounded-full bg-white font-black text-brand-ink/70"
                          onClick={() => changeExtra(item.key, -1)}
                        >
                          −
                        </button>
                        <span className="w-14 text-center font-bold">
                          {item.modality === 'kilo'
                            ? `${formatNumber(item.kg, { maximumFractionDigits: 2 })} kg`
                            : `${item.quantity} u.`}
                        </span>
                        <button
                          type="button"
                          className="h-7 w-7 rounded-full bg-white font-black text-brand-ink/70"
                          onClick={() => changeExtra(item.key, 1)}
                        >
                          +
                        </button>
                        <span className="w-24 text-right font-black">
                          {formatCurrency(extraSubtotal(item))}
                          <span className="block text-[9px] font-bold uppercase text-brand-ink/70">
                            por entrega
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          {!comingSoon ? (
            <form onSubmit={submit} className="mt-5 rounded-[2rem] border border-brand-ink/5 bg-white p-6 shadow-soft sm:p-8">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
                Datos de entrega
              </p>
              <h2 className="mt-2 text-2xl font-black text-brand-ink">¿Dónde te lo llevamos?</h2>

              <LocationPicker
                origin={{ lat: site?.shipping?.originLat, lng: site?.shipping?.originLng }}
                value={locationCoords}
                onPick={applyPickedLocation}
              />

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">Nombre *</span>
                  <input
                    className="field-input"
                    required
                    value={contact.firstName}
                    onChange={(event) => setContact({ ...contact, firstName: event.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="field-label">Apellido</span>
                  <input
                    className="field-input"
                    value={contact.lastName}
                    onChange={(event) => setContact({ ...contact, lastName: event.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="field-label">Celular *</span>
                  <input
                    className="field-input"
                    required
                    value={contact.phone}
                    onChange={(event) => setContact({ ...contact, phone: event.target.value })}
                    placeholder="11 2345 6789"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Email (opcional)</span>
                  <input
                    type="email"
                    className="field-input"
                    value={contact.email}
                    onChange={(event) => setContact({ ...contact, email: event.target.value })}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="field-label">DNI (opcional)</span>
                  <input
                    className="field-input"
                    inputMode="numeric"
                    value={contact.dni}
                    onChange={(event) => setContact({ ...contact, dni: event.target.value })}
                    placeholder="Ej: 38.456.789"
                  />
                  <span className="mt-1 block text-[11px] leading-4 text-brand-ink/70">
                    Lo usamos para vincular tu suscripción a Mi cuenta. También podés ingresar
                    con tu celular.
                  </span>
                </label>
                <label className="block sm:col-span-2">
                  <span className="field-label">Calle *</span>
                  <input
                    className="field-input"
                    required
                    value={address.street}
                    onChange={(event) => updateAddressField('street', event.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="field-label">Número *</span>
                  <input
                    className="field-input"
                    required
                    value={address.number}
                    onChange={(event) => updateAddressField('number', event.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="field-label">Piso / depto</span>
                  <input
                    className="field-input"
                    value={address.floor}
                    onChange={(event) => updateAddressField('floor', event.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="field-label">Ciudad *</span>
                  <input
                    className="field-input"
                    required
                    value={address.city}
                    onChange={(event) => updateAddressField('city', event.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="field-label">Provincia *</span>
                  <input
                    className="field-input"
                    required
                    value={address.province}
                    onChange={(event) => updateAddressField('province', event.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="field-label">Código postal *</span>
                  <input
                    className="field-input"
                    required
                    value={address.postalCode}
                    onChange={(event) => updateAddressField('postalCode', event.target.value)}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="field-label">Referencias</span>
                  <input
                    className="field-input"
                    value={address.references}
                    onChange={(event) => updateAddressField('references', event.target.value)}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="field-label">Notas</span>
                  <textarea
                    className="field-input min-h-20"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Marca, indicaciones, horario..."
                  />
                </label>
              </div>

              <div className="mt-4 space-y-2 text-xs text-brand-ink/70">
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={termsAccepted}
                    onChange={(event) => setTermsAccepted(event.target.checked)}
                  />
                  <span>
                    Acepto los{' '}
                    <Link href="/terminos-y-condiciones" className="font-bold text-brand-purple-ink hover:underline">
                      términos y condiciones
                    </Link>
                    .
                  </span>
                </label>
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={consentAccepted}
                    onChange={(event) => setConsentAccepted(event.target.checked)}
                  />
                  <span>
                    Autorizo el guardado de mis datos y el contacto para coordinar la suscripción.
                  </span>
                </label>
              </div>

              {error ? (
                <p className="mt-4 rounded-2xl border border-error/20 bg-error/5 p-3 text-xs text-error">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-ink px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-brand-purple-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creando suscripción...' : 'Confirmar suscripción'}
                {!loading ? <span aria-hidden="true">→</span> : null}
              </button>
            </form>
          ) : null}
        </div>

        <aside className="rounded-[2rem] border border-brand-ink/5 bg-white p-5 shadow-soft lg:sticky lg:top-28">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-ink/70">
            Resumen
          </p>
          <h2 className="mt-1 text-xl font-black text-brand-ink">{plan.name}</h2>
          <div className="mt-4 space-y-2 text-sm text-brand-ink/65">
            <div className="flex justify-between gap-3">
              <span>{variant ? `Alimento ${variant.label}` : 'Plan base'}</span>
              <strong>{formatCurrency(basePrice)}</strong>
            </div>
            {extras.map((item) => (
              <div key={item.key} className="flex justify-between gap-3 text-xs">
                <span className="min-w-0 truncate">
                  + {item.name}
                  {item.modality === 'kilo'
                    ? ` (${formatNumber(item.kg, { maximumFractionDigits: 2 })} kg)`
                    : ` (${item.quantity} u.)`}
                </span>
                <strong>
                  {formatCurrency(extraSubtotal(item))}
                  {boxesPerMonth > 1 ? ' / entrega' : ''}
                </strong>
              </div>
            ))}
            {extras.length && boxesPerMonth > 1 ? (
              <p className="text-right text-[10px] leading-4 text-brand-ink/70">
                Extras: {formatCurrency(extrasPerDelivery)} por entrega × {boxesPerMonth} entregas ={' '}
                {formatCurrency(extrasTotal)} / mes
              </p>
            ) : null}
            {discount > 0 ? (
              <div className="flex justify-between gap-3 text-brand-teal-ink">
                <span>Descuento ({discountPercent}%)</span>
                <strong>-{formatCurrency(discount)}</strong>
              </div>
            ) : null}
            <div className="flex justify-between gap-3">
              <span>Envío</span>
              <strong>{shipping === 0 ? 'Sin costo' : formatCurrency(shipping)}</strong>
            </div>
            <div className="flex justify-between border-t border-brand-ink/5 pt-3 text-lg">
              <span className="font-black text-brand-ink">Total mensual</span>
              <strong className="text-brand-ink">{formatCurrency(total)}</strong>
            </div>
            {weightKg > 0 ? (
              <p className="text-right text-[10px] text-brand-ink/70">
                Peso estimado por entrega: {formatNumber(weightKg, { maximumFractionDigits: 2 })} kg
              </p>
            ) : null}
            {shipping > 0 && freeShippingMin > 0 ? (
              <p className="rounded-xl bg-brand-cream p-2 text-[10px] leading-4 text-brand-ink/70">
                Te faltan {formatCurrency(Math.max(freeShippingMin - discountedSubtotal, 0))} para
                tener envío gratis este mes.
              </p>
            ) : null}
          </div>

          <div className="mt-4 rounded-2xl bg-brand-cream p-3 text-xs leading-5 text-brand-ink/70">
            <p><strong className="text-brand-ink">Entrega:</strong> {deliveryDay}</p>
            <p>
              <strong className="text-brand-ink">Frecuencia:</strong> {frequencyLabel(frequencyWeeks)}
            </p>
            <p>
              <strong className="text-brand-ink">Cantidades:</strong> las de cada BOX son por semana.
              El total es mensual.
            </p>
            <p><strong className="text-brand-ink">Pago:</strong> coordinamos por WhatsApp/transferencia</p>
          </div>

          <div className="relative mt-3 rounded-2xl border border-brand-purple/15 bg-brand-lilac/50 p-4 transition hover:border-brand-purple/35 hover:bg-brand-lilac/70">
            <span className="inline-flex rounded-full bg-brand-purple-ink px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-white">
              25% OFF
            </span>
            <p className="mt-2 text-sm font-black text-brand-ink">¿Querés armarla a tu medida?</p>
            <p className="mt-1 text-xs leading-5 text-brand-ink/70">
              Elegí tus productos y aprovechá el descuento recurrente en cada entrega.
            </p>
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-brand-purple-ink">
              Armar mi BOX a medida →
            </span>
            <Link
              href="/suscripcion/personalizada"
              className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple"
              aria-label="Armar mi BOX a medida"
            >
              <span className="sr-only">Armar mi BOX a medida</span>
            </Link>
          </div>

          <Link
            href="/suscripcion#planes"
            className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-brand-ink/10 bg-brand-cream/60 px-4 py-2.5 text-xs font-extrabold text-brand-ink/65"
          >
            Comparar otros planes
          </Link>
        </aside>
      </div>

      {comingSoon ? <PlanNotice plan={plan} site={site} subscriptionSettings={subscriptionSettings} /> : null}
    </div>
  );
}
