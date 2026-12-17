'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import CatalogTabs from '@/components/admin/catalog-tabs';
import { Alert, Badge, EmptyState, PageHeader, Spinner } from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/format';

const LISTS = [
  { key: 'featured', label: 'Destacados' },
  { key: 'offers', label: 'Ofertas' },
  { key: 'new', label: 'Novedades' },
  { key: 'catalog', label: 'Catálogo' },
];

function GripIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="9" cy="6" r="1.5" />
      <circle cx="15" cy="6" r="1.5" />
      <circle cx="9" cy="12" r="1.5" />
      <circle cx="15" cy="12" r="1.5" />
      <circle cx="9" cy="18" r="1.5" />
      <circle cx="15" cy="18" r="1.5" />
    </svg>
  );
}

function ArrowUpIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 15 6-6 6 6" />
    </svg>
  );
}

function ArrowDownIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CloseIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function priceText(item) {
  if (item.type === 'bulk') return `${formatCurrency(item.pricePerKg)} / kg`;
  if (item.offerPrice != null && item.offerPrice > 0 && item.offerPrice < item.price) {
    return `${formatCurrency(item.offerPrice)} (antes ${formatCurrency(item.price)})`;
  }
  return formatCurrency(item.price);
}

function stockText(item) {
  if (item.type === 'bulk') return `${formatNumber(item.stockKg)} kg`;
  return formatNumber(item.stock);
}

