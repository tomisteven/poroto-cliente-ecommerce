'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Badge, EmptyState, PageHeader, Spinner } from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { PRODUCT_STATUS_OPTIONS, STATUS_TONES, labelFromOptions } from '@/lib/catalog';
import { formatCurrency, formatNumber } from '@/lib/format';

function formatInputValue(value) {
  if (value === null || value === undefined || value === '') return '';
  const number = Number(value);
  return Number.isFinite(number) ? String(number) : '';
}

function normalizeDraft(value) {
  return String(value ?? '').trim();
}

function suggestedPricePerKg(item) {
  if (Number(item.pricePerKg) > 0) return null;
  if (Number(item.derivedPricePerKg) > 0) return Number(item.derivedPricePerKg);
  const price = Number(item.price);
  const weight = Number(item.weightKg);
  if (item.type === 'unit' && price > 0 && weight > 0) {
    return Math.round(price / weight);
  }
  return null;
}

export default function KgPricesPage() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [values, setValues] = useState({});
  const [originalValues, setOriginalValues] = useState({});
  const [kgEnabled, setKgEnabled] = useState({});
  const [originalKgEnabled, setOriginalKgEnabled] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('activo');
  const [invalidIds, setInvalidIds] = useState([]);
  const loadedRef = useRef(false);

  const applyItems = useCallback((nextItems = [], nextSummary = null) => {
    const safeItems = Array.isArray(nextItems) ? nextItems : [];
    const nextValues = {};
    const nextKgEnabled = {};
    safeItems.forEach((item) => {
      nextValues[item.id] = formatInputValue(item.pricePerKg);
      nextKgEnabled[item.id] = item.type === 'bulk' || Boolean(item.saleByKg);
    });
    setItems(safeItems);
    setSummary(nextSummary || null);
    setValues(nextValues);
    setOriginalValues(nextValues);
    setKgEnabled(nextKgEnabled);
    setOriginalKgEnabled(nextKgEnabled);
    setInvalidIds([]);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/admin/catalog/kg-prices');
      applyItems(data.items, data.summary);
    } catch (requestError) {
      setError(requestError.message);
      applyItems([], null);
    } finally {
      setLoading(false);
    }
  }, [applyItems]);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    load();
  }, [load]);

  const isPriceChanged = useCallback(
    (item) => {
      const current = normalizeDraft(values[item.id]);
      const original = normalizeDraft(originalValues[item.id]);
      if (current === original) return false;
      if (current !== '' && original !== '') {
        const currentNumber = Number(current);
        const originalNumber = Number(original);
        if (
          Number.isFinite(currentNumber) &&
          Number.isFinite(originalNumber) &&
          currentNumber === originalNumber
        ) {
          return false;
        }
      }
      return true;
    },
    [originalValues, values]
  );

  const rowChangeInfo = useCallback(
    (item) => {
      const isBulk = item.type === 'bulk';
      const enabled = isBulk || Boolean(kgEnabled[item.id]);
      const wasEnabled = isBulk || Boolean(item.saleByKg);
      const toggleChanged = !isBulk && enabled !== wasEnabled;
      const priceChanged = enabled && isPriceChanged(item);
      return {
        isBulk,
        enabled,
        toggleChanged,
        priceChanged,
        changed: toggleChanged || priceChanged,
      };
    },
    [isPriceChanged, kgEnabled]
  );

  const changedItems = useMemo(
    () => items.filter((item) => rowChangeInfo(item).changed),
    [items, rowChangeInfo]
  );
  const changedCount = changedItems.length;

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (!query) return true;
      return [item.name, item.sku, item.category, item.brand]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [items, search, statusFilter]);

  useEffect(() => {
    if (!changedCount) return undefined;
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [changedCount]);

  const updateValue = (item, rawValue) => {
    setValues((current) => ({ ...current, [item.id]: rawValue }));
    if (invalidIds.includes(item.id)) {
      const next = normalizeDraft(rawValue);
      const number = Number(next);
      if (next !== '' && Number.isFinite(number) && number >= 0) {
        setInvalidIds((current) => current.filter((id) => id !== item.id));
      }
    }
    if (notice) setNotice('');
  };

  const toggleKg = (item, nextEnabled) => {
    if (saving || item.type === 'bulk') return;
    setKgEnabled((current) => ({ ...current, [item.id]: nextEnabled }));
    if (!nextEnabled) {
      setValues((current) => ({
        ...current,
        [item.id]: originalValues[item.id] ?? '',
      }));
      setInvalidIds((current) => current.filter((id) => id !== item.id));
    }
    if (notice) setNotice('');
  };

  const discardChanges = () => {
    setValues(originalValues);
    setKgEnabled(originalKgEnabled);
    setInvalidIds([]);
    setError('');
    setNotice('');
  };

  const handleSave = async (event) => {
    event?.preventDefault?.();
    if (saving) return;
    setError('');
    setNotice('');

    const updates = [];
    const invalid = [];
    let priceCount = 0;
    let disableCount = 0;
    let enableCount = 0;

    changedItems.forEach((item) => {
      const info = rowChangeInfo(item);
      const update = { id: item.id };

      if (info.priceChanged) {
        const raw = normalizeDraft(values[item.id]);
        const number = Number(raw);
        if (raw === '' || !Number.isFinite(number) || number < 0) {
          invalid.push(item.id);
          return;
        }
        update.pricePerKg = Math.round(number * 100) / 100;
        priceCount += 1;
      }

      if (info.toggleChanged) {
        update.saleByKg = info.enabled;
        if (info.enabled) enableCount += 1;
        else disableCount += 1;
      }

      if (Object.keys(update).length > 1) updates.push(update);
    });

    if (invalid.length) {
      setInvalidIds(invalid);
      setError('Revisá los precios marcados: tienen que ser números mayores o iguales a 0.');
      return;
    }
    if (!updates.length) {
      setNotice('No hay cambios para guardar.');
      return;
    }

    setSaving(true);
    try {
      const data = await apiFetch('/api/admin/catalog/kg-prices', {
        method: 'PATCH',
        body: { updates },
      });
      applyItems(data.items, data.summary);
      const parts = [];
      if (priceCount) {
        parts.push(
          `${priceCount} ${priceCount === 1 ? 'precio por kg actualizado' : 'precios por kg actualizados'}`
        );
      }
      if (disableCount) {
        parts.push(
          `${disableCount} ${disableCount === 1 ? 'venta por kg desactivada' : 'ventas por kg desactivadas'}`
        );
      }
      if (enableCount) {
        parts.push(
          `${enableCount} ${enableCount === 1 ? 'venta por kg activada' : 'ventas por kg activadas'}`
        );
      }
      setNotice(parts.length ? `Se guardaron los cambios: ${parts.join(' · ')}.` : 'Cambios guardados.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const stats = [
    {
      label: 'Con venta por kg',
      value: summary?.enabledKg ?? '—',
      hint: 'Productos habilitados hoy',
    },
    {
      label: 'Activos',
      value: summary?.active ?? '—',
      hint: 'En la lista de productos',
    },
    {
      label: 'Calculados por peso',
      value: summary?.calculated ?? '—',
      hint: 'Sin precio propio: usan bolsa ÷ kg',
    },
    {
      label: 'Sin precio por kg',
      value: summary?.missingPrice ?? '—',
      hint: 'No tienen precio ni peso cargado',
      warning: Number(summary?.missingPrice) > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catálogo"
        title="Precios por kg"
        description="Editá el precio por kilo y activá o desactivá la venta por kg de cada producto."
        actions={
          <Link href="/admin/catalogo" className="btn-outline px-4 py-2 text-xs">
            Volver al catálogo
          </Link>
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Resumen de precios por kg">
        {stats.map((stat) => (
          <article key={stat.label} className="surface-card p-5">
            <p className="text-sm font-semibold text-muted">{stat.label}</p>
            <p
              className={`mt-2 text-3xl font-extrabold ${
                stat.warning ? 'text-secondary' : 'text-text'
              }`}
            >
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-muted">{stat.hint}</p>
          </article>
        ))}
      </section>

      <form onSubmit={handleSave} className="surface-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, SKU, categoría o marca"
              aria-label="Buscar productos por nombre, SKU, categoría o marca"
              className="field-input sm:max-w-md"
            />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filtrar por estado"
              className="field-input sm:w-48"
            >
              <option value="activo">Solo activos</option>
              <option value="">Todos los estados</option>
              <option value="borrador">Borradores</option>
              <option value="archivado">Archivados</option>
            </select>
          </div>
          <p className="whitespace-nowrap text-xs font-semibold text-muted">
            {filteredItems.length} de {items.length} productos
          </p>
        </div>

        {loading ? (
          <div className="p-6">
            <Spinner label="Cargando precios por kg..." />
          </div>
        ) : null}

        {!loading && !error && !items.length ? (
          <div className="p-6">
            <EmptyState
              title="No hay productos con venta por kg"
              description="Cuando habilites la venta por kilo en un producto, va a aparecer acá para editar su precio."
            />
          </div>
        ) : null}

        {!loading && items.length && !filteredItems.length ? (
          <div className="p-6">
            <EmptyState
              title="No hay productos para mostrar"
              description="Probá con otra búsqueda o cambiá el filtro de estado."
            />
          </div>
        ) : null}

        {!loading && filteredItems.length ? (
          <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead>
                <tr className="bg-surface text-[11px] uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 font-bold">Producto</th>
                  <th className="px-4 py-3 font-bold">Tipo</th>
                  <th className="px-4 py-3 font-bold">Venta por kg</th>
                  <th className="px-4 py-3 font-bold">Precio actual</th>
                  <th className="px-4 py-3 font-bold">Nuevo precio por kg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredItems.map((item) => {
                  const info = rowChangeInfo(item);
                  const { enabled, changed } = info;
                  const invalid = invalidIds.includes(item.id);
                  const suggestion = suggestedPricePerKg(item);
                  const unitReference =
                    item.type === 'unit' && Number(item.price) > 0 && Number(item.weightKg) > 0
                      ? `Bolsa ${formatNumber(item.weightKg)} kg: ${formatCurrency(item.price)}`
                      : '';
                  return (
                    <tr
                      key={item.id}
                      className={
                        invalid
                          ? 'bg-error/5'
                          : changed
                            ? 'bg-primary/5'
                            : !enabled
                              ? 'bg-surface/50 transition hover:bg-surface'
                              : 'transition hover:bg-surface/60'
                      }
                    >
                      <td className="max-w-[350px] px-4 py-3">
                        <p className="font-semibold text-text">{item.name}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {[item.sku, item.brand, item.category].filter(Boolean).join(' · ') ||
                            'Sin SKU'}
                        </p>
                        {unitReference ? (
                          <p className="mt-1 text-xs text-muted">{unitReference}</p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone={item.type === 'bulk' ? 'info' : 'neutral'}>
                            {item.type === 'bulk' ? 'Fraccionado' : 'Por unidad'}
                          </Badge>
                          <Badge tone={STATUS_TONES[item.status] || 'neutral'}>
                            {labelFromOptions(PRODUCT_STATUS_OPTIONS, item.status)}
                          </Badge>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {item.type === 'bulk' ? (
                          <>
                            <Badge tone="success">Siempre activa</Badge>
                            <p className="mt-1 text-[11px] text-muted">
                              Se vende solo por kg
                            </p>
                          </>
                        ) : (
                          <>
                            <label className="inline-flex cursor-pointer items-center gap-2">
                              <input
                                type="checkbox"
                                className="peer sr-only"
                                checked={enabled}
                                disabled={saving}
                                onChange={(event) => toggleKg(item, event.target.checked)}
                                aria-label={`Venta por kg de ${item.name}`}
                              />
                              <span
                                className="relative h-6 w-11 shrink-0 rounded-full bg-brand-ink/15 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-60"
                                aria-hidden="true"
                              />
                              <span
                                className={`text-xs font-bold ${
                                  enabled ? 'text-text' : 'text-muted'
                                }`}
                              >
                                {enabled ? 'Activa' : 'Desactivada'}
                              </span>
                            </label>
                            <p className="mt-1 text-[11px] text-muted">
                              {enabled
                                ? 'Aparece como opción por kg'
                                : 'Se vende solo por unidad'}
                            </p>
                          </>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {!enabled ? (
                          <p className="text-xs font-semibold text-muted">Sin venta por kg</p>
                        ) : Number(item.pricePerKg) > 0 ? (
                          <>
                            <p className="font-bold text-text">
                              {formatCurrency(item.pricePerKg)}
                              <span className="text-xs font-medium text-muted"> / kg</span>
                            </p>
                            <p className="mt-1 text-xs text-muted">Precio propio</p>
                          </>
                        ) : suggestion ? (
                          <>
                            <p className="font-bold text-text">
                              {formatCurrency(suggestion)}
                              <span className="text-xs font-medium text-muted"> / kg</span>
                            </p>
                            <p className="mt-1 text-xs text-muted">Calculado: bolsa ÷ peso</p>
                          </>
                        ) : (
                          <p className="text-xs font-bold text-secondary">Sin precio por kg</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-muted">$</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            value={values[item.id] ?? ''}
                            onChange={(event) => updateValue(item, event.target.value)}
                            placeholder={suggestion ? String(suggestion) : '0'}
                            disabled={!enabled || saving}
                            aria-label={`Precio por kilo de ${item.name}`}
                            className={`field-input w-[150px] py-2 text-right font-bold tabular-nums disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted ${
                              invalid
                                ? 'border-error focus:border-error focus:ring-error/20'
                                : changed && info.priceChanged
                                  ? 'border-primary bg-primary/5'
                                  : ''
                            }`}
                          />
                          <span className="text-xs font-semibold text-muted">/ kg</span>
                        </div>
                        {invalid ? (
                          <p className="mt-1 text-xs font-semibold text-error">
                            Ingresá un precio válido.
                          </p>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {filteredItems.map((item) => {
              const info = rowChangeInfo(item);
              const { enabled, changed } = info;
              const invalid = invalidIds.includes(item.id);
              const suggestion = suggestedPricePerKg(item);
              const unitReference =
                item.type === 'unit' && Number(item.price) > 0 && Number(item.weightKg) > 0
                  ? `Bolsa ${formatNumber(item.weightKg)} kg: ${formatCurrency(item.price)}`
                  : '';

              return (
                <article
                  key={item.id}
                  className={`space-y-3 p-4 ${
                    invalid
                      ? 'bg-error/5'
                      : changed
                        ? 'bg-primary/5'
                        : !enabled
                          ? 'bg-surface/50'
                          : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold leading-5 text-text">{item.name}</p>
                      <p className="mt-0.5 break-words text-xs leading-5 text-muted">
                        {[item.sku, item.brand, item.category].filter(Boolean).join(' · ') ||
                          'Sin SKU'}
                      </p>
                      {unitReference ? (
                        <p className="mt-1 text-xs text-muted">{unitReference}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge tone={item.type === 'bulk' ? 'info' : 'neutral'}>
                        {item.type === 'bulk' ? 'Fraccionado' : 'Por unidad'}
                      </Badge>
                      <Badge tone={STATUS_TONES[item.status] || 'neutral'}>
                        {labelFromOptions(PRODUCT_STATUS_OPTIONS, item.status)}
                      </Badge>
                    </div>
                  </div>

                  <div className="rounded-base border border-border bg-background p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-text">Venta por kg</p>
                        <p className="mt-0.5 text-[11px] leading-4 text-muted">
                          {item.type === 'bulk'
                            ? 'Se vende solo por kg'
                            : enabled
                              ? 'Aparece como opción por kg'
                              : 'Se vende solo por unidad'}
                        </p>
                      </div>
                      {item.type === 'bulk' ? (
                        <Badge tone="success">Siempre activa</Badge>
                      ) : (
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            className="peer sr-only"
                            checked={enabled}
                            disabled={saving}
                            onChange={(event) => toggleKg(item, event.target.checked)}
                            aria-label={`Venta por kg de ${item.name}`}
                          />
                          <span
                            className="relative h-6 w-11 shrink-0 rounded-full bg-brand-ink/15 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-60"
                            aria-hidden="true"
                          />
                          <span
                            className={`text-xs font-bold ${
                              enabled ? 'text-text' : 'text-muted'
                            }`}
                          >
                            {enabled ? 'Activa' : 'Desactivada'}
                          </span>
                        </label>
                      )}
                    </div>

                    <div className="mt-3 space-y-3 border-t border-border pt-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                          Precio actual
                        </p>
                        {!enabled ? (
                          <p className="mt-1 text-sm font-semibold text-muted">
                            Sin venta por kg
                          </p>
                        ) : Number(item.pricePerKg) > 0 ? (
                          <p className="mt-1 text-sm font-bold text-text">
                            {formatCurrency(item.pricePerKg)}
                            <span className="text-xs font-medium text-muted">
                              {' '}
                              / kg · Precio propio
                            </span>
                          </p>
                        ) : suggestion ? (
                          <p className="mt-1 text-sm font-bold text-text">
                            {formatCurrency(suggestion)}
                            <span className="text-xs font-medium text-muted">
                              {' '}
                              / kg · Calculado: bolsa ÷ peso
                            </span>
                          </p>
                        ) : (
                          <p className="mt-1 text-sm font-bold text-secondary">
                            Sin precio por kg
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`kg-price-mobile-${item.id}`}
                          className="text-[11px] font-bold uppercase tracking-wide text-muted"
                        >
                          Nuevo precio por kg
                        </label>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="text-sm font-bold text-muted">$</span>
                          <input
                            id={`kg-price-mobile-${item.id}`}
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            value={values[item.id] ?? ''}
                            onChange={(event) => updateValue(item, event.target.value)}
                            placeholder={suggestion ? String(suggestion) : '0'}
                            disabled={!enabled || saving}
                            aria-label={`Precio por kilo de ${item.name}`}
                            className={`field-input min-w-0 flex-1 py-2.5 text-right text-base font-bold tabular-nums disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted ${
                              invalid
                                ? 'border-error focus:border-error focus:ring-error/20'
                                : changed && info.priceChanged
                                  ? 'border-primary bg-primary/5'
                                  : ''
                            }`}
                          />
                          <span className="text-xs font-semibold text-muted">/ kg</span>
                        </div>
                        {invalid ? (
                          <p className="mt-1 text-xs font-semibold text-error">
                            Ingresá un precio válido.
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          </>
        ) : null}

        {changedCount > 0 ? (
          <div className="sticky bottom-3 z-20 mx-3 mb-3 flex flex-col gap-3 rounded-2xl border border-border bg-background/95 px-4 py-3 shadow-lift backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-bold text-text">
              Tenés {changedCount} {changedCount === 1 ? 'cambio sin guardar' : 'cambios sin guardar'}.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={discardChanges}
                disabled={saving}
                className="btn-outline px-4 py-2 text-xs"
              >
                Descartar
              </button>
              <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-xs">
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        ) : null}
      </form>

      <p className="text-xs leading-5 text-muted">
        Al guardar, se actualiza el precio por kilo y la venta por kg en la tienda, las
        suscripciones y las páginas de su categoría y marca. Si desactivás la venta por kg de un
        producto por unidad, sigue vendiéndose normalmente por unidad y queda en esta lista para
        poder reactivarlo cuando quieras. Los productos que no tienen precio propio usan el cálculo
        bolsa ÷ peso; si cargás un valor acá, se usa ese precio. Los productos fraccionados se
        venden solo por kg: para dejar de ofrecerlos, archivalos desde el catálogo.
      </p>
    </div>
  );
}
