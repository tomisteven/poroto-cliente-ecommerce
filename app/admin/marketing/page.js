'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import MediaPicker from '@/components/admin/media-picker';
import { Alert, Badge, EmptyState, Field, PageHeader, Spinner } from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';

const STATUS_META = {
  subscribed: { label: 'Acepta promociones', tone: 'success' },
  unsubscribed: { label: 'Dado de baja', tone: 'error' },
  none: { label: 'Sin consentimiento', tone: 'neutral' },
};

const STATUS_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'buyers', label: 'Compradores' },
  { value: 'subscribed', label: 'Aceptan promociones' },
  { value: 'none', label: 'Sin consentimiento' },
  { value: 'unsubscribed', label: 'Dados de baja' },
];

const BATCH_SIZE = 4;

function csvCell(value) {
  const text = String(value ?? '');
  if (/[;"\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function emptyCampaign() {
  return {
    subject: '',
    heading: '',
    body: '',
    flyer: null,
    ctaLabel: '',
    ctaUrl: '',
  };
}

export default function AdminMarketingPage() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';

  const [tab, setTab] = useState('contacts');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [contactBusy, setContactBusy] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [campaign, setCampaign] = useState(emptyCampaign);
  const [audience, setAudience] = useState('subscribed');
  const [acknowledgeConsent, setAcknowledgeConsent] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [sendingCampaign, setSendingCampaign] = useState(false);
  const [progress, setProgress] = useState(null);
  const [campaignError, setCampaignError] = useState('');
  const [campaignNotice, setCampaignNotice] = useState('');
  const [testNotice, setTestNotice] = useState('');
  const [failures, setFailures] = useState([]);

  const loadContacts = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const payload = await apiFetch('/api/admin/marketing/contacts');
      setData(payload);
      setTestEmail((current) => current || payload?.defaultTestEmail || '');
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'No pudimos cargar los contactos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    loadContacts();
  }, [isAdmin, loadContacts]);

  const summary = data?.summary || {};
  const allContacts = data?.items || [];

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allContacts.filter((contact) => {
      if (statusFilter === 'buyers' && !contact.isBuyer) return false;
      if (statusFilter === 'subscribed' && contact.marketingStatus !== 'subscribed') {
        return false;
      }
      if (statusFilter === 'unsubscribed' && contact.marketingStatus !== 'unsubscribed') {
        return false;
      }
      if (statusFilter === 'none' && contact.marketingStatus !== 'none') return false;
      if (!query) return true;
      return [contact.email, contact.name, contact.phone]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [allContacts, search, statusFilter]);

  const recipients = useMemo(() => {
    if (audience === 'subscribed') {
      return allContacts.filter((contact) => contact.marketingStatus === 'subscribed');
    }
    return allContacts.filter(
      (contact) => contact.isBuyer && contact.marketingStatus !== 'unsubscribed'
    );
  }, [allContacts, audience]);

  const summaryCards = [
    {
      label: 'Contactos únicos',
      value: formatNumber(summary.total || 0, { maximumFractionDigits: 0 }),
      hint: `${formatNumber(summary.buyers || 0, { maximumFractionDigits: 0 })} compradores`,
    },
    {
      label: 'Aceptan promociones',
      value: formatNumber(summary.subscribed || 0, { maximumFractionDigits: 0 }),
      hint: 'Suscriptos o marcados por vos',
    },
    {
      label: 'Compradores habilitados',
      value: formatNumber(summary.buyersEligible || 0, { maximumFractionDigits: 0 }),
      hint: 'Compraron y no están dados de baja',
    },
    {
      label: 'Sin consentimiento',
      value: formatNumber(summary.withoutConsent || 0, { maximumFractionDigits: 0 }),
      hint: 'Sin registro de aceptación',
      warning: Number(summary.withoutConsent) > 0,
    },
    {
      label: 'Dados de baja',
      value: formatNumber(summary.unsubscribed || 0, { maximumFractionDigits: 0 }),
      hint: 'No se les envía nunca',
    },
  ];

  const updateContactStatus = async (contact, status) => {
    if (contactBusy) return;
    setContactBusy(contact.email);
    setError('');
    setNotice('');
    try {
      await apiFetch('/api/admin/marketing/contacts', {
        method: 'PATCH',
        body: { email: contact.email, status, name: contact.name || '' },
      });
      await loadContacts({ silent: true });
      setNotice(`Actualizamos el estado de ${contact.email}.`);
    } catch (requestError) {
      setError(requestError.message || 'No pudimos actualizar el contacto.');
    } finally {
      setContactBusy('');
    }
  };

  const copyEmails = async () => {
    if (!filteredContacts.length) return;
    try {
      await navigator.clipboard.writeText(
        filteredContacts.map((contact) => contact.email).join(', ')
      );
      setNotice(`Copiamos ${filteredContacts.length} emails al portapapeles.`);
    } catch (clipboardError) {
      setError('No pudimos copiar los emails. Probá exportar el CSV.');
    }
  };

  const exportCsv = () => {
    if (!filteredContacts.length) return;
    const header = [
      'Email',
      'Nombre',
      'Teléfono',
      'Es comprador',
      'Pedidos',
      'Pedidos pagados',
      'Total gastado',
      'Última compra',
      'Suscripciones',
      'Estado promociones',
      'Aceptó desde',
      'Baja desde',
    ];
    const rows = filteredContacts.map((contact) => [
      contact.email,
      contact.name || '',
      contact.phone || '',
      contact.isBuyer ? 'Sí' : 'No',
      contact.orders || 0,
      contact.paidOrders || 0,
      Number(contact.totalSpent) || 0,
      contact.lastOrderAt ? formatDate(contact.lastOrderAt) : '',
      contact.subscriptionCount || 0,
      STATUS_META[contact.marketingStatus]?.label || '',
      contact.consentAt ? formatDate(contact.consentAt) : '',
      contact.unsubscribedAt ? formatDate(contact.unsubscribedAt) : '',
    ]);
    const csv = `\uFEFF${[header, ...rows]
      .map((row) => row.map(csvCell).join(';'))
      .join('\r\n')}\r\n`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `contactos-poroto-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const updateCampaign = (field, value) => {
    setCampaign((current) => ({ ...current, [field]: value }));
    setCampaignError('');
    setCampaignNotice('');
    setTestNotice('');
  };

  const updateFlyerAlt = (value) => {
    setCampaign((current) => ({
      ...current,
      flyer: current.flyer ? { ...current.flyer, alt: value } : null,
    }));
  };

  const clearFlyer = () => {
    setCampaign((current) => ({ ...current, flyer: null }));
  };

  const cleanCampaign = () => ({
    subject: campaign.subject.trim(),
    heading: campaign.heading.trim(),
    body: campaign.body.trim(),
    flyer: campaign.flyer?.url
      ? {
          url: campaign.flyer.url,
          publicId: campaign.flyer.publicId || '',
          alt: String(campaign.flyer.alt || '').trim(),
        }
      : null,
    ctaLabel: campaign.ctaLabel.trim(),
    ctaUrl: campaign.ctaUrl.trim(),
  });

  const validateCampaign = () => {
    const value = cleanCampaign();
    if (!value.subject) return 'Ingresá el asunto del email.';
    if (!value.heading && !value.body && !value.flyer) {
      return 'Escribí un título, un mensaje o agregá una imagen de flyer.';
    }
    if (Boolean(value.ctaLabel) !== Boolean(value.ctaUrl)) {
      return 'Completá el texto y el link del botón, o dejá ambos vacíos.';
    }
    return '';
  };

  const handleTestSend = async () => {
    const validation = validateCampaign();
    if (validation) {
      setCampaignError(validation);
      return;
    }
    const target = testEmail.trim();
    if (!target) {
      setCampaignError('Ingresá un email para recibir la prueba.');
      return;
    }
    setSendingTest(true);
    setCampaignError('');
    setTestNotice('');
    try {
      const result = await apiFetch('/api/admin/marketing/campaigns/test', {
        method: 'POST',
        body: { campaign: cleanCampaign(), testEmail: target },
      });
      if (result.sent) {
        setTestNotice(`Enviamos una prueba a ${result.to}. Revisá tu bandeja de entrada.`);
      } else {
        setCampaignError(
          `No se pudo enviar la prueba (${result.reason || 'error'}). Revisá la configuración del proveedor de email.`
        );
      }
    } catch (requestError) {
      setCampaignError(requestError.message || 'No pudimos enviar la prueba.');
    } finally {
      setSendingTest(false);
    }
  };

  const handleSendCampaign = async () => {
    const validation = validateCampaign();
    if (validation) {
      setCampaignError(validation);
      return;
    }
    if (audience === 'buyers' && !acknowledgeConsent) {
      setCampaignError(
        'Para enviar a compradores tenés que confirmar que contás con su consentimiento para recibir promociones.'
      );
      return;
    }
    if (!recipients.length) {
      setCampaignError('No hay destinatarios habilitados para la audiencia seleccionada.');
      return;
    }
    const value = cleanCampaign();
    const confirmed = window.confirm(
      `¿Enviar “${value.subject}” a ${recipients.length} ${
        recipients.length === 1 ? 'destinatario' : 'destinatarios'
      }?`
    );
    if (!confirmed) return;

    setSendingCampaign(true);
    setCampaignError('');
    setCampaignNotice('');
    setTestNotice('');
    setFailures([]);
    const totals = { sent: 0, failed: 0, skipped: 0 };
    const allFailures = [];
    setProgress({ done: 0, total: recipients.length, ...totals });

    try {
      for (let index = 0; index < recipients.length; index += BATCH_SIZE) {
        const batch = recipients.slice(index, index + BATCH_SIZE).map((contact) => contact.email);
        const result = await apiFetch('/api/admin/marketing/campaigns/send', {
          method: 'POST',
          body: {
            campaign: value,
            audience,
            emails: batch,
            acknowledgeConsent: Boolean(acknowledgeConsent),
          },
        });
        totals.sent += Number(result.sent) || 0;
        totals.failed += Number(result.failed) || 0;
        totals.skipped += Number(result.skipped) || 0;
        (result.results || [])
          .filter((item) => !item.sent && !item.skipped)
          .forEach((item) => allFailures.push(item));
        setProgress({
          done: Math.min(index + batch.length, recipients.length),
          total: recipients.length,
          ...totals,
        });
      }

      setFailures(allFailures);
      setProgress({ done: recipients.length, total: recipients.length, ...totals });
      if (totals.failed > 0) {
        setCampaignError(
          `La campaña terminó con ${totals.failed} envíos fallidos de ${recipients.length}.`
        );
      } else {
        setCampaignNotice(
          `Campaña enviada: ${totals.sent} ${
            totals.sent === 1 ? 'email enviado' : 'emails enviados'
          }${totals.skipped ? `, ${totals.skipped} omitidos por no estar habilitados` : ''}.`
        );
      }
      await loadContacts({ silent: true });
    } catch (requestError) {
      setFailures(allFailures);
      setCampaignError(
        `${
          requestError.message || 'No pudimos completar la campaña.'
        } Se enviaron ${totals.sent} emails antes de detenerse.`
      );
    } finally {
      setSendingCampaign(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Marketing" title="Emails y promociones" />
        <Alert tone="warning" title="Acceso restringido">
          La base de emails y las campañas están disponibles solo para administradores.
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Marketing"
        title="Emails y promociones"
        description="Visualizá los emails de compradores y suscriptos, exportalos y enviá promociones o flyers por email."
        actions={
          <button
            type="button"
            onClick={() => loadContacts({ silent: true })}
            disabled={refreshing || loading}
            className="btn-outline px-4 py-2 text-xs"
          >
            {refreshing ? 'Actualizando...' : 'Actualizar'}
          </button>
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
        aria-label="Resumen de contactos"
      >
        {summaryCards.map((card) => (
          <article key={card.label} className="surface-card p-4">
            <p className="text-xs font-semibold text-muted">{card.label}</p>
            <p
              className={`mt-2 text-2xl font-extrabold ${
                card.warning ? 'text-secondary' : 'text-text'
              }`}
            >
              {loading && !data ? '—' : card.value}
            </p>
            <p className="mt-1 text-[11px] leading-4 text-muted">{card.hint}</p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('contacts')}
          className={
            tab === 'contacts'
              ? 'btn-primary px-4 py-2 text-xs'
              : 'btn-outline px-4 py-2 text-xs'
          }
        >
          Contactos {data ? `(${summary.total || 0})` : ''}
        </button>
        <button
          type="button"
          onClick={() => setTab('campaign')}
          className={
            tab === 'campaign'
              ? 'btn-primary px-4 py-2 text-xs'
              : 'btn-outline px-4 py-2 text-xs'
          }
        >
          Nueva campaña
        </button>
      </div>

      {tab === 'contacts' ? (
        <section className="surface-card">
          <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap">
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por email, nombre o teléfono"
                aria-label="Buscar contactos"
                className="field-input sm:max-w-xs"
              />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filtrar contactos"
                className="field-input sm:w-56"
              >
                {STATUS_FILTERS.map((filter) => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-muted">
                {filteredContacts.length} de {allContacts.length}
              </span>
              <button
                type="button"
                onClick={copyEmails}
                disabled={!filteredContacts.length}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Copiar emails
              </button>
              <button
                type="button"
                onClick={exportCsv}
                disabled={!filteredContacts.length}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Exportar CSV
              </button>
            </div>
          </div>

          {loading && !data ? (
            <div className="p-6">
              <Spinner label="Cargando contactos..." />
            </div>
          ) : null}

          {!loading && !allContacts.length ? (
            <div className="p-6">
              <EmptyState
                title="Todavía no hay contactos"
                description="Cuando alguien compre, se registre o se suscriba al newsletter, va a aparecer acá."
              />
            </div>
          ) : null}

          {!loading && allContacts.length > 0 && !filteredContacts.length ? (
            <div className="p-6">
              <EmptyState
                title="No hay contactos con ese filtro"
                description="Probá con otra búsqueda o cambiá el filtro."
              />
            </div>
          ) : null}

          {filteredContacts.length ? (
            <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="border-b border-border bg-surface text-[11px] uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3 font-bold">Contacto</th>
                    <th className="px-4 py-3 font-bold">Compras</th>
                    <th className="px-4 py-3 font-bold">Actividad</th>
                    <th className="px-4 py-3 font-bold">Promociones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredContacts.map((contact) => {
                    const meta = STATUS_META[contact.marketingStatus] || STATUS_META.none;
                    return (
                      <tr key={contact.email} className="align-top">
                        <td className="max-w-[300px] px-4 py-3">
                          <p className="break-all font-semibold text-text">{contact.email}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            {[contact.name, contact.phone].filter(Boolean).join(' · ') ||
                              'Sin nombre'}
                          </p>
                          {contact.hasAccount ? (
                            <span className="mt-1 inline-flex rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-muted">
                              Tiene cuenta
                            </span>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {contact.isBuyer ? (
                            <>
                              <p className="font-semibold text-text">
                                {formatNumber(contact.orders, { maximumFractionDigits: 0 })}{' '}
                                {contact.orders === 1 ? 'pedido' : 'pedidos'}
                              </p>
                              <p className="mt-0.5 text-xs text-muted">
                                {formatCurrency(contact.totalSpent)} en compras pagas
                              </p>
                            </>
                          ) : (
                            <p className="text-xs text-muted">Sin compras</p>
                          )}
                          {contact.subscriptionCount ? (
                            <p className="mt-0.5 text-xs text-muted">
                              {contact.subscriptionCount}{' '}
                              {contact.subscriptionCount === 1
                                ? 'suscripción'
                                : 'suscripciones'}
                            </p>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                          {contact.lastOrderAt ? (
                            <p>Última compra: {formatDate(contact.lastOrderAt)}</p>
                          ) : null}
                          {contact.consentAt ? (
                            <p>Aceptó: {formatDate(contact.consentAt)}</p>
                          ) : null}
                          {contact.unsubscribedAt ? (
                            <p>Baja: {formatDate(contact.unsubscribedAt)}</p>
                          ) : null}
                          {!contact.lastOrderAt && !contact.consentAt && !contact.unsubscribedAt ? (
                            <p>Sin actividad registrada</p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          <select
                            value={contact.marketingStatus || 'none'}
                            onChange={(event) => updateContactStatus(contact, event.target.value)}
                            disabled={contactBusy === contact.email || refreshing}
                            aria-label={`Estado de promociones para ${contact.email}`}
                            className="field-input mt-2 py-1.5 text-xs"
                          >
                            <option value="none">Sin consentimiento</option>
                            <option value="subscribed">Acepta promociones</option>
                            <option value="unsubscribed">No enviar (baja)</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-border md:hidden">
              {filteredContacts.map((contact, index) => {
                const meta = STATUS_META[contact.marketingStatus] || STATUS_META.none;
                const activity = [
                  contact.lastOrderAt ? `Última compra: ${formatDate(contact.lastOrderAt)}` : '',
                  contact.consentAt ? `Aceptó: ${formatDate(contact.consentAt)}` : '',
                  contact.unsubscribedAt ? `Baja: ${formatDate(contact.unsubscribedAt)}` : '',
                ].filter(Boolean);
                return (
                  <article key={contact.email} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-bold text-text">{contact.email}</p>
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                          <p className="min-w-0 break-words text-xs leading-5 text-muted">
                            {[contact.name, contact.phone].filter(Boolean).join(' · ') ||
                              'Sin nombre'}
                          </p>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </div>
                        {contact.hasAccount ? (
                          <span className="mt-1 inline-flex rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-muted">
                            Tiene cuenta
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-base border border-border bg-surface/60 p-3 text-xs">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
                          Compras
                        </p>
                        {contact.isBuyer ? (
                          <>
                            <p className="mt-1 font-bold text-text">
                              {formatNumber(contact.orders, { maximumFractionDigits: 0 })}{' '}
                              {contact.orders === 1 ? 'pedido' : 'pedidos'}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-4 text-muted">
                              {formatCurrency(contact.totalSpent)} en compras pagas
                            </p>
                          </>
                        ) : (
                          <p className="mt-1 text-muted">Sin compras</p>
                        )}
                        {contact.subscriptionCount ? (
                          <p className="mt-1 text-[11px] leading-4 text-muted">
                            {contact.subscriptionCount}{' '}
                            {contact.subscriptionCount === 1 ? 'suscripción' : 'suscripciones'}
                          </p>
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
                          Actividad
                        </p>
                        {activity.length ? (
                          activity.map((line) => (
                            <p key={line} className="mt-1 text-[11px] leading-4 text-muted">
                              {line}
                            </p>
                          ))
                        ) : (
                          <p className="mt-1 text-[11px] leading-4 text-muted">
                            Sin actividad registrada
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`contact-status-mobile-${index}`}
                        className="field-label text-xs"
                      >
                        Promociones
                      </label>
                      <select
                        id={`contact-status-mobile-${index}`}
                        value={contact.marketingStatus || 'none'}
                        onChange={(event) => updateContactStatus(contact, event.target.value)}
                        disabled={contactBusy === contact.email || refreshing}
                        aria-label={`Estado de promociones para ${contact.email}`}
                        className="field-input py-2 text-xs"
                      >
                        <option value="none">Sin consentimiento</option>
                        <option value="subscribed">Acepta promociones</option>
                        <option value="unsubscribed">No enviar (baja)</option>
                      </select>
                    </div>
                  </article>
                );
              })}
            </div>
            </>
          ) : null}
        </section>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSendCampaign();
            }}
            className="surface-card space-y-5 p-5"
          >
            <div>
              <h2 className="text-lg font-bold">Nueva campaña</h2>
              <p className="mt-1 text-xs leading-5 text-muted">
                Armá un email con texto, un flyer o ambos. Todos los envíos incluyen un pie de
                marca y un link para darse de baja.
              </p>
            </div>

            <Field label="Asunto" htmlFor="campaign-subject" required>
              <input
                id="campaign-subject"
                value={campaign.subject}
                onChange={(event) => updateCampaign('subject', event.target.value)}
                className="field-input"
                maxLength={150}
                placeholder="Ej.: Ofertas especiales para tu mascota"
                disabled={sendingCampaign}
              />
            </Field>

            <Field label="Título visible (opcional)" htmlFor="campaign-heading">
              <input
                id="campaign-heading"
                value={campaign.heading}
                onChange={(event) => updateCampaign('heading', event.target.value)}
                className="field-input"
                maxLength={120}
                placeholder="Ej.: Esta semana hay descuentos en el Club Poroto"
                disabled={sendingCampaign}
              />
            </Field>

            <Field
              label="Mensaje (opcional)"
              htmlFor="campaign-body"
              hint="Cada salto de línea se convierte en un párrafo. No se permite HTML."
            >
              <textarea
                id="campaign-body"
                value={campaign.body}
                onChange={(event) => updateCampaign('body', event.target.value)}
                className="field-input min-h-32"
                maxLength={5000}
                placeholder="Escribí las condiciones de la promo, vigencia, productos o lo que quieras contarle a tus clientes."
                disabled={sendingCampaign}
              />
            </Field>

            <div>
              <p className="field-label">Flyer o imagen (opcional)</p>
              {campaign.flyer?.url ? (
                <div className="rounded-base border border-border bg-surface p-3">
                  <img
                    src={campaign.flyer.url}
                    alt={campaign.flyer.alt || campaign.heading || 'Flyer de la campaña'}
                    className="mx-auto max-h-72 w-auto rounded-base border border-border object-contain"
                  />
                  <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
                    <input
                      value={campaign.flyer.alt || ''}
                      onChange={(event) => updateFlyerAlt(event.target.value)}
                      className="field-input py-2 text-xs"
                      placeholder="Texto alternativo de la imagen"
                      aria-label="Texto alternativo del flyer"
                      maxLength={180}
                      disabled={sendingCampaign}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPickerOpen(true)}
                        disabled={sendingCampaign}
                        className="btn-outline px-3 py-1.5 text-xs"
                      >
                        Cambiar
                      </button>
                      <button
                        type="button"
                        onClick={clearFlyer}
                        disabled={sendingCampaign}
                        className="btn-outline px-3 py-1.5 text-xs text-error hover:border-error hover:text-error"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3 rounded-base border border-dashed border-border bg-surface p-4">
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    disabled={sendingCampaign}
                    className="btn-outline px-4 py-2 text-xs"
                  >
                    Elegir o subir flyer
                  </button>
                  <p className="text-xs text-muted">
                    Podés usar una imagen de la biblioteca de medios o subir una nueva.
                  </p>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Texto del botón (opcional)" htmlFor="campaign-cta-label">
                <input
                  id="campaign-cta-label"
                  value={campaign.ctaLabel}
                  onChange={(event) => updateCampaign('ctaLabel', event.target.value)}
                  className="field-input"
                  maxLength={60}
                  placeholder="Ej.: Ver ofertas"
                  disabled={sendingCampaign}
                />
              </Field>
              <Field
                label="Link del botón (opcional)"
                htmlFor="campaign-cta-url"
                hint="Ruta interna como /ofertas o URL completa https://..."
              >
                <input
                  id="campaign-cta-url"
                  value={campaign.ctaUrl}
                  onChange={(event) => updateCampaign('ctaUrl', event.target.value)}
                  className="field-input"
                  maxLength={500}
                  placeholder="/ofertas"
                  disabled={sendingCampaign}
                />
              </Field>
            </div>

            <fieldset className="space-y-3 rounded-base border border-border p-4">
              <legend className="px-1 text-sm font-bold">Destinatarios</legend>
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="radio"
                  name="campaign-audience"
                  value="subscribed"
                  checked={audience === 'subscribed'}
                  onChange={(event) => setAudience(event.target.value)}
                  disabled={sendingCampaign}
                  className="mt-1"
                />
                <span>
                  <span className="block font-semibold text-text">
                    Solo suscriptos ({summary.subscribed || 0})
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">
                    Contactos que aceptaron promociones desde el newsletter o que marcaste como
                    “Acepta promociones”.
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="radio"
                  name="campaign-audience"
                  value="buyers"
                  checked={audience === 'buyers'}
                  onChange={(event) => setAudience(event.target.value)}
                  disabled={sendingCampaign}
                  className="mt-1"
                />
                <span>
                  <span className="block font-semibold text-text">
                    Compradores, sin los dados de baja ({summary.buyersEligible || 0})
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">
                    Todos los emails que hicieron al menos un pedido, excepto quienes se dieron
                    de baja.
                  </span>
                </span>
              </label>

              {audience === 'buyers' ? (
                <label className="flex cursor-pointer items-start gap-2 rounded-base border border-secondary/30 bg-secondary/5 p-3 text-xs leading-5 text-text">
                  <input
                    type="checkbox"
                    checked={acknowledgeConsent}
                    onChange={(event) => setAcknowledgeConsent(event.target.checked)}
                    disabled={sendingCampaign}
                    className="mt-0.5"
                  />
                  <span>
                    Confirmo que cuento con el consentimiento o la base legal necesaria para
                    enviarles promociones por email a estos compradores. Los contactos dados de
                    baja se excluyen automáticamente.
                  </span>
                </label>
              ) : null}
            </fieldset>

            <Field
              label="Email para prueba"
              htmlFor="campaign-test-email"
              hint="Te enviamos una copia de la campaña a esta dirección antes de mandarla a todos."
            >
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="campaign-test-email"
                  type="email"
                  value={testEmail}
                  onChange={(event) => setTestEmail(event.target.value)}
                  className="field-input"
                  placeholder="tu@email.com"
                  disabled={sendingTest || sendingCampaign}
                />
                <button
                  type="button"
                  onClick={handleTestSend}
                  disabled={sendingTest || sendingCampaign}
                  className="btn-outline shrink-0 px-4 py-2 text-xs"
                >
                  {sendingTest ? 'Enviando prueba...' : 'Enviar prueba'}
                </button>
              </div>
            </Field>

            {testNotice ? <Alert tone="success">{testNotice}</Alert> : null}
            {campaignError ? <Alert tone="error">{campaignError}</Alert> : null}
            {campaignNotice ? <Alert tone="success">{campaignNotice}</Alert> : null}

            {progress ? (
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-muted">
                  <span>
                    Enviando {progress.done} de {progress.total}
                  </span>
                  <span>
                    {progress.sent} enviados · {progress.failed} con error
                    {progress.skipped ? ` · ${progress.skipped} omitidos` : ''}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            ) : null}

            {failures.length ? (
              <div className="rounded-base border border-error/20 bg-error/5 p-3 text-xs">
                <p className="font-bold text-error">Envíos con error</p>
                <ul className="mt-1.5 space-y-1 text-muted">
                  {failures.slice(0, 12).map((item) => (
                    <li key={item.email} className="break-all">
                      {item.email}: {item.reason || 'error'}
                    </li>
                  ))}
                </ul>
                {failures.length > 12 ? (
                  <p className="mt-1 text-muted">Y {failures.length - 12} más.</p>
                ) : null}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-xs text-muted">
                Se enviarán a {recipients.length}{' '}
                {recipients.length === 1 ? 'destinatario' : 'destinatarios'} en tandas de{' '}
                {BATCH_SIZE}.
              </p>
              <button
                type="submit"
                disabled={
                  sendingCampaign ||
                  sendingTest ||
                  !recipients.length ||
                  (audience === 'buyers' && !acknowledgeConsent)
                }
                className="btn-primary px-5 py-2.5 text-sm"
              >
                {sendingCampaign
                  ? 'Enviando campaña...'
                  : `Enviar campaña (${recipients.length})`}
              </button>
            </div>
          </form>

          <aside className="space-y-4">
            <div className="surface-card p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">
                Vista previa
              </p>
              <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-white">
                <div className="h-2 bg-primary" />
                <div className="p-5">
                  {campaign.flyer?.url ? (
                    <img
                      src={campaign.flyer.url}
                      alt={campaign.flyer.alt || ''}
                      className="mb-4 w-full rounded-xl border border-border object-contain"
                    />
                  ) : null}
                  {campaign.heading ? (
                    <h3 className="text-xl font-black leading-tight text-text">
                      {campaign.heading}
                    </h3>
                  ) : null}
                  {campaign.body ? (
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">
                      {campaign.body}
                    </p>
                  ) : null}
                  {campaign.ctaLabel ? (
                    <span className="mt-4 inline-flex items-center rounded-full bg-primary px-4 py-2 text-xs font-extrabold text-white">
                      {campaign.ctaLabel} →
                    </span>
                  ) : null}
                  {!campaign.heading && !campaign.body && !campaign.flyer?.url ? (
                    <p className="text-sm text-muted">
                      Completá el título, el mensaje o el flyer para ver la vista previa.
                    </p>
                  ) : null}
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-5 text-muted">
                El email final incluye el logo y datos de Poroto Petshop, y un pie con el link
                “Darme de baja”.
              </p>
            </div>

            <div className="surface-card p-5 text-xs leading-5 text-muted">
              <p className="text-sm font-bold text-text">Importante</p>
              <ul className="mt-2 space-y-2">
                <li>
                  Los contactos marcados como <strong>Dados de baja</strong> se excluyen
                  siempre, aunque estén dentro de la audiencia de compradores.
                </li>
                <li>
                  Para crecer la lista, los suscriptos del newsletter se guardan
                  automáticamente con su fecha de consentimiento.
                </li>
                <li>
                  Los envíos se hacen con el proveedor configurado (Resend o SMTP). Podés
                  mandarte una prueba antes de lanzar la campaña.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      )}

      <MediaPicker
        key={pickerOpen ? 'open' : 'closed'}
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(assets) => {
          const asset = (assets || [])[0];
          if (asset?.url) {
            setCampaign((current) => ({
              ...current,
              flyer: {
                url: asset.url,
                publicId: asset.publicId || '',
                alt: asset.alt || current.heading || 'Flyer de la promoción',
              },
            }));
            setCampaignError('');
          }
        }}
        multiple={false}
        uploadFolder="banners"
      />
    </div>
  );
}