export default function ProductOrderingPage() {
  const [list, setList] = useState('featured');
  const [data, setData] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState('');
  const [query, setQuery] = useState('');
  const [dragId, setDragId] = useState('');
  const [dragOverId, setDragOverId] = useState('');

  const loadList = useCallback(async (listKey) => {
    setLoading(true);
    setError('');
    try {
      const result = await apiFetch(
        `/api/admin/catalog/ordering?list=${encodeURIComponent(listKey)}`
      );
      setData(result);
      setItems(
        (result.items || []).map((item, index) => ({ ...item, position: index + 1 }))
      );
      setDirty(false);
    } catch (requestError) {
      setError(requestError.message);
      setData(null);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setNotice('');
    setQuery('');
    setDragId('');
    setDragOverId('');
    loadList(list);
  }, [list, loadList]);

  const selectList = (nextList) => {
    if (nextList === list) return;
    if (
      dirty &&
      !window.confirm('Tenés cambios sin guardar en esta lista. ¿Querés cambiar de lista igual?')
    ) {
      return;
    }
    setDirty(false);
    setList(nextList);
  };

  const reorder = (fromIndex, toIndex) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= items.length ||
      toIndex >= items.length
    ) {
      return;
    }
    setItems((current) => {
      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next.map((item, index) => ({ ...item, position: index + 1 }));
    });
    setDirty(true);
    setNotice('');
    setError('');
  };

  const handleDragStart = (event, item) => {
    if (isFiltering) {
      event.preventDefault();
      return;
    }
    setDragId(item.id);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', item.id);
  };

  const handleDragOver = (event, item) => {
    if (isFiltering || !dragId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverId !== item.id) setDragOverId(item.id);
  };

  const handleDrop = (event, targetIndex) => {
    event.preventDefault();
    if (isFiltering) return;
    const sourceId = dragId || event.dataTransfer.getData('text/plain');
    const sourceIndex = items.findIndex((item) => item.id === sourceId);
    if (sourceIndex >= 0) reorder(sourceIndex, targetIndex);
    setDragId('');
    setDragOverId('');
  };

  const handleDragEnd = () => {
    setDragId('');
    setDragOverId('');
  };

  const discardChanges = () => {
    setItems((data?.items || []).map((item, index) => ({ ...item, position: index + 1 })));
    setDirty(false);
    setError('');
    setNotice('');
    setDragId('');
    setDragOverId('');
  };

  const saveOrder = async () => {
    if (!dirty || saving) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const result = await apiFetch('/api/admin/catalog/ordering', {
        method: 'PATCH',
        body: { list, ids: items.map((item) => item.id) },
      });
      const savedItems = items.map((item, index) => ({ ...item, position: index + 1 }));
      setData((current) => (current ? { ...current, items: savedItems } : current));
      setItems(savedItems);
      setDirty(false);
      setNotice(
        `Orden guardado (${result.updated} productos). La tienda ya muestra el nuevo orden en ${data?.label || 'esta sección'}.`
      );
    } catch (requestError) {
      setError(
        requestError.code === 'ORDERING_STALE'
          ? 'La lista cambió mientras ordenabas. Recargala para ver los cambios y volvé a intentar.'
          : requestError.message
      );
    } finally {
      setSaving(false);
    }
  };

  const canRemove = list === 'featured' || list === 'offers';
  const removeLabel = list === 'featured' ? 'Quitar de Destacados' : 'Quitar de Ofertas';

  const removeProduct = async (item) => {
    if (!canRemove || dirty || saving || removingId) return;
    const question =
      list === 'featured'
        ? `¿Quitar "${item.name}" de Destacados? Dejará de aparecer en esa sección del home. Podés volver a destacarlo desde su ficha.`
        : `¿Quitar "${item.name}" de Ofertas? Se eliminará su precio de oferta y dejará de aparecer en esa sección.`;
    if (!window.confirm(question)) return;

    setRemovingId(item.id);
    setError('');
    setNotice('');
    try {
      await apiFetch(
        `/api/admin/catalog/ordering/${encodeURIComponent(list)}/${encodeURIComponent(item.id)}`,
        { method: 'DELETE' }
      );
      setItems((current) =>
        current
          .filter((currentItem) => currentItem.id !== item.id)
          .map((currentItem, index) => ({ ...currentItem, position: index + 1 }))
      );
      setData((current) =>
        current
          ? {
              ...current,
              total: Math.max(current.total - 1, 0),
              hiddenCount: Math.max(current.hiddenCount - (item.visible ? 0 : 1), 0),
              items: current.items.filter((currentItem) => currentItem.id !== item.id),
            }
          : current
      );
      setNotice(`"${item.name}" se quitó de ${data?.label || 'la lista'}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRemovingId('');
    }
  };

  const isFiltering = Boolean(query.trim());
  const filteredItems = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items
      .map((item, index) => ({ item, index }))
      .filter(
        ({ item }) =>
          !term ||
          `${item.name} ${item.sku || ''}`.toLowerCase().includes(term)
      );
  }, [items, query]);

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        eyebrow="Catálogo"
        title="Ordenar productos"
        description="Arrastrá los productos o usá las flechas para decidir en qué orden aparecen en cada sección. Cada lista tiene su propio orden y se guarda por separado."
        actions={
          <Link href="/admin/catalogo" className="btn-outline px-4 py-2 text-xs">
            Volver a productos
          </Link>
        }
      />

      <CatalogTabs />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Listas para ordenar">
        {LISTS.map((option) => {
          const active = list === option.key;
          return (
            <button
              key={option.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectList(option.key)}
              className={`rounded-full border px-4 py-2 text-xs font-extrabold transition ${
                active
                  ? 'border-primary bg-primary text-primary-contrast shadow-sm'
                  : 'border-border bg-background text-muted hover:border-primary hover:text-primary'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-text">
              {data?.label || LISTS.find((option) => option.key === list)?.label}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted">
              {data?.description ||
                'Cargando la lista para ordenar...'}
            </p>
            {data ? (
              <p className="mt-2 text-[11px] font-semibold text-muted">
                {data.total} producto{data.total === 1 ? '' : 's'} en la lista
                {data.hiddenCount
                  ? ` · ${data.hiddenCount} no se muestra${data.hiddenCount === 1 ? '' : 'n'} en la tienda por estado, precio o stock`
                  : ''}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar en la lista..."
              className="field-input h-9 w-56 py-1 text-xs"
              aria-label="Buscar producto en la lista"
            />
            <button
              type="button"
              onClick={() => loadList(list)}
              disabled={loading || saving}
              className="btn-outline px-3 py-2 text-xs disabled:opacity-50"
            >
              Recargar
            </button>
          </div>
        </div>
        <p className="mt-3 rounded-base bg-surface px-3 py-2 text-[11px] leading-5 text-muted">
          Arrastrá cada fila desde el ícono de puntos o movela con las flechas ↑ ↓. Los cambios no se
          aplican hasta que tocás <strong className="font-bold text-text">Guardar orden</strong>. Las
          primeras posiciones son las que se ven primero en la tienda.
          {canRemove
            ? ` Para sacar un producto de ${data?.label || 'esta lista'}, usá el botón Quitar de su fila.`
            : ''}
        </p>
        {isFiltering ? (
          <p className="mt-2 text-[11px] font-semibold text-secondary">
            Para arrastrar, limpiá la búsqueda. Con la búsqueda activa podés usar las flechas para
            mover el producto dentro del orden general.
          </p>
        ) : null}
      </section>

      {loading ? (
        <div className="surface-card p-10">
          <Spinner label="Cargando productos..." />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No hay productos en esta lista"
          description={
            list === 'featured'
              ? 'Marcá productos como “Destacar en el home” desde la ficha de cada producto para que aparezcan acá.'
              : list === 'offers'
                ? 'Los productos con oferta vigente aparecen automáticamente en esta lista.'
                : 'No encontramos productos activos para ordenar.'
          }
          action={
            <Link href="/admin/catalogo" className="btn-primary px-4 py-2 text-xs">
              Ir a productos
            </Link>
          }
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="No encontramos productos con esa búsqueda"
          description="Probá con otro nombre o SKU, o limpiá el buscador para ver la lista completa."
        />
      ) : (
        <section className="surface-card overflow-hidden">
          <div className="hidden border-b border-border bg-surface px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted sm:flex sm:items-center sm:gap-3">
            <span className="w-9 text-center">#</span>
            <span className="w-6" aria-hidden="true" />
            <span className="w-12" aria-hidden="true" />
            <span className="flex-1">Producto</span>
            <span className="w-[150px] text-right">Acciones</span>
          </div>
          <ul className="divide-y divide-border">
            {filteredItems.map(({ item, index }) => {
              const isDragging = dragId === item.id;
              const isDragOver = dragOverId === item.id && dragId !== item.id;
              return (
                <li
                  key={item.id}
                  draggable={!isFiltering}
                  onDragStart={(event) => handleDragStart(event, item)}
                  onDragOver={(event) => handleDragOver(event, item)}
                  onDrop={(event) => handleDrop(event, index)}
                  onDragEnd={handleDragEnd}
                  className={`flex flex-wrap items-center gap-3 px-4 py-3 transition sm:flex-nowrap ${
                    !isFiltering ? 'cursor-grab active:cursor-grabbing' : ''
                  } ${isDragging ? 'opacity-45' : ''} ${
                    isDragOver ? 'bg-primary/10 ring-1 ring-inset ring-primary/40' : ''
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                      index < 8
                        ? 'bg-primary text-primary-contrast'
                        : 'bg-surface text-muted'
                    }`}
                    title={`Posición ${index + 1}`}
                  >
                    {index + 1}
                  </span>
                  <span
                    className={`hidden shrink-0 text-muted sm:inline-flex ${
                      isFiltering ? 'opacity-30' : ''
                    }`}
                    aria-hidden="true"
                  >
                    <GripIcon />
                  </span>
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-base border border-border bg-surface">
                    {item.image?.url ? (
                      <img
                        src={item.image.url}
                        alt={item.image.alt || item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-sm font-extrabold text-muted">
                        {item.name?.slice(0, 1)?.toUpperCase() || '?'}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="min-w-0 truncate text-sm font-extrabold text-text">
                        {item.name}
                      </p>
                      {item.isFeatured ? <Badge tone="info">Destacado</Badge> : null}
                      {!item.visible ? (
                        <Badge tone="warning">
                          No se muestra: {item.hiddenReason || 'sin stock'}
                        </Badge>
                      ) : null}
                      {item.status && item.status !== 'activo' ? (
                        <Badge tone="neutral">{item.status}</Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {item.sku || 'Sin SKU'} · {priceText(item)} · Stock: {stockText(item)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => reorder(index, index - 1)}
                      disabled={index === 0 || saving || removingId === item.id}
                      aria-label={`Subir ${item.name}`}
                      title="Subir un lugar"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-base border border-border text-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowUpIcon />
                    </button>
                    <button
                      type="button"
                      onClick={() => reorder(index, index + 1)}
                      disabled={
                        index === items.length - 1 || saving || removingId === item.id
                      }
                      aria-label={`Bajar ${item.name}`}
                      title="Bajar un lugar"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-base border border-border text-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowDownIcon />
                    </button>
                    {canRemove ? (
                      <button
                        type="button"
                        onClick={() => removeProduct(item)}
                        disabled={dirty || saving || removingId === item.id}
                        aria-label={`${removeLabel}: ${item.name}`}
                        title={
                          dirty
                            ? 'Guardá o descartá los cambios de orden antes de quitar productos'
                            : removeLabel
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-base border border-error/30 px-2.5 text-[11px] font-bold text-error transition hover:border-error hover:bg-error/5 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <CloseIcon />
                        {removingId === item.id ? 'Quitando...' : 'Quitar'}
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {dirty ? (
        <div className="fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-md flex-wrap items-center justify-center gap-2 rounded-2xl border border-border bg-background px-4 py-3 shadow-lift sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2">
          <span className="text-xs font-bold text-text">Tenés cambios sin guardar</span>
          <button
            type="button"
            onClick={discardChanges}
            disabled={saving}
            className="rounded-full px-3 py-2 text-xs font-bold text-muted transition hover:text-error disabled:opacity-50"
          >
            Descartar
          </button>
          <button
            type="button"
            onClick={saveOrder}
            disabled={saving || isFiltering}
            className="btn-primary px-4 py-2 text-xs disabled:opacity-50"
            title={
              isFiltering
                ? 'Limpiá la búsqueda para guardar el orden'
                : 'Guardar el nuevo orden'
            }
          >
            {saving ? 'Guardando...' : 'Guardar orden'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
