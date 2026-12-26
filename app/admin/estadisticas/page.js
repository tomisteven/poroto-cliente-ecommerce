'use client';

import { useEffect, useState } from 'react';
import { Alert, Badge, EmptyState, PageHeader, Spinner } from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatNumber } from '@/lib/format';

const DAY_OPTIONS = [7, 30, 90];
const OPT_OUT_KEY = 'poroto-analytics-optout';
const DEVICE_LABELS = {
  mobile: 'Celulares',
  tablet: 'Tablets',
  desktop: 'Computadoras',
  other: 'Otros',
};
const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || 'https://porotopetshop.com.ar').replace(
  /\/+$/,
  ''
);
const REGION_NAMES = (() => {
  try {
    return new Intl.DisplayNames(['es'], { type: 'region' });
  } catch (error) {
    return null;
  }
})();

function formatInteger(value) {
  return formatNumber(Number(value) || 0, { maximumFractionDigits: 0 });
}

function formatDecimal(value) {
  return formatNumber(Number(value) || 0, { maximumFractionDigits: 1 });
}

function percent(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

function regionName(code) {
  const value = String(code || '').trim().toUpperCase();
  if (!value) return '';
  if (REGION_NAMES && /^[A-Z]{2}$/.test(value)) {
    try {
      return REGION_NAMES.of(value) || value;
    } catch (error) {
      return value;
    }
  }
  return value;
}

function locationLabel(item) {
  const parts = [];
  if (item.city) parts.push(item.city);
  const country = regionName(item.country);
  if (country) parts.push(country);
  return parts.join(', ') || 'Sin ubicación';
}

function formatPagePath(path) {
  return path === '/' ? 'Inicio (/)' : path;
}

function formatDayLabel(date, days) {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  const options =
    days > 30
      ? { day: '2-digit', month: '2-digit' }
      : { day: '2-digit', month: 'short' };
  return new Intl.DateTimeFormat('es-AR', options).format(parsed).replace('.', '');
}

function MetricCard({ label, value, hint }) {
  return (
    <article className="surface-card p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-text">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </article>
  );
}

function RankedCard({ title, subtitle, emptyText, items }) {
  const maxValue = Math.max(1, ...items.map((item) => item.value || 0));

  return (
    <section className="surface-card p-5">
      <h2 className="text-lg font-bold">{title}</h2>
      {subtitle ? <p className="text-xs text-muted">{subtitle}</p> : null}
      {items.length ? (
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.key}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 break-words font-semibold text-text">{item.label}</span>
                <span className="shrink-0 text-xs font-bold tabular-nums text-text">
                  {formatInteger(item.value)}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.max(4, percent(item.value, maxValue))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted">{emptyText}</p>
      )}
    </section>
  );
}

