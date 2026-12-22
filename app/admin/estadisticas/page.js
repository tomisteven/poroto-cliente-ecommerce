'use client';

import { useEffect, useState } from 'react';
import { Alert, EmptyState, PageHeader, Spinner } from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { formatNumber } from '@/lib/format';

const DAY_OPTIONS = [7, 30, 90];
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
            anónimo para contar visitantes únicos y no se guarda. Los números de pedido, IDs
            internos y parámetros de la URL (como tokens o búsquedas) no se almacenan: se
            reemplazan por marcadores como /pedido/:pedido. El historial se conserva hasta 12
            meses y empieza a registrar desde la publicación de esta sección. Para informes
            más avanzados también podés configurar Google Analytics 4 en Configuración → SEO.
          </p>
        </>
      ) : null}
    </div>
  );
}
