'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CategoryMultiSelect from '@/components/admin/category-multi-select';
import { Alert, Badge, EmptyState, PageHeader, Spinner } from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { PRODUCT_STATUS_OPTIONS, STATUS_TONES, labelFromOptions } from '@/lib/catalog';
import { formatNumber } from '@/lib/format';

function sameIds(left = [], right = []) {
  return (
    left.length === right.length &&
    left.every((value, index) => String(value) === String(right[index]))
  );
}

function categoryOptionLabel(category) {
  const parent = category?.parent?.name || '';
  return `${parent ? `${parent} / ` : ''}${category.name}${category.isActive === false ? ' (inactiva)' : ''}`;
}

export default function ProductCategoriesPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState(null);
  const [values, setValues] = useState({});
  const [originalValues, setOriginalValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const loadedRef = useRef(false);

  const applyData = useCallback((data = {}) => {
    const nextItems = Array.isArray(data.items) ? data.items : [];
    const nextValues = {};
    nextItems.forEach((item) => {
      nextValues[item.id] = Array.isArray(item.categoryIds)
        ? item.categoryIds.map(String)
        : [];
    });
    setItems(nextItems);
    setCategories(Array.isArray(data.categories) ? data.categories : []);
    setSummary(data.summary || null);
    setValues(nextValues);
    setOriginalValues(nextValues);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const data = await apiFetch('/api/admin/catalog/product-categories');
      applyData(data);
    } catch (requestError) {
      setError(requestError.message);
      applyData({});
    } finally {
      setLoading(false);
    }
  }, [applyData]);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    load();
  }, [load]);

  const isChanged = useCallback(
    (item) => !sameIds(values[item.id] || [], originalValues[item.id] || []),
    [values, originalValues]
  );

  const changedItems = useMemo(
    () => items.filter((item) => isChanged(item)),
    [items, isChanged]
  );
  const changedCount = changedItems.length;

  const liveSummary = useMemo(() => {
    const counts = items.map((item) => (values[item.id] || []).length);
    return {
      total: items.length,
      withoutCategory: counts.filter((count) => count === 0).length,
      multiple: counts.filter((count) => count > 1).length,
    };
  }, [items, values]);

  const categoryNameMap = useMemo(
    () => new Map(categories.map((category) => [String(category.id), category.name])),
    [categories]
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      const savedIds = originalValues[item.id] || [];
      if (categoryFilter === '__none__') {
        if (savedIds.length) return false;
      } else if (categoryFilter && !savedIds.includes(categoryFilter)) {
        return false;
      }
      if (!query) return true;
      const categoryNames = savedIds
        .map((categoryId) => categoryNameMap.get(String(categoryId)) || '')
        .join(' ');
      return [item.name, item.sku, categoryNames]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [items, search, statusFilter, categoryFilter, originalValues, categoryNameMap]);

  useEffect(() => {
    if (!changedCount) return undefined;
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [changedCount]);

  const updateCategories = (itemId, categoryIds) => {
    setValues((current) => ({
      ...current,
      [itemId]: (categoryIds || []).map(String),
    }));
    if (notice) setNotice('');
  };

  const discardChanges = () => {
    setValues(originalValues);
    setError('');
    setNotice('');
  };

  const handleSave = async (event) => {
    event?.preventDefault?.();
    if (saving || !changedCount) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const updates = changedItems.map((item) => ({
        id: item.id,
        categoryIds: values[item.id] || [],
      }));
      const data = await apiFetch('/api/admin/catalog/product-categories', {
        method: 'PATCH',
        body: { updates },
      });
      applyData(data);
      setNotice(
        `Se guardaron las categorías de ${updates.length} ${
          updates.length === 1 ? 'producto' : 'productos'
        }.`
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const summaryCards = [
    {
      label: 'Productos',
      value: formatNumber(liveSummary.total, { maximumFractionDigits: 0 }),
      hint: `${summary?.active ?? 0} activos`,
    },
    {
      label: 'Sin categoría',
      value: formatNumber(liveSummary.withoutCategory, { maximumFractionDigits: 0 }),
      hint: 'No aparecen en páginas de categoría',
      warning: liveSummary.withoutCategory > 0,
    },
    {
      label: 'Con varias categorías',
      value: formatNumber(liveSummary.multiple, { maximumFractionDigits: 0 }),
      hint: 'Aparecen en todas las que tengan asignadas',
    },
    {
      label: 'Categorías disponibles',
      value: formatNumber(categories.length, { maximumFractionDigits: 0 }),
      hint: 'Incluye categorías inactivas',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catálogo"
        title="Categorías por producto"
        description="Asigná una o varias categorías a cada producto y guardá todos los cambios juntos. La primera categoría (★) es la principal."
        actions={
          <>
            <Link href="/admin/catalogo/categorias" className="btn-outline px-4 py-2 text-xs">
              Administrar categorías
            </Link>
            <Link href="/admin/catalogo" className="btn-outline px-4 py-2 text-xs">
              Volver al catálogo
            </Link>
          </>
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Resumen de categorías por producto"
      >
        {summaryCards.map((card) => (
          <article key={card.label} className="surface-card p-5">
            <p className="text-sm font-semibold text-muted">{card.label}</p>
            <p
              className={`mt-2 text-3xl font-extrabold ${
                card.warning ? 'text-secondary' : 'text-text'
              }`}
            >
              {card.value}
            </p>
            <p className="mt-1 text-xs text-muted">{card.hint}</p>
          </article>
        ))}
      </section>

      <form onSubmit={handleSave} className="surface-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por producto, SKU o categoría"
              aria-label="Buscar productos"
              className="field-input sm:max-w-xs"
            />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filtrar por estado"
              className="field-input sm:w-44"
            >
              <option value="">Todos los estados</option>
              {PRODUCT_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filtrar por categoría"
              className="field-input sm:w-60"
            >
              <option value="">Todas las categorías</option>
              <option value="__none__">Sin categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {categoryOptionLabel(category)}
                </option>
              ))}
            </select>
          </div>
          <p className="whitespace-nowrap text-xs font-semibold text-muted">
            {filteredItems.length} de {items.length} productos
          </p>
        </div>

        {loading ? (
          <div className="p-6">
            <Spinner label="Cargando productos y categorías..." />
          </div>
        ) : null}

        {!loading && !error && !items.length ? (
          <div className="p-6">
            <EmptyState
              title="Todavía no hay productos"
              description="Cuando crees productos, van a aparecer acá para asignarles categorías."
            />
          </div>
        ) : null}

        {!loading && items.length > 0 && !filteredItems.length ? (
          <div className="p-6">
            <EmptyState
              title="No hay productos para mostrar"
              description="Probá con otra búsqueda o cambiá los filtros."
            />
          </div>
        ) : null}

        {!loading && filteredItems.length ? (
          <div className="divide-y divide-border">
            {filteredItems.map((item) => {
              const changed = isChanged(item);
              return (
                <div
                  key={item.id}
                  className={`grid gap-3 p-4 lg:grid-cols-[minmax(0,300px)_1fr] lg:items-start ${
                    changed ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-text">{item.name}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                      <span>{item.sku || 'Sin SKU'}</span>
                      <Badge tone={STATUS_TONES[item.status] || 'neutral'}>
                        {labelFromOptions(PRODUCT_STATUS_OPTIONS, item.status)}
                      </Badge>
                      {changed ? <Badge tone="info">Sin guardar</Badge> : null}
                    </div>
                  </div>
                  <CategoryMultiSelect
                    compact
                    id={`product-categories-${item.id}`}
                    value={values[item.id] || []}
                    categories={categories}
                    onChange={(next) => updateCategories(item.id, next)}
                    disabled={saving}
                  />
                </div>
              );
            })}
          </div>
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
        Podés asignar varias categorías a cada producto. La primera (★) es la categoría
        principal y se usa en la ficha del producto, las migas de pan y Google Merchant. Al
        guardar se actualizan la tienda, las páginas de categoría, el menú y el sitemap. Los
        productos sin categoría no aparecen en las páginas de categoría.
      </p>
    </div>
  );
}