export default function AdminAnalyticsPage() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);
  const [browserOptOut, setBrowserOptOut] = useState(false);
  const [exclusions, setExclusions] = useState(null);
  const [exclusionInput, setExclusionInput] = useState('');
  const [exclusionBusy, setExclusionBusy] = useState(false);
  const [exclusionError, setExclusionError] = useState('');
  const [exclusionNotice, setExclusionNotice] = useState('');

  useEffect(() => {
    if (!isAdmin || typeof window === 'undefined') return;
    try {
      const stored = window.localStorage.getItem(OPT_OUT_KEY);
      if (stored === null) {
        window.localStorage.setItem(OPT_OUT_KEY, '1');
        setBrowserOptOut(true);
      } else {
        setBrowserOptOut(stored === '1');
      }
    } catch (storageError) {
      setBrowserOptOut(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    apiFetch('/api/admin/analytics/settings')
      .then((payload) => {
        if (active) setExclusions(payload);
      })
      .catch((requestError) => {
        if (active) {
          setExclusionError(
            requestError.message || 'No pudimos cargar las exclusiones de visitas.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError('');

    apiFetch(`/api/admin/analytics/summary?days=${days}`)
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || 'No pudimos cargar las estadísticas.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [days, isAdmin, reloadToken]);

  const toggleBrowserOptOut = (checked) => {
    setBrowserOptOut(checked);
    try {
      window.localStorage.setItem(OPT_OUT_KEY, checked ? '1' : '0');
    } catch (storageError) {
      // Si el navegador bloquea localStorage, la preferencia no se puede persistir.
    }
  };

  const updateExclusion = async (method, ip) => {
    const value = String(ip || '').trim();
    if (!value || exclusionBusy) return;
    setExclusionBusy(true);
    setExclusionError('');
    setExclusionNotice('');
    try {
      const payload = await apiFetch('/api/admin/analytics/exclusions', {
        method,
        body: { ip: value },
      });
      setExclusions(payload);
      setExclusionInput('');
      setExclusionNotice(
        method === 'POST'
          ? `Se excluyó ${payload.added} del conteo de visitas.`
          : `Se quitó ${payload.removed} de la lista de exclusiones.`
      );
    } catch (requestError) {
      setExclusionError(
        requestError.message || 'No pudimos actualizar las exclusiones.'
      );
    } finally {
      setExclusionBusy(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Tráfico web" title="Estadísticas" />
        <Alert tone="warning" title="Acceso restringido">
          Las estadísticas de visitas están disponibles solo para administradores.
        </Alert>
      </div>
    );
  }

  const totals = data?.totals || {};
  const daily = data?.daily || [];
  const topPages = data?.topPages || [];
  const sources = data?.sources || [];
  const devices = data?.devices || [];
  const locations = data?.locations || [];
  const maxPageViews = Math.max(0, ...daily.map((item) => item.pageViews || 0));
  const chartMax = Math.max(1, maxPageViews);
  const maxTopPage = Math.max(1, ...topPages.map((item) => item.pageViews || 0));
  const labelEvery = days <= 7 ? 1 : days <= 30 ? 5 : 15;
  const chartMinWidth = days <= 7 ? 420 : days <= 30 ? 640 : 900;

  const sourceItems = sources.map((item) => ({
    key: item.source,
    label: item.source,
    value: item.pageViews,
  }));
  const deviceItems = devices.map((item) => ({
    key: item.device,
    label: DEVICE_LABELS[item.device] || item.device,
    value: item.pageViews,
  }));
  const locationItems = locations.map((item) => ({
    key: `${item.country}|${item.city}`,
    label: locationLabel(item),
    value: item.pageViews,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tráfico web"
        title="Estadísticas de visitas"
        description="Visitas a todas las páginas del sitio (tienda, carrito, checkout, cuenta, pedidos, seguimiento y panel), visitantes únicos, páginas más vistas, orígenes del tráfico, dispositivos y ubicaciones."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {DAY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setDays(option)}
                className={
                  days === option
                    ? 'btn-primary px-3 py-1.5 text-xs'
                    : 'btn-outline px-3 py-1.5 text-xs'
                }
              >
                {option} días
              </button>
            ))}
            <button
              type="button"
              onClick={() => setReloadToken((value) => value + 1)}
              disabled={loading}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              {loading ? 'Actualizando...' : 'Actualizar'}
            </button>
          </div>
        }
      />

      <section className="surface-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">No contar mis visitas</h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted">
              Excluí este navegador o la IP de tu conexión para que tus propias visitas no
              sumen en las estadísticas. La preferencia del navegador se guarda solo en esta
              computadora.
            </p>
          </div>
          {browserOptOut ? (
            <Badge tone="success">Este navegador no suma</Badge>
          ) : (
            <Badge tone="neutral">Este navegador suma</Badge>
          )}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-base border border-border p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={browserOptOut}
                onChange={(event) => toggleBrowserOptOut(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-primary"
              />
              <span>
                <span className="block text-sm font-semibold text-text">
                  No contar las visitas de este navegador
                </span>
                <span className="mt-1 block text-xs leading-5 text-muted">
                  Mientras esté activo, este navegador no envía visitas al contador. El panel
                  lo activa por defecto en los navegadores del equipo; podés desactivarlo
                  cuando quieras.
                </span>
              </span>
            </label>
          </div>

          <div className="rounded-base border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-text">Excluir por IP</p>
              {exclusions?.currentIp ? (
                <span className="text-xs text-muted">
                  Tu IP actual:{' '}
                  <code className="rounded bg-surface px-1.5 py-0.5 font-bold text-text">
                    {exclusions.currentIp}
                  </code>
                </span>
              ) : null}
            </div>

            {exclusions ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {!exclusions.currentIpExcluded && exclusions.currentIp ? (
                  <button
                    type="button"
                    onClick={() => updateExclusion('POST', exclusions.currentIp)}
                    disabled={exclusionBusy}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    Excluir mi IP actual
                  </button>
                ) : null}
                {exclusions.currentIpExcluded ? (
                  <Badge tone="success">Tu IP actual está excluida</Badge>
                ) : null}
              </div>
            ) : null}

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <input
                type="text"
                value={exclusionInput}
                onChange={(event) => setExclusionInput(event.target.value)}
                placeholder="Otra IP o rango IPv4 (ej. 200.1.2.0/24)"
                aria-label="IP o rango a excluir"
                className="field-input min-w-0 flex-1 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => updateExclusion('POST', exclusionInput)}
                disabled={exclusionBusy || !exclusionInput.trim()}
                className="btn-outline px-3 py-2 text-xs sm:py-1.5"
              >
                Agregar
              </button>
            </div>

            {exclusions?.excludedIps?.length ? (
              <ul className="mt-3 divide-y divide-border overflow-hidden rounded-base border border-border">
                {exclusions.excludedIps.map((item) => (
                  <li
                    key={`${item.source}-${item.ip}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <code className="break-all font-bold text-text">{item.ip}</code>
                      {item.source === 'env' ? (
                        <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
                          Entorno
                        </span>
                      ) : null}
                    </span>
                    {item.source === 'list' ? (
                      <button
                        type="button"
                        onClick={() => updateExclusion('DELETE', item.ip)}
                        disabled={exclusionBusy}
                        className="shrink-0 font-bold text-error hover:underline"
                      >
                        Quitar
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-muted">No hay IPs excluidas.</p>
            )}

            {exclusionError ? (
              <p className="mt-2 text-xs font-semibold text-error">{exclusionError}</p>
            ) : null}
            {exclusionNotice ? (
              <p className="mt-2 text-xs font-semibold text-success">{exclusionNotice}</p>
            ) : null}
          </div>
        </div>
      </section>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {loading && !data ? (
        <div className="surface-card p-8">
          <Spinner label="Cargando estadísticas..." />
        </div>
      ) : null}

      {!loading && !data && !error ? (
        <EmptyState
          title="No hay datos para mostrar"
          description="Probá actualizar en unos segundos."
        />
      ) : null}

      {data ? (
        <>
          {Number(totals.pageViews) === 0 ? (
            <Alert tone="info" title="Todavía no hay visitas registradas">
              El contador empieza a funcionar ahora: se registran las visitas a todas las
              páginas del sitio. No incluye visitas anteriores a la publicación de esta
              sección.
            </Alert>
          ) : null}

          <section
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            aria-label="Resumen de visitas"
          >
            <MetricCard
              label="Visitas"
              value={formatInteger(totals.pageViews)}
              hint={`Páginas vistas en los últimos ${days} días`}
            />
            <MetricCard
              label="Visitantes únicos"
              value={formatInteger(totals.visitors)}
              hint={`${formatDecimal(totals.pagesPerVisitor)} páginas por visitante`}
            />
            <MetricCard
              label="Promedio diario"
              value={formatDecimal(totals.avgDaily)}
              hint="Visitas por día en el período"
            />
            <MetricCard
              label="Hoy"
              value={formatInteger(totals.todayPageViews)}
              hint={`${formatInteger(totals.todayVisitors)} visitantes únicos hoy`}
            />
          </section>

          <section className="surface-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">Visitas por día</h2>
                <p className="text-xs text-muted">
                  Páginas vistas en los últimos {days} días (hora de Argentina).
                </p>
              </div>
              <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-bold text-muted">
                Máximo diario: {formatInteger(maxPageViews)}
              </span>
            </div>

            <div className="mt-5 overflow-x-auto pb-1">
              <div style={{ minWidth: `${chartMinWidth}px` }}>
                <div className="flex items-end gap-[3px]" style={{ height: '170px' }}>
                  {daily.map((item) => {
                    const height = item.pageViews
                      ? Math.max(3, Math.round((item.pageViews / chartMax) * 100))
                      : 0;
                    return (
                      <div
                        key={item.date}
                        className="group flex h-full min-w-0 flex-1 items-end justify-center"
                        title={`${formatDayLabel(item.date, days)}: ${formatInteger(item.pageViews)} visitas · ${formatInteger(item.visitors)} visitantes`}
                      >
                        <div
                          className={`w-full max-w-[22px] rounded-t transition ${
                            item.pageViews
                              ? 'bg-primary/80 group-hover:bg-primary'
                              : 'bg-border/70'
                          }`}
                          style={{ height: item.pageViews ? `${height}%` : '2px' }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-1.5 flex gap-[3px]">
                  {daily.map((item, index) => (
                    <span
                      key={item.date}
                      className="min-w-0 flex-1 overflow-visible text-center text-[9px] leading-none text-muted"
                    >
                      {index % labelEvery === 0 || index === daily.length - 1
                        ? formatDayLabel(item.date, days)
                        : ''}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
            <section className="surface-card p-5">
              <h2 className="text-lg font-bold">Páginas más vistas</h2>
              <p className="text-xs text-muted">Top 12 de los últimos {days} días.</p>

              {topPages.length ? (
                <div className="mt-4 space-y-3.5">
                  {topPages.map((page) => (
                    <div key={page.path}>
                      <div className="flex items-start justify-between gap-3 text-sm">
                        <a
                          href={`${SITE_ORIGIN}${page.path}`}
                          target="_blank"
                          rel="noreferrer"
                          className="min-w-0 break-all font-semibold text-text transition hover:text-primary"
                        >
                          {formatPagePath(page.path)}
                        </a>
                        <span className="shrink-0 text-xs font-bold tabular-nums text-text">
                          {formatInteger(page.pageViews)}{' '}
                          <span className="font-medium text-muted">visitas</span>
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{
                              width: `${Math.max(4, percent(page.pageViews, maxTopPage))}%`,
                            }}
                          />
                        </div>
                        <span className="w-24 shrink-0 text-right text-[10px] text-muted">
                          {formatInteger(page.visitors)} visitantes
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted">
                  Todavía no hay páginas registradas en este período.
                </p>
              )}
            </section>

            <div className="grid gap-6">
              <RankedCard
                title="Orígenes del tráfico"
                subtitle="De dónde llegan las visitas."
                emptyText="Todavía no hay orígenes registrados."
                items={sourceItems}
              />
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
                <RankedCard
                  title="Dispositivos"
                  subtitle="Tipo de dispositivo usado."
                  emptyText="Todavía no hay dispositivos registrados."
                  items={deviceItems}
                />
                <RankedCard
                  title="Ubicaciones"
                  subtitle="Principales ciudades o países."
                  emptyText="Todavía no hay ubicaciones registradas."
                  items={locationItems}
                />
              </div>
            </div>
          </section>

          <p className="text-xs leading-5 text-muted">
            Se cuentan todas las páginas del sitio, incluido el panel, carrito, checkout,
            cuenta, pedidos y seguimiento. No se registran bots, llamadas a la API ni archivos
            estáticos. Las métricas son propias y sin cookies: la IP se convierte en un hash
            anónimo para contar visitantes únicos y no se guarda, salvo las IPs o rangos que
            excluyas manualmente en esta sección. Los números de pedido, IDs internos y
            parámetros de la URL (como tokens o búsquedas) no se almacenan: se reemplazan por
            marcadores como /pedido/:pedido. El historial se conserva hasta 12 meses y empieza
            a registrar desde la publicación de esta sección. Para informes más avanzados
            también podés configurar Google Analytics 4 en Configuración → SEO.
          </p>
        </>
      ) : null}
    </div>
  );
}
