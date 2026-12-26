'use client';

import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  Pagination,
  Spinner,
} from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import MediaPicker from './media-picker';
import SubscriptionPlanForm, { FREQUENCIES, PLAN_TYPES } from './subscription-plan-form';

const STATUS_OPTIONS = [
  ['pending', 'Pendiente'],
  ['active', 'Activa'],
  ['paused', 'Pausada'],
  ['past_due', 'Pago pendiente'],
  ['cancelled', 'Cancelada'],
];

const STATUS_TONES = {
  pending: 'warning',
  active: 'success',
  paused: 'neutral',
  past_due: 'error',
  cancelled: 'neutral',
};

const DELIVERY_STATUS_LABELS = {
  scheduled: 'Programado',
  paid: 'Pagado',
  preparing: 'En preparación',
  out_for_delivery: 'En reparto',
  delivered: 'Entregado',
  failed: 'Fallido',
  skipped: 'Salteado',
};

const PAYMENT_METHODS = [
  ['mp_preapproval', 'Débito automático MP'],
  ['payment_link', 'Link de pago por ciclo'],
  ['transferencia', 'Transferencia'],
];

const PAYMENT_STATUS_LABELS = {
  pending: 'Pendiente',
  paid: 'Pagado',
  failed: 'Fallido',
  refunded: 'Reembolsado',
};

const EVENT_LABELS = {
  'subscription.created': 'Suscripción creada',
  'subscription.paused': 'Suscripción pausada',
  'subscription.resumed': 'Suscripción reanudada',
  'subscription.cancelled': 'Suscripción cancelada',
  'subscription.skipped': 'Próximo envío salteado',
  'subscription.updated': 'Suscripción actualizada',
  'payment.upcoming': 'Cobro próximo',
  'payment.approved': 'Pago aprobado',
  'payment.failed': 'Pago fallido',
  'payment.recovered': 'Pago recuperado',
  'payment.retry': 'Reintento de pago',
  'delivery.scheduled': 'Entrega programada',
  'delivery.out_for_delivery': 'Entrega en reparto',
  'delivery.delivered': 'Entrega completada',
  'delivery.stock_issue': 'Problema de stock',
  'price.changed': 'Precio actualizado',
  'pet.birthday': 'Cumpleaños de mascota',
};

const TABS = [
  ['plans', 'Planes'],
  ['subscribers', 'Suscriptores'],
  ['custom', 'A gusto del cliente'],
  ['settings', 'Configuración'],
];

function label(options, value) {
  return options.find(([key]) => key === value)?.[1] || value || '—';
}

function planTypeLabel(value) {
  return label(PLAN_TYPES, value);
}

function paymentMethodLabel(value) {
  return label(PAYMENT_METHODS, value);
}

function frequencyLabel(frequency) {
  const weeks = Number(frequency) || 1;
  if (weeks === 1) return 'Semanal (1 BOX por semana · 4 al mes)';
  if (weeks === 4) return 'Cada 4 semanas';
  return `Cada ${weeks} semanas`;
}

function frequencyShort(frequency) {
  const weeks = Number(frequency) || 1;
  if (weeks === 1) return 'Semanal';
  return `Cada ${weeks} sem.`;
}

function frequenciesLabel(frequencies = []) {
  const sorted = [...new Set((frequencies || []).map(Number).filter(Boolean))].sort((a, b) => a - b);
  if (!sorted.length) return '—';
  return sorted
    .map((frequency) => (frequency === 1 ? 'Semanal (4 por mes)' : `Cada ${frequency} sem.`))
    .join(' · ');
}

function formatAddress(address = {}) {
  return [address.street, address.number, address.floor, address.city, address.province]
    .filter(Boolean)
    .join(', ');
}

function settingsToForm(settings = {}) {
  return {
    ...settings,
    heroImage: settings.heroImage || null,
    comingSoon: Boolean(settings.comingSoon),
    comingSoonBadge: settings.comingSoonBadge || 'Próximamente',
    comingSoonTitle: settings.comingSoonTitle || 'Estamos preparando el club de suscripciones',
    comingSoonText:
      settings.comingSoonText ||
      'Muy pronto vas a poder elegir tu plan, armar tu BOX SEMANAL y recibir tu pedido en la puerta de tu casa.',
    dunningIntervalsDaysText: (settings.dunningIntervalsDays || []).join(', '),
    deliveryDaysText: (settings.deliveryDays || []).join(', '),
    deliveryWindowsText: (settings.deliveryWindows || []).join(', '),
    deliveryZonesText: (settings.deliveryZones || []).join(', '),
  };
}

function formToSettings(form = {}) {
  const split = (value) => String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
  const {
    dunningIntervalsDaysText,
    deliveryDaysText,
    deliveryWindowsText,
    deliveryZonesText,
    ...base
  } = form;

  return {
    ...base,
    dunningIntervalsDays: split(dunningIntervalsDaysText).map(Number).filter((value) => value > 0),
    deliveryDays: split(deliveryDaysText),
    deliveryWindows: split(deliveryWindowsText),
    deliveryZones: split(deliveryZonesText),
    foundersCupo: Number(base.foundersCupo) || 0,
    subscriberDiscountPercent: Number(base.subscriberDiscountPercent) || 0,
    freeShippingRadiusKm: Number(base.freeShippingRadiusKm) || 0,
    billingLeadDays: Number(base.billingLeadDays) || 0,
    priceChangeThresholdPercent: Number(base.priceChangeThresholdPercent) || 0,
    priceChangeNoticeDays: Number(base.priceChangeNoticeDays) || 0,
    cutoffHours: Number(base.cutoffHours) || 0,
    dunningRetryCount: Number(base.dunningRetryCount) || 0,
  };
}

export default function SubscriptionsManager() {
  const [tab, setTab] = useState('plans');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [plans, setPlans] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subscriptionCategories, setSubscriptionCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState('');
  const [plansReloadKey, setPlansReloadKey] = useState(0);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categorySaving, setCategorySaving] = useState(false);

  const [subscriptions, setSubscriptions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);
  const [subscriptionsError, setSubscriptionsError] = useState('');
  const [subscriptionsPage, setSubscriptionsPage] = useState(1);
  const [subscriptionsReloadKey, setSubscriptionsReloadKey] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    plan: '',
    frequency: '',
    founder: '',
  });

  const [detailId, setDetailId] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [actionBusy, setActionBusy] = useState('');
  const [newFrequency, setNewFrequency] = useState('');
  const [lastPaymentLink, setLastPaymentLink] = useState('');
  const [schedulerStatus, setSchedulerStatus] = useState(null);
  const [schedulerBusy, setSchedulerBusy] = useState(false);

  const customPlan = plans.find((plan) => plan.isCustom);
  const customPlanId = customPlan?.id || '';

  const [settings, setSettings] = useState({});
  const [settingsForm, setSettingsForm] = useState({});
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [heroPickerOpen, setHeroPickerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setPlansLoading(true);
    setPlansError('');
    Promise.all([
      apiFetch('/api/admin/subscriptions/plans'),
      apiFetch('/api/admin/categories?limit=200'),
      apiFetch('/api/admin/subscriptions/categories'),
      apiFetch('/api/admin/products?limit=100&status=activo&page=1'),
      apiFetch('/api/admin/products?limit=100&status=activo&page=2'),
      apiFetch('/api/admin/products?limit=100&status=activo&page=3'),
    ])
      .then(([planData, categoryData, subscriptionCategoryData, productPage1, productPage2, productPage3]) => {
        if (!active) return;
        setPlans(planData.items || []);
        setCategories(categoryData.items || []);
        setSubscriptionCategories(subscriptionCategoryData.items || []);
        setProducts([
          ...(productPage1.items || []),
          ...(productPage2.items || []),
          ...(productPage3.items || []),
        ]);
      })
      .catch((requestError) => {
        if (active) setPlansError(requestError.message);
      })
      .finally(() => {
        if (active) setPlansLoading(false);
      });
    return () => {
      active = false;
    };
  }, [plansReloadKey]);

  useEffect(() => {
    if (!['subscribers', 'custom'].includes(tab)) return undefined;
    if (tab === 'custom' && !customPlanId) return undefined;

    let active = true;
    const timer = setTimeout(async () => {
      setSubscriptionsLoading(true);
      setSubscriptionsError('');
      const params = new URLSearchParams({
        page: String(subscriptionsPage),
        limit: '20',
      });
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      if (tab === 'custom') params.set('plan', customPlanId);

      try {
        const data = await apiFetch(`/api/admin/subscriptions?${params.toString()}`);
        if (active) {
          setSubscriptions(data.items || []);
          setPagination(data.pagination || null);
        }
      } catch (requestError) {
        if (active) setSubscriptionsError(requestError.message);
      } finally {
        if (active) setSubscriptionsLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, subscriptionsPage, subscriptionsReloadKey, tab, customPlanId]);

  useEffect(() => {
    if (!detailId) {
      setDetail(null);
      return undefined;
    }

    let active = true;
    setDetailLoading(true);
    setDetailError('');
    apiFetch(`/api/admin/subscriptions/${detailId}`)
      .then((data) => {
        if (!active) return;
        setDetail(data);
        setNewFrequency(String(data.subscription?.frequencyWeeks || ''));
      })
      .catch((requestError) => {
        if (active) setDetailError(requestError.message);
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });

    return () => {
      active = false;
    };
  }, [detailId, subscriptionsReloadKey]);

  useEffect(() => {
    let active = true;
    setSettingsLoading(true);
    setSettingsError('');
    apiFetch('/api/admin/subscriptions/settings')
      .then((data) => {
        if (!active) return;
        setSettings(data);
        setSettingsForm(settingsToForm(data));
      })
      .catch((requestError) => {
        if (active) setSettingsError(requestError.message);
      })
      .finally(() => {
        if (active) setSettingsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [plansReloadKey]);

  useEffect(() => {
    if (tab !== 'settings') return undefined;
    let active = true;
    apiFetch('/api/admin/subscriptions/scheduler/status')
      .then((data) => {
        if (active) setSchedulerStatus(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tab]);

  const updateFilter = (name, value) => {
    setSubscriptionsPage(1);
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const openNewPlan = () => {
    setEditingPlan(null);
    setPlanModalOpen(true);
  };

  const createCategory = async (event) => {
    event.preventDefault();
    const name = newCategoryName.trim();
    if (!name) return;
    setCategorySaving(true);
    try {
      await apiFetch('/api/admin/subscriptions/categories', {
        method: 'POST',
        body: { name, isActive: true },
      });
      setNewCategoryName('');
      setNotice('Categoría creada.');
      setPlansReloadKey((value) => value + 1);
    } catch (requestError) {
      setPlansError(requestError.message);
    } finally {
      setCategorySaving(false);
    }
  };

  const openEditPlan = (plan) => {
    setEditingPlan(plan);
    setPlanModalOpen(true);
  };

  const deletePlan = async (plan) => {
    if (!window.confirm(`¿Eliminar el plan "${plan.name}"?`)) return;
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/admin/subscriptions/plans/${plan.id}`, { method: 'DELETE' });
      setNotice('Plan eliminado.');
      setPlansReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const runAction = async (action, payload = {}) => {
    if (!detail?.subscription) return;
    setActionBusy(action);
    setError('');
    setNotice('');
    try {
      const data = await apiFetch(`/api/admin/subscriptions/${detail.subscription.id}/actions`, {
        method: 'POST',
        body: { action, force: true, ...payload },
      });
      setDetail(data);
      setNewFrequency(String(data.subscription?.frequencyWeeks || ''));
      setNotice('Suscripción actualizada.');
      setSubscriptionsReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setActionBusy('');
    }
  };

  const pause = () => {
    if (window.confirm('¿Pausar esta suscripción?')) runAction('pause');
  };

  const cancel = () => {
    const reason = window.prompt('Motivo de la baja (opcional):', '');
    if (reason === null) return;
    if (window.confirm('¿Cancelar definitivamente esta suscripción?')) {
      runAction('cancel', { reason });
    }
  };

  const saveSettings = async (event) => {
    event.preventDefault();
    setSettingsSaving(true);
    setSettingsError('');
    setNotice('');
    try {
      const data = await apiFetch('/api/admin/subscriptions/settings', {
        method: 'PATCH',
        body: formToSettings(settingsForm),
      });
      setSettings(data);
      setSettingsForm(settingsToForm(data));
      setNotice('Configuración de suscripciones guardada.');
    } catch (requestError) {
      setSettingsError(requestError.message);
    } finally {
      setSettingsSaving(false);
    }
  };

  const setSettingsField = (key, value) => {
    setSettingsForm((current) => ({ ...current, [key]: value }));
  };

  const runPaymentAction = async (segment, body, successMessage) => {
    if (!detail?.subscription) return;
    setActionBusy(segment);
    setError('');
    setNotice('');
    try {
      const data = await apiFetch(`/api/admin/subscriptions/${detail.subscription.id}/${segment}`, {
        method: 'POST',
        body,
      });
      const checkout =
        data.checkoutUrl ||
        data.delivery?.paymentLinkUrl ||
        data.preapproval?.checkoutUrl ||
        '';
      setLastPaymentLink(checkout || '');
      setNotice(
        data.mode === 'mp_preapproval'
          ? data.message || 'Estado de Mercado Pago sincronizado.'
          : successMessage
      );
      setSubscriptionsReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setActionBusy('');
    }
  };

  const sendPaymentLink = () => {
    runPaymentAction('payment-link', {}, 'Link de pago generado. Podés copiarlo y enviarlo al cliente.');
  };

  const retryPayment = () => {
    runPaymentAction('retry-payment', {}, 'Reintento de cobro iniciado.');
  };

  const syncPayment = () => {
    runPaymentAction('sync-payment', {}, 'Estado sincronizado con Mercado Pago.');
  };

  const createPreapproval = () => {
    runPaymentAction(
      'preapproval',
      {},
      'Débito automático creado. Compartí el link de autorización con el cliente.'
    );
  };

  const markDeliveryPaid = () => {
    const delivery = (detail?.deliveries || []).find(
      (item) => item.paymentStatus !== 'paid' && item.status !== 'skipped'
    );
    if (!delivery) {
      setError('No hay una entrega pendiente de pago para confirmar.');
      return;
    }
    const amount = window.prompt('Monto confirmado:', String(delivery.total || ''));
    if (amount === null) return;
    runPaymentAction(
      `deliveries/${delivery.id}/mark-paid`,
      {
        amount: Number(amount) || undefined,
        note: 'Confirmado manualmente desde el panel',
      },
      'Pago manual confirmado y ciclo avanzado.'
    );
  };

  const runScheduler = async () => {
    setSchedulerBusy(true);
    setError('');
    setNotice('');
    try {
      const summary = await apiFetch('/api/admin/subscriptions/scheduler/run', {
        method: 'POST',
        body: {},
      });
      setNotice('Scheduler ejecutado.');
      setSchedulerStatus((current) => ({
        ...(current || {}),
        lastStatus: 'success',
        lastRunAt: new Date().toISOString(),
        lastSummary: summary,
      }));
      setSubscriptionsReloadKey((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSchedulerBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Programa de suscripciones"
        title="Suscripciones"
        description="Administrá planes, suscriptores y reglas del club recurrente."
        actions={
          tab === 'plans' ? (
            <button type="button" className="btn-primary" onClick={openNewPlan}>
              Nuevo plan
            </button>
          ) : null
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map(([key, text]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setTab(key);
              setSubscriptionsPage(1);
            }}
            className={`shrink-0 whitespace-nowrap rounded-t-base px-4 py-2 text-sm font-semibold ${
              tab === key
                ? 'border border-border border-b-background bg-background text-primary'
                : 'text-muted hover:text-text'
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      {tab === 'plans' ? (
        <div className="space-y-4">
          {plansError ? <Alert tone="error">{plansError}</Alert> : null}
          {plansLoading ? <Spinner label="Cargando planes..." /> : null}
          <section className="surface-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold">Categorías comerciales</h2>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Agrupá los planes por tipo de suscripción. Podés crear nuevas categorías sin cambiar el código.
                </p>
              </div>
              <form className="flex w-full gap-2 sm:w-auto" onSubmit={createCategory}>
                <input
                  className="field-input h-9 min-w-0 flex-1 py-1 text-xs sm:w-56"
                  placeholder="Nueva categoría"
                  value={newCategoryName}
                  onChange={(event) => setNewCategoryName(event.target.value)}
                />
                <button type="submit" className="btn-primary px-3 py-1.5 text-xs" disabled={categorySaving}>
                  {categorySaving ? '...' : 'Crear'}
                </button>
              </form>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {subscriptionCategories.map((category) => (
                <span
                  key={category.id}
                  className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                    category.isActive
                      ? 'border-brand-teal/20 bg-brand-mint text-brand-teal'
                      : 'border-border bg-surface text-muted'
                  }`}
                >
                  {category.name}
                </span>
              ))}
              {!subscriptionCategories.length ? (
                <span className="text-xs text-muted">Todavía no hay categorías.</span>
              ) : null}
            </div>
          </section>
          {!plansLoading && !plans.length ? (
            <EmptyState
              title="Todavía no hay planes"
              description="Creá el primer plan del programa de suscripciones."
              action={<button type="button" className="btn-primary" onClick={openNewPlan}>Nuevo plan</button>}
            />
          ) : null}
          {!plansLoading && plans.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {plans.map((plan) => (
                <article key={plan.id} className="surface-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="info">{planTypeLabel(plan.type)}</Badge>
                        {plan.category?.name ? <Badge tone="neutral">{plan.category.name}</Badge> : null}
                        {plan.level ? <Badge tone="neutral">{plan.level}</Badge> : null}
                        <Badge tone={plan.isActive ? 'success' : 'neutral'}>
                          {plan.isActive ? 'Activo' : 'Inactivo'}
                        </Badge>
                        {plan.isFeatured ? <Badge tone="warning">Destacado</Badge> : null}
                      </div>
                      <h2 className="mt-2 text-lg font-extrabold">{plan.name}</h2>
                      <p className="mt-1 line-clamp-2 text-sm text-muted">{plan.description}</p>
                    </div>
                    {plan.image?.url ? (
                      <img
                        src={plan.image.url}
                        alt={plan.image.alt || plan.name}
                        className="h-16 w-24 rounded-base border border-border object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
                    <div className="rounded-base bg-surface p-2.5">
                      <p className="text-muted">Precio</p>
                      <p className="mt-1 text-sm font-bold">
                        {plan.price > 0
                          ? formatCurrency(plan.price)
                          : plan.priceVariants?.length
                            ? `Desde ${formatCurrency(
                                Math.min(
                                  ...plan.priceVariants
                                    .map((variant) => Number(variant.price) || 0)
                                    .filter(Boolean)
                                )
                              )}`
                            : 'A cotizar'}
                      </p>
                    </div>
                    <div className="rounded-base bg-surface p-2.5">
                      <p className="text-muted">Descuento</p>
                      <p className="mt-1 text-sm font-bold">
                        {plan.discountPercent > 0 ? `${plan.discountPercent}%` : 'Global'}
                      </p>
                    </div>
                    <div className="rounded-base bg-surface p-2.5">
                      <p className="text-muted">Frecuencias</p>
                      <p className="mt-1 text-sm font-bold">{frequenciesLabel(plan.frequencies)}</p>
                    </div>
                    <div className="rounded-base bg-surface p-2.5">
                      <p className="text-muted">Ítems</p>
                      <p className="mt-1 text-sm font-bold">{plan.templateItems?.length || 0}</p>
                    </div>
                    <div className="rounded-base bg-surface p-2.5">
                      <p className="text-muted">Suscriptores</p>
                      <p className="mt-1 text-sm font-bold">{plan.subscriberCount || 0}</p>
                    </div>
                  </div>

                  {plan.includedItems?.length ? (
                    <div className="mt-3 rounded-base border border-border bg-background p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Incluye</p>
                      <ul className="mt-1 space-y-0.5 text-xs">
                        {plan.includedItems.slice(0, 5).map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                        {plan.includedItems.length > 5 ? (
                          <li className="text-muted">+{plan.includedItems.length - 5} más</li>
                        ) : null}
                      </ul>
                    </div>
                  ) : null}

                  {plan.benefits?.length ? (
                    <div className="mt-3">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Beneficios</p>
                      <ul className="mt-1 space-y-0.5 text-xs text-muted">
                        {plan.benefits.slice(0, 3).map((benefit) => (
                          <li key={benefit}>• {benefit}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" className="btn-outline px-3 py-2 text-xs" onClick={() => openEditPlan(plan)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="text-xs font-semibold text-error"
                      onClick={() => deletePlan(plan)}
                    >
                      Eliminar
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {(tab === 'subscribers' || tab === 'custom') ? (
        <div className="space-y-4">
          {tab === 'custom' ? (
            <section className="surface-card border-2 border-primary/30 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-primary">
                Suscripción a gusto del cliente
              </p>
              <h2 className="mt-1 text-xl font-extrabold">
                Todas las suscripciones personalizadas
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
                Acá aparecen las suscripciones creadas por los clientes desde la tienda, con sus
                productos, cantidades, frecuencia, dirección y datos de contacto.
              </p>
              <button
                type="button"
                className="btn-outline mt-3 px-3 py-2 text-xs"
                onClick={() => {
                  setSubscriptionsPage(1);
                  setTab('subscribers');
                }}
              >
                Ver todas las suscripciones
              </button>
              {!customPlan ? (
                <div className="mt-3">
                  <Alert tone="warning">
                    No encontramos el plan “Suscripción a gusto del cliente”. Creá un plan con la
                    opción <strong>A gusto del cliente</strong> activada.
                  </Alert>
                </div>
              ) : null}
            </section>
          ) : null}

          {subscriptionsError ? <Alert tone="error">{subscriptionsError}</Alert> : null}
          <section className="surface-card p-4">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <Field label="Buscar" htmlFor="subscriber-search">
                <input
                  id="subscriber-search"
                  className="field-input"
                  value={filters.search}
                  onChange={(event) => updateFilter('search', event.target.value)}
                  placeholder="Nombre, email o celular"
                />
              </Field>
              <Field label="Estado" htmlFor="subscriber-status">
                <select
                  id="subscriber-status"
                  className="field-input"
                  value={filters.status}
                  onChange={(event) => updateFilter('status', event.target.value)}
                >
                  <option value="">Todos</option>
                  {STATUS_OPTIONS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </Field>
              {tab !== 'custom' ? (
                <Field label="Plan" htmlFor="subscriber-plan">
                  <select
                    id="subscriber-plan"
                    className="field-input"
                    value={filters.plan}
                    onChange={(event) => updateFilter('plan', event.target.value)}
                  >
                    <option value="">Todos</option>
                    {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}
                  </select>
                </Field>
              ) : null}
              <Field label="Frecuencia" htmlFor="subscriber-frequency">
                <select
                  id="subscriber-frequency"
                  className="field-input"
                  value={filters.frequency}
                  onChange={(event) => updateFilter('frequency', event.target.value)}
                >
                  <option value="">Todas</option>
                  {FREQUENCIES.map((frequency) => (
                    <option key={frequency} value={frequency}>{frequencyLabel(frequency)}</option>
                  ))}
                </select>
              </Field>
              <Field label="Fundadores" htmlFor="subscriber-founder">
                <select
                  id="subscriber-founder"
                  className="field-input"
                  value={filters.founder}
                  onChange={(event) => updateFilter('founder', event.target.value)}
                >
                  <option value="">Todos</option>
                  <option value="true">Solo fundadores</option>
                  <option value="false">No fundadores</option>
                </select>
              </Field>
            </div>
          </section>

          {subscriptionsLoading ? <Spinner label="Cargando suscriptores..." /> : null}
          {!subscriptionsLoading && !subscriptions.length ? (
            <EmptyState
              title={tab === 'custom' ? 'Todavía no hay suscripciones a gusto' : 'No hay suscriptores'}
              description={
                tab === 'custom'
                  ? 'Cuando un cliente arme su suscripción desde la tienda, va a aparecer acá.'
                  : 'Las altas del club aparecerán acá.'
              }
            />
          ) : null}

          {!subscriptionsLoading && subscriptions.length ? (
            <div className="space-y-3">
              <div className="hidden overflow-hidden rounded-card border border-border bg-background shadow-card md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Frecuencia</th>
                      <th className="px-4 py-3">Próximo cobro</th>
                      <th className="px-4 py-3">Próxima entrega</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {subscriptions.map((subscription) => (
                      <tr key={subscription.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{subscription.user?.name || '—'}</p>
                          <p className="text-xs text-muted">
                            {[subscription.user?.email || subscription.contact?.email, subscription.user?.phone || subscription.contact?.phone]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-[11px] font-bold text-primary">{subscription.subscriptionNumber}</p>
                          <p>{subscription.plan?.name || '—'}</p>
                          {subscription.isFounder ? <span className="text-[10px] font-bold text-secondary">FUNDADOR</span> : null}
                        </td>
                        <td className="px-4 py-3">{frequencyShort(subscription.frequencyWeeks)}</td>
                        <td className="px-4 py-3">{formatDate(subscription.nextBillingDate)}</td>
                        <td className="px-4 py-3">{formatDate(subscription.nextDeliveryDate)}</td>
                        <td className="px-4 py-3">
                          <Badge tone={STATUS_TONES[subscription.status] || 'neutral'}>
                            {label(STATUS_OPTIONS, subscription.status)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            className="btn-outline px-3 py-2 text-xs"
                            onClick={() => setDetailId(subscription.id)}
                          >
                            Ver detalle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 md:hidden">
                {subscriptions.map((subscription) => (
                  <article key={subscription.id} className="surface-card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold text-primary">{subscription.subscriptionNumber}</p>
                        <p className="font-bold">{subscription.user?.name || '—'}</p>
                        <p className="text-xs text-muted">
                          {[subscription.user?.email || subscription.contact?.email, subscription.user?.phone || subscription.contact?.phone]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                      <Badge tone={STATUS_TONES[subscription.status] || 'neutral'}>
                        {label(STATUS_OPTIONS, subscription.status)}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm">{subscription.plan?.name || '—'} · {frequencyLabel(subscription.frequencyWeeks)}</p>
                    <p className="mt-1 text-xs text-muted">
                      Cobro: {formatDate(subscription.nextBillingDate)} · Entrega: {formatDate(subscription.nextDeliveryDate)}
                    </p>
                    <button
                      type="button"
                      className="btn-outline mt-3 w-full px-3 py-2 text-xs"
                      onClick={() => setDetailId(subscription.id)}
                    >
                      Ver detalle
                    </button>
                  </article>
                ))}
              </div>

              <Pagination pagination={pagination} onPageChange={setSubscriptionsPage} />
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === 'settings' ? (
        <div className="space-y-4">
          {settingsError ? <Alert tone="error">{settingsError}</Alert> : null}
          {settingsLoading ? <Spinner label="Cargando configuración..." /> : null}
          {!settingsLoading ? (
            <form className="space-y-4" onSubmit={saveSettings}>
              <section className="surface-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold">Estado del club</h2>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      Si activás el modo próximamente, se ocultan los planes y el alta personalizada.
                      La página sigue mostrando la información, beneficios y preguntas frecuentes.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={Boolean(settingsForm.comingSoon)}
                      onChange={(event) => setSettingsField('comingSoon', event.target.checked)}
                    />
                    Modo próximamente
                  </label>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Etiqueta" htmlFor="sub-soon-badge">
                    <input
                      id="sub-soon-badge"
                      className="field-input"
                      value={settingsForm.comingSoonBadge || 'Próximamente'}
                      onChange={(event) => setSettingsField('comingSoonBadge', event.target.value)}
                    />
                  </Field>
                  <Field label="Título" htmlFor="sub-soon-title">
                    <input
                      id="sub-soon-title"
                      className="field-input"
                      value={settingsForm.comingSoonTitle || ''}
                      onChange={(event) => setSettingsField('comingSoonTitle', event.target.value)}
                    />
                  </Field>
                </div>
                <Field label="Texto" htmlFor="sub-soon-text">
                  <textarea
                    id="sub-soon-text"
                    rows="3"
                    className="field-input"
                    value={settingsForm.comingSoonText || ''}
                    onChange={(event) => setSettingsField('comingSoonText', event.target.value)}
                  />
                </Field>
              </section>

              <section className="surface-card p-5">
                <h2 className="text-lg font-extrabold">Banner principal</h2>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Foto del banner de la página de suscripciones. Se muestra a la derecha en desktop
                  y debajo del texto en mobile. Usá una imagen de buena calidad.
                </p>
                <div className="mt-4 flex flex-wrap items-start gap-4">
                  {settingsForm.heroImage?.url ? (
                    <img
                      src={settingsForm.heroImage.url}
                      alt={settingsForm.heroImage.alt || 'Banner de suscripciones'}
                      className="h-32 w-48 rounded-base border border-border object-cover sm:h-40 sm:w-64"
                    />
                  ) : (
                    <span className="flex h-32 w-48 items-center justify-center rounded-base border border-dashed border-border bg-surface text-xs text-muted sm:h-40 sm:w-64">
                      Sin foto
                    </span>
                  )}
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      className="btn-outline px-3 py-2 text-xs"
                      onClick={() => setHeroPickerOpen(true)}
                    >
                      Elegir / subir foto
                    </button>
                    {settingsForm.heroImage?.url ? (
                      <button
                        type="button"
                        className="text-xs font-semibold text-error"
                        onClick={() => setSettingsField('heroImage', null)}
                      >
                        Quitar
                      </button>
                    ) : null}
                  </div>
                </div>
                {settingsForm.heroImage?.url ? (
                  <div className="mt-4">
                    <Field
                      label="Texto alternativo (alt)"
                      htmlFor="sub-hero-alt"
                      hint="Describí la foto para accesibilidad y SEO."
                    >
                      <input
                        id="sub-hero-alt"
                        className="field-input"
                        value={settingsForm.heroImage.alt || ''}
                        onChange={(event) =>
                          setSettingsField('heroImage', {
                            ...settingsForm.heroImage,
                            alt: event.target.value,
                          })
                        }
                        placeholder="Gato comiendo de su plato"
                      />
                    </Field>
                  </div>
                ) : null}
              </section>

              <section className="surface-card p-5">
                <h2 className="text-lg font-extrabold">Reglas comerciales</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Field label="Descuento suscriptor (%)" htmlFor="sub-discount">
                    <input id="sub-discount" type="number" min="0" max="100" step="0.1" className="field-input" value={settingsForm.subscriberDiscountPercent ?? 5} onChange={(event) => setSettingsField('subscriberDiscountPercent', event.target.value)} />
                  </Field>
                  <Field label="Descuento personalizado (%)" htmlFor="sub-custom-discount">
                    <input id="sub-custom-discount" type="number" min="0" max="100" step="0.1" className="field-input" value={settingsForm.customDiscountPercent ?? 25} onChange={(event) => setSettingsField('customDiscountPercent', event.target.value)} />
                  </Field>
                  <Field label="Costo de envío ($)" htmlFor="sub-shipping-fee">
                    <input id="sub-shipping-fee" type="number" min="0" className="field-input" value={settingsForm.shippingFee ?? 1500} onChange={(event) => setSettingsField('shippingFee', event.target.value)} />
                  </Field>
                  <Field label="Costo real de envío ($)" htmlFor="sub-shipping-cost" hint="Para calcular ganancia y margen.">
                    <input id="sub-shipping-cost" type="number" min="0" className="field-input" value={settingsForm.shippingCost ?? 1500} onChange={(event) => setSettingsField('shippingCost', event.target.value)} />
                  </Field>
                  <Field label="Envío gratis desde ($)" htmlFor="sub-free-min">
                    <input id="sub-free-min" type="number" min="0" className="field-input" value={settingsForm.freeShippingMin ?? 30000} onChange={(event) => setSettingsField('freeShippingMin', event.target.value)} />
                  </Field>
                  <Field label="Días de anticipación de cobro" htmlFor="sub-lead">
                    <input id="sub-lead" type="number" min="0" className="field-input" value={settingsForm.billingLeadDays ?? 4} onChange={(event) => setSettingsField('billingLeadDays', event.target.value)} />
                  </Field>
                  <Field label="Límite de cambio de precio (%)" htmlFor="sub-threshold">
                    <input id="sub-threshold" type="number" min="0" step="0.1" className="field-input" value={settingsForm.priceChangeThresholdPercent ?? 5} onChange={(event) => setSettingsField('priceChangeThresholdPercent', event.target.value)} />
                  </Field>
                  <Field label="Aviso de cambio de precio (días)" htmlFor="sub-notice">
                    <input id="sub-notice" type="number" min="0" className="field-input" value={settingsForm.priceChangeNoticeDays ?? 7} onChange={(event) => setSettingsField('priceChangeNoticeDays', event.target.value)} />
                  </Field>
                  <Field label="Cierre de cambios (horas)" htmlFor="sub-cutoff">
                    <input id="sub-cutoff" type="number" min="0" className="field-input" value={settingsForm.cutoffHours ?? 48} onChange={(event) => setSettingsField('cutoffHours', event.target.value)} />
                  </Field>
                  <Field label="Reintentos de pago" htmlFor="sub-retries">
                    <input id="sub-retries" type="number" min="0" className="field-input" value={settingsForm.dunningRetryCount ?? 3} onChange={(event) => setSettingsField('dunningRetryCount', event.target.value)} />
                  </Field>
                  <Field label="Días entre reintentos" htmlFor="sub-retry-days" hint="Separados por coma.">
                    <input id="sub-retry-days" className="field-input" value={settingsForm.dunningIntervalsDaysText || ''} onChange={(event) => setSettingsField('dunningIntervalsDaysText', event.target.value)} />
                  </Field>
                </div>

                <div className="mt-4">
                  <p className="field-label">Frecuencias permitidas</p>
                  <p className="mt-0.5 text-xs text-muted">
                    En planes fijos mensuales, frecuencia 1 = 1 BOX por semana (4 entregas al mes).
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {FREQUENCIES.map((frequency) => (
                      <label key={frequency} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${settingsForm.frequencies?.includes(frequency) ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background text-muted'}`}>
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={settingsForm.frequencies?.includes(frequency)}
                          onChange={() => {
                            const current = settingsForm.frequencies || [];
                            const frequencies = current.includes(frequency)
                              ? current.filter((value) => value !== frequency)
                              : [...current, frequency].sort((a, b) => a - b);
                            setSettingsField('frequencies', frequencies);
                          }}
                        />
                        {frequency === 1 ? 'Semanal' : `${frequency} sem.`}
                      </label>
                    ))}
                  </div>
                </div>
              </section>

              <section className="surface-card p-5">
                <h2 className="text-lg font-extrabold">Entregas y fundadores</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Field label="Días de entrega" htmlFor="sub-days" hint="Separados por coma.">
                    <input id="sub-days" className="field-input" value={settingsForm.deliveryDaysText || ''} onChange={(event) => setSettingsField('deliveryDaysText', event.target.value)} />
                  </Field>
                  <Field label="Ventanas horarias" htmlFor="sub-windows" hint="Separadas por coma.">
                    <input id="sub-windows" className="field-input" value={settingsForm.deliveryWindowsText || ''} onChange={(event) => setSettingsField('deliveryWindowsText', event.target.value)} />
                  </Field>
                  <Field label="Zonas" htmlFor="sub-zones" hint="Separadas por coma.">
                    <input id="sub-zones" className="field-input" value={settingsForm.deliveryZonesText || ''} onChange={(event) => setSettingsField('deliveryZonesText', event.target.value)} />
                  </Field>
                  <Field label="Ventana por defecto" htmlFor="sub-default-window">
                    <input id="sub-default-window" className="field-input" value={settingsForm.defaultDeliveryWindow || ''} onChange={(event) => setSettingsField('defaultDeliveryWindow', event.target.value)} />
                  </Field>
                  <Field label="Cupo Fundadores" htmlFor="sub-founders-cupo">
                    <input id="sub-founders-cupo" type="number" min="0" className="field-input" value={settingsForm.foundersCupo ?? 20} onChange={(event) => setSettingsField('foundersCupo', event.target.value)} />
                  </Field>
                  <Field label="Cupos usados" htmlFor="sub-founders-claimed">
                    <input id="sub-founders-claimed" className="field-input" value={settings?.foundersClaimed ?? 0} disabled />
                  </Field>
                  <label className="flex items-center gap-2 self-end text-sm font-semibold">
                    <input type="checkbox" checked={settingsForm.foundersEnabled !== false} onChange={(event) => setSettingsField('foundersEnabled', event.target.checked)} />
                    Plan Fundadores activo
                  </label>
                  <Field label="URL webhook n8n" htmlFor="sub-webhook" hint="Para notificaciones salientes.">
                    <input id="sub-webhook" type="url" className="field-input" value={settingsForm.notificationWebhookUrl || ''} onChange={(event) => setSettingsField('notificationWebhookUrl', event.target.value)} placeholder="https://..." />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4">
                  <Field label="Beneficio Fundadores" htmlFor="sub-founders-benefit">
                    <textarea id="sub-founders-benefit" className="field-input min-h-20" value={settingsForm.foundersBenefit || ''} onChange={(event) => setSettingsField('foundersBenefit', event.target.value)} />
                  </Field>
                </div>
              </section>

              <section className="surface-card p-5">
                <h2 className="text-lg font-extrabold">Términos y consentimiento</h2>
                <div className="mt-4 grid gap-4">
                  <Field label="Versión de términos" htmlFor="sub-terms-version">
                    <input id="sub-terms-version" className="field-input" value={settingsForm.termsVersion || ''} onChange={(event) => setSettingsField('termsVersion', event.target.value)} />
                  </Field>
                  <Field label="Texto de consentimiento" htmlFor="sub-consent">
                    <textarea id="sub-consent" className="field-input min-h-20" value={settingsForm.consentText || ''} onChange={(event) => setSettingsField('consentText', event.target.value)} />
                  </Field>
                  <Field label="Términos y condiciones" htmlFor="sub-terms" hint="Admite HTML básico.">
                    <textarea id="sub-terms" className="field-input min-h-40 font-mono text-xs" value={settingsForm.termsHtml || ''} onChange={(event) => setSettingsField('termsHtml', event.target.value)} />
                  </Field>
                </div>
              </section>

              <section className="surface-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold">Scheduler de cobros</h2>
                    <p className="mt-1 text-xs text-muted">
                      Corre a diario: detecta cobros, genera ciclos, reintenta pagos y sincroniza Mercado Pago.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-outline px-4 py-2 text-xs"
                    onClick={runScheduler}
                    disabled={schedulerBusy}
                  >
                    {schedulerBusy ? 'Ejecutando...' : 'Ejecutar ahora'}
                  </button>
                </div>
                <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
                  <div className="rounded-base bg-surface p-3">
                    <p className="text-muted">Última ejecución</p>
                    <p className="mt-1 font-bold">
                      {schedulerStatus?.lastRunAt
                        ? new Date(schedulerStatus.lastRunAt).toLocaleString('es-AR')
                        : 'Nunca'}
                    </p>
                  </div>
                  <div className="rounded-base bg-surface p-3">
                    <p className="text-muted">Estado</p>
                    <p className="mt-1 font-bold">{schedulerStatus?.lastStatus || 'never'}</p>
                  </div>
                  <div className="rounded-base bg-surface p-3">
                    <p className="text-muted">Ciclos creados</p>
                    <p className="mt-1 font-bold">
                      {schedulerStatus?.lastSummary?.cycles?.created ?? 0}
                    </p>
                  </div>
                </div>
                {schedulerStatus?.lastError ? (
                  <p className="mt-3 text-xs font-semibold text-error">{schedulerStatus.lastError}</p>
                ) : null}
                {schedulerStatus?.lastSummary ? (
                  <pre className="mt-3 max-h-40 overflow-auto rounded-base bg-surface p-3 text-[11px] text-muted">
                    {JSON.stringify(schedulerStatus.lastSummary, null, 2)}
                  </pre>
                ) : null}
              </section>

              <div className="flex justify-end">
                <button type="submit" className="btn-primary" disabled={settingsSaving}>
                  {settingsSaving ? 'Guardando...' : 'Guardar configuración'}
                </button>
              </div>
            </form>
          ) : null}
        </div>
      ) : null}

      <SubscriptionPlanForm
        open={planModalOpen}
        plan={editingPlan}
        categories={categories}
        subscriptionCategories={subscriptionCategories}
        products={products}
        onClose={() => setPlanModalOpen(false)}
        onSaved={() => {
          setPlanModalOpen(false);
          setEditingPlan(null);
          setNotice('Plan guardado.');
          setPlansReloadKey((value) => value + 1);
        }}
      />

      <Modal
        open={Boolean(detailId)}
        onClose={() => setDetailId('')}
        title="Detalle de suscripción"
        description="Información del cliente, mascotas, próximos cobros y entregas."
        size="xl"
      >
        {detailLoading ? <Spinner label="Cargando suscripción..." /> : null}
        {detailError ? <Alert tone="error">{detailError}</Alert> : null}
        {!detailLoading && detail?.subscription ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-base border border-border bg-surface p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-primary">
                  Suscripción {detail.subscription.subscriptionNumber}
                </p>
                <p className="mt-1 text-sm font-bold">{detail.subscription.user?.name}</p>
                <p className="text-xs text-muted">{detail.subscription.user?.email} {detail.subscription.user?.phone ? `· ${detail.subscription.user.phone}` : ''}</p>
                <p className="mt-1 text-sm font-semibold">{detail.subscription.plan?.name} · {frequencyLabel(detail.subscription.frequencyWeeks)}</p>
                {detail.subscription.isFounder ? <Badge tone="warning">Fundador #{detail.subscription.founderNumber}</Badge> : null}
              </div>
              <Badge tone={STATUS_TONES[detail.subscription.status] || 'neutral'}>
                {label(STATUS_OPTIONS, detail.subscription.status)}
              </Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-base border border-border p-3">
                <p className="text-xs text-muted">Próximo cobro</p>
                <p className="mt-1 font-bold">{formatDate(detail.subscription.nextBillingDate)}</p>
              </div>
              <div className="rounded-base border border-border p-3">
                <p className="text-xs text-muted">Próxima entrega</p>
                <p className="mt-1 font-bold">{formatDate(detail.subscription.nextDeliveryDate)}</p>
              </div>
              <div className="rounded-base border border-border p-3">
                <p className="text-xs text-muted">Total estimado</p>
                <p className="mt-1 font-bold">{formatCurrency(detail.subscription.totals?.total)}</p>
              </div>
              <div className="rounded-base border border-border p-3">
                <p className="text-xs text-muted">Pago</p>
                <p className="mt-1 text-sm font-bold">{paymentMethodLabel(detail.subscription.paymentMethod)}</p>
                {detail.subscription.preapprovalStatus ? (
                  <p className="mt-0.5 text-[11px] text-muted">
                    MP: {detail.subscription.preapprovalStatus}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-base border border-border p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Importes</p>
                <div className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between"><span>Subtotal</span><strong>{formatCurrency(detail.subscription.totals?.subtotal)}</strong></div>
                  <div className="flex justify-between"><span>Descuento</span><strong>-{formatCurrency(detail.subscription.totals?.discount)}</strong></div>
                  <div className="flex justify-between"><span>Envío</span><strong>{formatCurrency(detail.subscription.totals?.shipping)}</strong></div>
                  <div className="flex justify-between border-t border-border pt-2 text-sm"><span className="font-bold">Total</span><strong>{formatCurrency(detail.subscription.totals?.total)}</strong></div>
                </div>
              </div>
              <div className="rounded-base border border-border p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Rentabilidad estimada</p>
                <div className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between"><span>Costo de productos</span><strong>{detail.subscription.totals?.productCost == null ? 'Costo pendiente' : formatCurrency(detail.subscription.totals.productCost)}</strong></div>
                  <div className="flex justify-between"><span>Costo de envío</span><strong>{detail.subscription.totals?.shippingCost == null ? 'Sin dato' : formatCurrency(detail.subscription.totals.shippingCost)}</strong></div>
                  <div className="flex justify-between"><span>Ganancia</span><strong>{detail.subscription.totals?.profit == null ? 'Sin calcular' : formatCurrency(detail.subscription.totals.profit)}</strong></div>
                  <div className="flex justify-between border-t border-border pt-2 text-sm"><span className="font-bold">Margen</span><strong>{detail.subscription.totals?.margin == null ? 'Sin calcular' : `${detail.subscription.totals.margin}%`}</strong></div>
                  {detail.subscription.totals?.costSource === 'estimate' ? (
                    <p className="pt-1 text-[11px] leading-4 text-muted">Usa el costo estimado del plan. Cargá los costos de los productos para el cálculo real.</p>
                  ) : null}
                  {detail.subscription.totals?.costSource === 'incomplete' ? (
                    <p className="pt-1 text-[11px] leading-4 text-muted">Faltan costos de productos: la ganancia no se calcula.</p>
                  ) : null}
                </div>
              </div>
            </div>

            {detail.subscription.billingPlan?.cycle ? (
              <div className="rounded-base border border-primary/30 bg-primary/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-primary">
                      Plan de pago
                    </p>
                    <p className="mt-1 text-sm font-extrabold">
                      {detail.subscription.billingPlan.cycle === 'monthly'
                        ? `Mensual · ${formatCurrency(detail.subscription.billingPlan.monthlyAmount)}`
                        : `Semanal · ${formatCurrency(detail.subscription.billingPlan.weeklyAmount)}`}
                    </p>
                  </div>
                  <div className="text-right text-xs text-muted">
                    <p>
                      Sin suscripción: {formatCurrency(detail.subscription.billingPlan.regularMonthlyAmount)} / mes
                    </p>
                    <p>
                      Ahorro estimado: {formatCurrency(
                        Math.max(
                          (detail.subscription.billingPlan.regularMonthlyAmount || 0) -
                            (detail.subscription.billingPlan.monthlyAmount || 0),
                          0
                        )
                      )} / mes
                    </p>
                    <p>
                      Mes calculado con {formatNumber(detail.subscription.billingPlan.weeksInMonth || 0, {
                        maximumFractionDigits: 1,
                      })}{' '}
                      semanas
                    </p>
                    {Number(detail.subscription.frequencyWeeks) === 1 &&
                    detail.subscription.billingPlan.cycle === 'monthly' ? (
                      <p className="mt-1 text-primary/80">
                        Se entrega 1 BOX por semana (4 entregas al mes).
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-base border border-border p-4">
                <h3 className="text-sm font-extrabold">Mascotas</h3>
                <div className="mt-2 space-y-2 text-sm">
                  {(detail.subscription.pets || []).length ? detail.subscription.pets.map((pet) => (
                    <p key={pet.id}><strong>{pet.name}</strong> · {pet.type}</p>
                  )) : <p className="text-muted">Sin mascotas cargadas.</p>}
                </div>
              </div>
              <div className="rounded-base border border-border p-4">
                <h3 className="text-sm font-extrabold">Dirección de entrega</h3>
                <p className="mt-2 text-sm">{formatAddress(detail.subscription.address) || 'Sin dirección'}</p>
                <p className="mt-1 text-xs text-muted">
                  Zona: {detail.subscription.zone || 'Sin zona'} · {detail.subscription.deliveryWindow || settings.defaultDeliveryWindow || 'Sin ventana'}
                </p>
              </div>
            </div>

            <div className="rounded-base border border-border p-4">
              <h3 className="text-sm font-extrabold">Ítems de cada entrega (BOX)</h3>
              <div className="mt-2 space-y-2 text-sm">
                {(detail.subscription.items || []).length ? detail.subscription.items.map((item) => (
                  <div key={item.id} className="flex flex-wrap justify-between gap-2 border-b border-border pb-2 last:border-0 last:pb-0">
                    <span>{item.name} · {item.modality === 'unit' ? `${item.quantity} u.` : `${item.quantity} kg`}</span>
                    <strong>{formatCurrency(item.subtotal)}</strong>
                  </div>
                )) : <p className="text-muted">Sin ítems cargados.</p>}
              </div>
            </div>

            {detail.subscription.status !== 'cancelled' ? (
              <div className="rounded-base border border-primary/30 bg-primary/5 p-4">
                <h3 className="text-sm font-extrabold">Acciones</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {detail.subscription.status === 'paused' ? (
                    <button type="button" className="btn-primary px-3 py-2 text-xs" onClick={() => runAction('resume')} disabled={Boolean(actionBusy)}>
                      Reanudar
                    </button>
                  ) : detail.subscription.status === 'pending' ? (
                    <button type="button" className="btn-primary px-3 py-2 text-xs" onClick={() => runAction('activate')} disabled={Boolean(actionBusy)}>
                      Activar suscripción
                    </button>
                  ) : (
                    <button type="button" className="btn-outline px-3 py-2 text-xs" onClick={pause} disabled={Boolean(actionBusy)}>
                      Pausar
                    </button>
                  )}
                  <button type="button" className="btn-outline px-3 py-2 text-xs" onClick={() => window.confirm('¿Saltar el próximo envío?') && runAction('skip')} disabled={Boolean(actionBusy)}>
                    Saltar próximo envío
                  </button>
                  <button type="button" className="rounded-base border border-error/40 px-3 py-2 text-xs font-bold text-error" onClick={cancel} disabled={Boolean(actionBusy)}>
                    Cancelar suscripción
                  </button>
                  {detail.subscription.paymentMethod === 'mp_preapproval' &&
                  (!detail.subscription.mpPreapprovalId ||
                    detail.subscription.preapprovalStatus === 'cancelled') ? (
                    <button
                      type="button"
                      className="btn-outline px-3 py-2 text-xs"
                      onClick={createPreapproval}
                      disabled={Boolean(actionBusy)}
                    >
                      Crear débito automático
                    </button>
                  ) : null}
                  {detail.subscription.mpPreapprovalId ? (
                    <button
                      type="button"
                      className="btn-outline px-3 py-2 text-xs"
                      onClick={syncPayment}
                      disabled={Boolean(actionBusy)}
                    >
                      Sincronizar Mercado Pago
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn-outline px-3 py-2 text-xs"
                    onClick={sendPaymentLink}
                    disabled={Boolean(actionBusy)}
                  >
                    Enviar link de pago
                  </button>
                  <button
                    type="button"
                    className="btn-outline px-3 py-2 text-xs"
                    onClick={retryPayment}
                    disabled={Boolean(actionBusy)}
                  >
                    Reintentar cobro
                  </button>
                  <button
                    type="button"
                    className="btn-outline px-3 py-2 text-xs"
                    onClick={markDeliveryPaid}
                    disabled={Boolean(actionBusy)}
                  >
                    Marcar pagado
                  </button>
                </div>
                {lastPaymentLink ? (
                  <a
                    href={lastPaymentLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex text-xs font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Abrir link de pago generado
                  </a>
                ) : null}
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <label className="text-xs font-semibold text-muted" htmlFor="subscription-frequency">Cambiar frecuencia</label>
                  <select id="subscription-frequency" className="field-input h-9 w-40 py-1 text-xs" value={newFrequency} onChange={(event) => setNewFrequency(event.target.value)}>
                    {FREQUENCIES.map((frequency) => <option key={frequency} value={frequency}>{frequencyShort(frequency)}</option>)}
                  </select>
                  <button
                    type="button"
                    className="btn-outline px-3 py-2 text-xs"
                    disabled={Boolean(actionBusy) || !newFrequency}
                    onClick={() => runAction('updateFrequency', { frequencyWeeks: Number(newFrequency) })}
                  >
                    Actualizar
                  </button>
                </div>
              </div>
            ) : null}

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-base border border-border p-4">
                <h3 className="text-sm font-extrabold">Historial de entregas</h3>
                <div className="mt-2 space-y-2 text-xs">
                  {(detail.deliveries || []).length ? detail.deliveries.map((delivery) => (
                    <div key={delivery.id} className="flex items-center justify-between gap-2 border-b border-border pb-2 last:border-0 last:pb-0">
                      <span>{delivery.cycleLabel} · {formatDate(delivery.scheduledDate)}</span>
                      <Badge tone={delivery.status === 'delivered' ? 'success' : delivery.status === 'failed' ? 'error' : 'neutral'}>
                        {DELIVERY_STATUS_LABELS[delivery.status] || delivery.status}
                      </Badge>
                    </div>
                  )) : <p className="text-muted">Todavía no hay entregas generadas.</p>}
                </div>
              </div>
              <div className="rounded-base border border-border p-4">
                <h3 className="text-sm font-extrabold">Línea de tiempo</h3>
                <div className="mt-2 space-y-2 text-xs">
                  {(detail.events || []).length ? detail.events.map((event) => (
                    <div key={event.id} className="border-b border-border pb-2 last:border-0 last:pb-0">
                      <p className="font-semibold">{EVENT_LABELS[event.type] || event.type}</p>
                      <p className="text-muted">{formatDate(event.createdAt)} {event.message ? `· ${event.message}` : ''}</p>
                    </div>
                  )) : <p className="text-muted">Sin eventos registrados.</p>}
                </div>
              </div>
            </div>

            <div className="rounded-base border border-border p-4">
              <h3 className="text-sm font-extrabold">Cobros y links</h3>
              <div className="mt-2 space-y-2 text-xs">
                {(detail.paymentAttempts || []).length ? detail.paymentAttempts.map((attempt) => (
                  <div key={attempt.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 last:border-0 last:pb-0">
                    <div>
                      <p className="font-semibold">
                        Intento {attempt.attemptNumber} · {formatCurrency(attempt.amount)}
                      </p>
                      <p className="text-muted">
                        {formatDate(attempt.createdAt)} · {attempt.status}
                        {attempt.authorizedPaymentId ? ` · autorizado ${attempt.authorizedPaymentId}` : ''}
                        {attempt.paymentId ? ` · pago ${attempt.paymentId}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={attempt.status === 'paid' ? 'success' : attempt.status === 'failed' ? 'error' : 'neutral'}>
                        {attempt.status}
                      </Badge>
                      {attempt.initPoint ? (
                        <a
                          href={attempt.initPoint}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-primary underline-offset-4 hover:underline"
                        >
                          Abrir link
                        </a>
                      ) : null}
                    </div>
                  </div>
                )) : <p className="text-muted">Todavía no hay intentos de cobro registrados.</p>}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <MediaPicker
        key={heroPickerOpen ? 'open' : 'closed'}
        open={heroPickerOpen}
        onClose={() => setHeroPickerOpen(false)}
        uploadFolder="subscriptions"
        selected={settingsForm.heroImage ? [settingsForm.heroImage] : []}
        onSelect={(assets) => setSettingsField('heroImage', assets[0] || null)}
      />
    </div>
  );
}
