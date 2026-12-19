'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import CatalogTabs from '@/components/admin/catalog-tabs';
import {
  Alert,
  Badge,
  EmptyState,
  Modal,
  PageHeader,
  Pagination,
  Spinner,
} from '@/components/admin/ui';
import { apiFetch } from '@/lib/api';
import {
  PRODUCT_STATUS_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  STATUS_TONES,
  labelFromOptions,
} from '@/lib/catalog';
import { formatCurrency, formatNumber } from '@/lib/format';

function productContentState(product) {
  const missingImage = !(product.images?.length > 0);
  const clean = (value) =>
    String(value || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const missingDescription = !clean(product.description) || !clean(product.shortDescription);
  return { missingImage, missingDescription };
}

function ProductThumb({ product }) {
  const image = product.images?.find((item) => item.isPrimary) || product.images?.[0];

  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-base border border-border bg-surface">
      {image ? (
        <img
          src={image.url}
          alt={image.alt || product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-sm font-extrabold text-muted">
          {product.name?.slice(0, 1)?.toUpperCase() || '?'}
        </span>
      )}
    </div>
  );
}

function priceLabel(product) {
  if (product.type === 'bulk') {
    return (
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
        <span className="font-semibold">{formatCurrency(product.pricePerKg)}</span>
        <span className="text-xs text-muted"> / kg</span>
      </div>
    );
  }

  const normalPrice = Number(product.price) || 0;
  const offerPrice = Number(product.offerPrice) || 0;
  const discountPercent =
    normalPrice > 0 && offerPrice > 0 && offerPrice < normalPrice
      ? Math.round(((normalPrice - offerPrice) / normalPrice) * 100)
      : 0;

  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
      <span className="font-semibold">
        {formatCurrency(product.offerPrice ?? product.price)}
      </span>
      {product.offerPrice ? (
        <span className="text-xs text-muted line-through">{formatCurrency(product.price)}</span>
      ) : null}
      {discountPercent > 0 ? (
        <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
          Oferta -{discountPercent}%
        </span>
      ) : null}
    </div>
  );
}

function stockLabel(product) {
  if (product.type === 'bulk') {
    return `${formatNumber(product.stockKg)} kg`;
  }

  return formatNumber(product.stock);
}

function isLowStock(product) {
  if (product.type === 'bulk') return Number(product.stockKg) <= Number(product.minStockKg);
  return Number(product.stock) <= Number(product.minStock);
}

function ExternalLinkIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
    </svg>
  );
}

function CopyIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function TrashIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="m6 7 1 13h10l1-13" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );
}

function ProductIdentity({ product }) {
  const { missingImage, missingDescription } = productContentState(product);

  return (
    <div className="flex min-w-0 items-center gap-3">
      <ProductThumb product={product} />
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate font-semibold">{product.name}</p>
          {product.subscriptionOnly ? (
            <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-primary">
              Solo suscripción
            </span>
          ) : null}
          {product.isFeatured ? (
            <span title="Destacado" className="shrink-0 text-secondary">
              ★
            </span>
          ) : null}
        </div>
        <p className="truncate text-xs text-muted">
          {product.sku || 'Sin SKU'} · {labelFromOptions(PRODUCT_TYPE_OPTIONS, product.type)}
          {product.category?.name ? ` · ${product.category.name}` : ''}
        </p>
        {missingImage || missingDescription ? (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {missingImage ? (
              <span className="rounded-full bg-error/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-error">
                Sin imagen
              </span>
            ) : null}
            {missingDescription ? (
              <span className="rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-secondary">
                Sin descripción
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

const CATALOG_STATE_KEY = 'poroto:admin:catalog:list-state';
const PAGE_SIZE_OPTIONS = [20, 50, 100];

function readCatalogState() {
  if (typeof window === 'undefined') return null;

  try {
    return JSON.parse(window.sessionStorage.getItem(CATALOG_STATE_KEY) || 'null');
  } catch {
    return null;
  }
}

export default function CatalogPage() {
  const router = useRouter();
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    type: '',
    category: '',
    subscriptionOnly: '',
    content: '',
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [hydrated, setHydrated] = useState(false);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [deleteBusyId, setDeleteBusyId] = useState('');
  const [duplicateBusyId, setDuplicateBusyId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [summaryKey, setSummaryKey] = useState(0);
  const [stockProduct, setStockProduct] = useState(null);
  const [stockAmount, setStockAmount] = useState('');
  const [stockError, setStockError] = useState('');
  const [stockSaving, setStockSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkBusy, setBulkBusy] = useState('');
  const [notice, setNotice] = useState('');
  const [bulkCategory, setBulkCategory] = useState('');
  const [bulkBrand, setBulkBrand] = useState('');
  const [bulkTag, setBulkTag] = useState('');
  const [bulkPricePercent, setBulkPricePercent] = useState('');
  const selectAllRef = useRef(null);
  const pendingScrollRef = useRef(null);
  const lastScrollRef = useRef(0);
  const persistReadyRef = useRef(false);
  const catalogStateRef = useRef({
    filters: { search: '', status: '', type: '', category: '', subscriptionOnly: '', content: '' },
    page: 1,
    limit: 20,
  });
  const pageIds = items.map((product) => product.id);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const somePageSelected = pageIds.some((id) => selectedIds.includes(id));

  useEffect(() => {
    const saved = readCatalogState();
    if (saved) {
      if (saved.filters) {
        setFilters((current) => ({
          ...current,
          ...saved.filters,
          subscriptionOnly: saved.filters.subscriptionOnly || '',
          content: saved.filters.content || '',
        }));
      }
      if (Number.isFinite(Number(saved.page)) && Number(saved.page) > 0) setPage(Number(saved.page));
      if (PAGE_SIZE_OPTIONS.includes(Number(saved.limit))) setLimit(Number(saved.limit));
      if (Number.isFinite(Number(saved.scrollY))) {
        pendingScrollRef.current = Number(saved.scrollY);
        lastScrollRef.current = Number(saved.scrollY);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    catalogStateRef.current = { ...catalogStateRef.current, filters, page, limit };

    if (!hydrated) return;

    persistReadyRef.current = true;
    try {
      window.sessionStorage.setItem(
        CATALOG_STATE_KEY,
        JSON.stringify({ ...catalogStateRef.current, scrollY: lastScrollRef.current })
      );
    } catch {
      // Sin persistencia disponible, la lista sigue funcionando normalmente.
    }
  }, [filters, hydrated, limit, page]);

  useEffect(() => {
    let ticking = false;

    const save = () => {
      if (!persistReadyRef.current) return;

      try {
        window.sessionStorage.setItem(
          CATALOG_STATE_KEY,
          JSON.stringify({ ...catalogStateRef.current, scrollY: lastScrollRef.current })
        );
      } catch {
        // El navegador puede bloquear sessionStorage; la lista sigue funcionando sin persistencia.
      }
    };

    const onScroll = () => {
      lastScrollRef.current = window.scrollY;
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        save();
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      save();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!hydrated || loading || pendingScrollRef.current == null) return undefined;

    const target = pendingScrollRef.current;
    pendingScrollRef.current = null;
    lastScrollRef.current = target;
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: target, behavior: 'auto' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [hydrated, items.length, loading]);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = somePageSelected && !allPageSelected;
    }
  }, [allPageSelected, somePageSelected]);

  useEffect(() => {
    setSelectedIds([]);
  }, [filters]);

  useEffect(() => {
    let active = true;

    Promise.all([
      apiFetch('/api/admin/categories?limit=200'),
      apiFetch('/api/admin/brands?limit=200'),
      apiFetch('/api/admin/tags?limit=200'),
    ])
      .then(([categoryData, brandData, tagData]) => {
        if (!active) return;
        setCategories(categoryData.items || []);
        setBrands(brandData.items || []);
        setTags(tagData.items || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    apiFetch('/api/admin/catalog/summary')
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [reloadKey, summaryKey]);

  useEffect(() => {
    if (!hydrated) return undefined;

    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.status) params.set('status', filters.status);
      if (filters.type) params.set('type', filters.type);
      if (filters.category) params.set('category', filters.category);
      if (filters.subscriptionOnly) {
        params.set('subscriptionOnly', filters.subscriptionOnly);
      }
      if (filters.content) params.set('content', filters.content);

      try {
        const data = await apiFetch(`/api/admin/products?${params.toString()}`);
        if (active) {
          setItems(data.items || []);
          setPagination(data.pagination);
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, hydrated, limit, page, reloadKey]);

  const updateFilter = (name, value) => {
    setPage(1);
    setError('');
    setNotice('');
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const updateLimit = (value) => {
    setPage(1);
    setError('');
    setNotice('');
    setLimit(PAGE_SIZE_OPTIONS.includes(Number(value)) ? Number(value) : 20);
  };

  const openStockModal = (product) => {
    setStockProduct(product);
    setStockAmount('');
    setStockError('');
    setError('');
    setNotice('');
  };

  const closeStockModal = () => {
    if (stockSaving) return;
    setStockProduct(null);
    setStockAmount('');
    setStockError('');
  };

  const submitStockAdd = async (event) => {
    event.preventDefault();
    if (!stockProduct || stockSaving) return;

    const amount = Number(String(stockAmount).replace(',', '.'));
    if (!Number.isFinite(amount) || amount <= 0) {
      setStockError('Ingresá una cantidad mayor a 0.');
      return;
    }
    if (stockProduct.type !== 'bulk' && !Number.isInteger(amount)) {
      setStockError('Para productos por unidad, ingresá un número entero.');
      return;
    }

    const isBulk = stockProduct.type === 'bulk';
    const currentStock = isBulk
      ? Number(stockProduct.stockKg) || 0
      : Number(stockProduct.stock) || 0;
    const nextStock = Math.round((currentStock + amount) * 1000) / 1000;

    setStockSaving(true);
    setStockError('');
    try {
      const data = await apiFetch(`/api/admin/products/${stockProduct.id}/stock`, {
        method: 'PATCH',
        body: isBulk ? { stockKg: nextStock } : { stock: nextStock },
      });
      const updated = { ...stockProduct, ...data.product };
      setItems((current) =>
        current.map((item) => (item.id === stockProduct.id ? updated : item))
      );
      setNotice(
        `Stock actualizado: "${updated.name}" ahora tiene ${stockLabel(updated)}.`
      );
      setStockProduct(null);
      setStockAmount('');
      setStockError('');
      setSummaryKey((current) => current + 1);
    } catch (requestError) {
      setStockError(requestError.message);
    } finally {
      setStockSaving(false);
    }
  };

  const archive = async (product) => {
    if (!window.confirm(`¿Archivar "${product.name}"? Dejará de mostrarse en la tienda.`)) return;

    setBusyId(product.id);
    setError('');
    setNotice('');

    try {
      await apiFetch(`/api/admin/products/${product.id}`, { method: 'DELETE' });
      setNotice(`"${product.name}" se archivó correctamente.`);
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId('');
    }
  };

  const duplicateProduct = async (product) => {
    setDuplicateBusyId(product.id);
    setError('');
    setNotice('');

    try {
      const data = await apiFetch(`/api/admin/products/${product.id}/duplicate`, {
        method: 'POST',
      });
      const copy = data.product;
      setNotice(`"${product.name}" se duplicó como borrador.`);
      router.push(`/admin/catalogo/productos/${copy.id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDuplicateBusyId('');
    }
  };

  const destroyProduct = async (product) => {
    if (
      !window.confirm(
        `¿Eliminar definitivamente "${product.name}"? Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }

    setDeleteBusyId(product.id);
    setError('');
    setNotice('');

    try {
      await apiFetch(`/api/admin/products/${product.id}/permanent`, { method: 'DELETE' });
      setSelectedIds((current) => current.filter((id) => id !== product.id));
      setNotice(`"${product.name}" se eliminó definitivamente.`);
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeleteBusyId('');
    }
  };

  const toggleSelection = (id, checked) => {
    setSelectedIds((current) => {
      if (checked) return current.includes(id) ? current : [...current, id];
      return current.filter((value) => value !== id);
    });
  };

  const toggleAllPage = (checked) => {
    setSelectedIds((current) => {
      if (checked) return [...new Set([...current, ...pageIds])];
      return current.filter((id) => !pageIds.includes(id));
    });
  };

  const clearSelection = () => {
    setSelectedIds([]);
    setNotice('');
  };

  const bulkActionLabels = {
    publish: 'Publicar',
    draft: 'Pasar a borrador',
    archive: 'Archivar',
    delete: 'Eliminar definitivamente',
    feature: 'Destacar',
    unfeature: 'Quitar destacado',
    setCategory: 'Asignar categoría',
    setBrand: 'Asignar marca',
    tagAdd: 'Agregar etiqueta',
    tagRemove: 'Quitar etiqueta',
    price: 'Ajustar precios',
  };

  const runBulkAction = async (action, payload = {}) => {
    if (!selectedIds.length) return;

    if (
      action === 'archive' &&
      !window.confirm(`¿Archivar ${selectedIds.length} producto(s)? Dejarán de mostrarse en la tienda.`)
    ) {
      return;
    }

    if (
      action === 'delete' &&
      !window.confirm(
        `¿Eliminar definitivamente ${selectedIds.length} producto(s)? Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }

    if (action === 'price') {
      const change = Number(payload.percent) || 0;
      const direction = change >= 0 ? 'aumentar' : 'reducir';
      if (
        !window.confirm(
          `¿${direction === 'aumentar' ? 'Aumentar' : 'Reducir'} los precios de ${selectedIds.length} producto(s) un ${Math.abs(change)}%?`
        )
      ) {
        return;
      }
    }

    setBulkBusy(action);
    setError('');
    setNotice('');

    try {
      const data = await apiFetch('/api/admin/products/bulk', {
        method: 'PATCH',
        body: { ids: selectedIds, action, ...payload },
      });
      const count = data.found ?? selectedIds.length;
      setNotice(
        `${count} producto${count === 1 ? '' : 's'} actualizado${count === 1 ? '' : 's'} con "${bulkActionLabels[action]}".`
      );
      setSelectedIds([]);
      setBulkCategory('');
      setBulkBrand('');
      setBulkTag('');
      setBulkPricePercent('');
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBulkBusy('');
    }
  };

  const assignCategory = () => {
    if (!bulkCategory) return;
    runBulkAction('setCategory', {
      categoryId: bulkCategory === '__none__' ? null : bulkCategory,
    });
  };

  const assignBrand = () => {
    if (!bulkBrand) return;
    runBulkAction('setBrand', {
      brandId: bulkBrand === '__none__' ? null : bulkBrand,
    });
  };

  const applyTag = (action) => {
    if (!bulkTag) return;
    runBulkAction(action, { tagId: bulkTag });
  };

  const adjustPrices = (direction) => {
    const percent = Number(bulkPricePercent);
    if (!Number.isFinite(percent) || percent <= 0) {
      setError('Ingresá un porcentaje mayor a 0 para ajustar los precios.');
      return;
    }
    runBulkAction('price', { percent: direction * percent });
  };

  const stats = [
    {
      label: 'Productos',
      value: summary?.products.total ?? '—',
      hint: `${summary?.products.active ?? '—'} activos`,
    },
    {
      label: 'Stock bajo',
      value: summary?.products.lowStock ?? '—',
      hint: 'Unidades y fraccionados',
    },
    {
      label: 'Borradores',
      value: summary?.products.draft ?? '—',
      hint: 'Pendientes de publicar',
    },
    {
      label: 'Para completar',
      value: summary?.products.missingContent ?? '—',
      hint: `${summary?.products.missingImage ?? '—'} sin imagen · ${summary?.products.missingDescription ?? '—'} sin descripción`,
      onClick: () => updateFilter('content', filters.content === 'missing-any' ? '' : 'missing-any'),
      active: filters.content === 'missing-any',
    },
    {
      label: 'Medios',
      value: summary?.media ?? '—',
      hint: `${summary?.categories ?? '—'} categorías · ${summary?.brands ?? '—'} marcas`,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catálogo"
        title="Productos"
        description="Gestioná productos por unidad y fraccionados, su stock, precios, imágenes y SEO."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/precios-kg" className="btn-outline px-4 py-2 text-xs">
              Precios por kg
            </Link>
            <Link
              href="/admin/catalogo/ordenar"
              className="btn-outline px-4 py-2 text-xs"
            >
              Ordenar productos
            </Link>
            <Link href="/admin/catalogo/productos/nuevo" className="btn-primary px-4 py-2 text-xs">
              Nuevo producto
            </Link>
          </div>
        }
      />

      <CatalogTabs />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Resumen del catálogo">
        {stats.map((stat) => {
          const Wrapper = stat.onClick ? 'button' : 'article';
          return (
            <Wrapper
              key={stat.label}
              type={stat.onClick ? 'button' : undefined}
              onClick={stat.onClick}
              title={stat.onClick ? 'Filtrar productos para completar' : undefined}
              className={`surface-card p-5 text-left ${
                stat.onClick
                  ? `w-full transition hover:border-primary hover:shadow-soft ${
                      stat.active ? 'ring-2 ring-primary/30' : ''
                    }`
                  : ''
              }`}
            >
              <p className="text-sm font-semibold text-muted">{stat.label}</p>
              <p className="mt-2 text-3xl font-extrabold">{stat.value}</p>
              <p className="mt-1 text-xs text-muted">{stat.hint}</p>
            </Wrapper>
          );
        })}
      </section>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}

      <section className="surface-card p-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_180px_180px_220px]">
          <input
            type="search"
            className="field-input"
            placeholder="Buscar por nombre, descripción o SKU"
            value={filters.search}
            onChange={(event) => updateFilter('search', event.target.value)}
          />
          <select
            className="field-input"
            value={filters.status}
            onChange={(event) => updateFilter('status', event.target.value)}
          >
            <option value="">Todos los estados</option>
            {PRODUCT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className="field-input"
            value={filters.type}
            onChange={(event) => updateFilter('type', event.target.value)}
          >
            <option value="">Todos los tipos</option>
            {PRODUCT_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className="field-input"
            value={filters.category}
            onChange={(event) => updateFilter('category', event.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.parent?.name ? `${category.parent.name} / ` : ''}
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="catalog-subscription" className="text-xs font-semibold text-muted">
              Catálogo
            </label>
            <select
              id="catalog-subscription"
              value={filters.subscriptionOnly}
              onChange={(event) => updateFilter('subscriptionOnly', event.target.value)}
              className="field-input h-9 w-52 py-1 text-xs"
            >
              <option value="">Todos los productos</option>
              <option value="true">Solo suscripciones</option>
              <option value="false">Catálogo normal</option>
            </select>
            <label
              htmlFor="catalog-content"
              className="ml-1 text-xs font-semibold text-muted sm:ml-2"
            >
              Contenido
            </label>
            <select
              id="catalog-content"
              value={filters.content}
              onChange={(event) => updateFilter('content', event.target.value)}
              className="field-input h-9 w-64 py-1 text-xs"
            >
              <option value="">Todo completo</option>
              <option value="missing-any">Sin descripción o imagen</option>
              <option value="missing-both">Sin descripción ni imagen</option>
              <option value="missing-image">Sin imagen</option>
              <option value="missing-description">Sin descripción</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="catalog-limit" className="text-xs font-semibold text-muted">
              Productos por página
            </label>
            <select
              id="catalog-limit"
              value={limit}
              onChange={(event) => updateLimit(event.target.value)}
              className="field-input h-9 w-24 py-1 text-xs"
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="surface-card p-10">
          <Spinner label="Cargando productos..." />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No encontramos productos"
          description="Probá cambiar los filtros o creá el primer producto del catálogo."
          action={
            <Link href="/admin/catalogo/productos/nuevo" className="btn-primary px-4 py-2 text-xs">
              Nuevo producto
            </Link>
          }
        />
      ) : (
        <>
          <section className="surface-card p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-text">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={(event) => toggleAllPage(event.target.checked)}
                  className="h-4 w-4 rounded border-border"
                  style={{ accentColor: 'var(--color-primary)' }}
                />
                Seleccionar todos los de esta página
              </label>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-bold text-muted">
                  {selectedIds.length} seleccionado{selectedIds.length === 1 ? '' : 's'}
                </span>
                {selectedIds.length ? (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="text-xs font-bold text-muted transition hover:text-error"
                  >
                    Limpiar
                  </button>
                ) : null}
              </div>
            </div>

            {selectedIds.length ? (
              <>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wide text-muted">
                  Acciones
                </span>
                <button
                  type="button"
                  onClick={() => runBulkAction('publish')}
                  disabled={Boolean(bulkBusy)}
                  className="btn-primary px-3 py-1.5 text-xs disabled:opacity-50"
                >
                  {bulkBusy === 'publish' ? 'Publicando...' : 'Publicar'}
                </button>
                <button
                  type="button"
                  onClick={() => runBulkAction('draft')}
                  disabled={Boolean(bulkBusy)}
                  className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  {bulkBusy === 'draft' ? 'Guardando...' : 'Borrador'}
                </button>
                <button
                  type="button"
                  onClick={() => runBulkAction('feature')}
                  disabled={Boolean(bulkBusy)}
                  className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  {bulkBusy === 'feature' ? 'Destacando...' : 'Destacar'}
                </button>
                <button
                  type="button"
                  onClick={() => runBulkAction('unfeature')}
                  disabled={Boolean(bulkBusy)}
                  className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  {bulkBusy === 'unfeature' ? 'Quitando...' : 'Quitar destacado'}
                </button>
                <button
                  type="button"
                  onClick={() => runBulkAction('archive')}
                  disabled={Boolean(bulkBusy)}
                  className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold text-error transition hover:border-error disabled:opacity-50"
                >
                  {bulkBusy === 'archive' ? 'Archivando...' : 'Archivar'}
                </button>
                <button
                  type="button"
                  onClick={() => runBulkAction('delete')}
                  disabled={Boolean(bulkBusy)}
                  className="rounded-base border border-error/40 px-3 py-1.5 text-xs font-bold text-error transition hover:border-error hover:bg-error/5 disabled:opacity-50"
                >
                  {bulkBusy === 'delete' ? 'Eliminando...' : 'Eliminar'}
                </button>
              </div>

              <details className="mt-3 rounded-base border border-border bg-surface/60 p-3">
                <summary className="cursor-pointer text-xs font-extrabold uppercase tracking-wide text-muted">
                  Más acciones
                </summary>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div className="rounded-base border border-border bg-background p-3">
                    <p className="text-sm font-bold text-text">Asignar categoría</p>
                    <p className="mt-0.5 text-xs text-muted">Reemplaza la categoría de todos los seleccionados.</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <select
                        value={bulkCategory}
                        onChange={(event) => setBulkCategory(event.target.value)}
                        className="field-input min-w-0 flex-1 py-2 text-xs"
                      >
                        <option value="">Elegir categoría...</option>
                        <option value="__none__">Sin categoría</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.parent?.name ? `${category.parent.name} / ` : ''}
                            {category.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={assignCategory}
                        disabled={!bulkCategory || Boolean(bulkBusy)}
                        className="rounded-base border border-border px-3 py-2 text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>

                  <div className="rounded-base border border-border bg-background p-3">
                    <p className="text-sm font-bold text-text">Asignar marca</p>
                    <p className="mt-0.5 text-xs text-muted">Reemplaza la marca de todos los seleccionados.</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <select
                        value={bulkBrand}
                        onChange={(event) => setBulkBrand(event.target.value)}
                        className="field-input min-w-0 flex-1 py-2 text-xs"
                      >
                        <option value="">Elegir marca...</option>
                        <option value="__none__">Sin marca</option>
                        {brands.map((brand) => (
                          <option key={brand.id} value={brand.id}>
                            {brand.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={assignBrand}
                        disabled={!bulkBrand || Boolean(bulkBusy)}
                        className="rounded-base border border-border px-3 py-2 text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>

                  <div className="rounded-base border border-border bg-background p-3">
                    <p className="text-sm font-bold text-text">Etiquetas</p>
                    <p className="mt-0.5 text-xs text-muted">Agregá o quitá una etiqueta sin borrar las demás.</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <select
                        value={bulkTag}
                        onChange={(event) => setBulkTag(event.target.value)}
                        className="field-input min-w-0 flex-1 py-2 text-xs"
                      >
                        <option value="">Elegir etiqueta...</option>
                        {tags.map((tag) => (
                          <option key={tag.id} value={tag.id}>
                            {tag.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => applyTag('tagAdd')}
                        disabled={!bulkTag || Boolean(bulkBusy)}
                        className="rounded-base border border-border px-3 py-2 text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
                      >
                        Agregar
                      </button>
                      <button
                        type="button"
                        onClick={() => applyTag('tagRemove')}
                        disabled={!bulkTag || Boolean(bulkBusy)}
                        className="rounded-base border border-border px-3 py-2 text-xs font-semibold text-muted transition hover:border-error hover:text-error disabled:opacity-50"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>

                  <div className="rounded-base border border-border bg-background p-3">
                    <p className="text-sm font-bold text-text">Ajustar precios</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Aplica el porcentaje al precio normal, oferta y precio por kilo.
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <div className="relative min-w-0 flex-1">
                        <input
                          type="number"
                          min="0.1"
                          max="500"
                          step="0.1"
                          value={bulkPricePercent}
                          onChange={(event) => setBulkPricePercent(event.target.value)}
                          className="field-input py-2 pr-8 text-xs"
                          placeholder="Ej: 10"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted">
                          %
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => adjustPrices(1)}
                        disabled={!bulkPricePercent || Boolean(bulkBusy)}
                        className="rounded-base border border-border px-3 py-2 text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
                      >
                        Aumentar
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustPrices(-1)}
                        disabled={!bulkPricePercent || Boolean(bulkBusy)}
                        className="rounded-base border border-border px-3 py-2 text-xs font-semibold text-muted transition hover:border-error hover:text-error disabled:opacity-50"
                      >
                        Reducir
                      </button>
                    </div>
                  </div>
                </div>
              </details>
              </>
            ) : null}
          </section>

          <section className="surface-card overflow-hidden">
          <div className="hidden md:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="w-10 px-3 py-3">
                    <span className="sr-only">Seleccionar</span>
                  </th>
                  <th className="w-[30%] px-3 py-3 font-bold">Producto</th>
                  <th className="w-[14%] px-3 py-3 font-bold">Precio</th>
                  <th className="w-[16%] px-3 py-3 font-bold">Stock</th>
                  <th className="w-[12%] px-3 py-3 font-bold">Estado</th>
                  <th className="w-[24%] px-3 py-3 font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((product) => (
                  <tr
                    key={product.id}
                    className={`align-middle ${selectedIds.includes(product.id) ? 'bg-primary/5' : ''}`}
                  >
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(product.id)}
                        onChange={(event) => toggleSelection(product.id, event.target.checked)}
                        aria-label={`Seleccionar ${product.name}`}
                        className="h-4 w-4 rounded border-border"
                        style={{ accentColor: 'var(--color-primary)' }}
                      />
                    </td>
                    <td className="px-3 py-3">
                      <ProductIdentity product={product} />
                    </td>
                    <td className="px-3 py-3">{priceLabel(product)}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold">{stockLabel(product)}</span>
                        {isLowStock(product) ? <Badge tone="warning">Bajo</Badge> : null}
                        <button
                          type="button"
                          onClick={() => openStockModal(product)}
                          title="Sumar stock rápido"
                          aria-label={`Sumar stock a ${product.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11px] font-bold text-muted transition hover:border-primary hover:text-primary"
                        >
                          + Stock
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={STATUS_TONES[product.status] || 'neutral'}>
                        {labelFromOptions(PRODUCT_STATUS_OPTIONS, product.status)}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/admin/catalogo/productos/${product.id}`}
                          className="rounded-base border border-border px-2.5 py-1.5 text-xs font-semibold transition hover:border-primary hover:text-primary"
                        >
                          Editar
                        </Link>
                        {product.slug ? (
                          <a
                            href={`/producto/${product.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Abrir producto en la web"
                            aria-label={`Abrir ${product.name} en la web`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-base border border-border text-muted transition hover:border-primary hover:text-primary"
                          >
                            <ExternalLinkIcon />
                          </a>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => duplicateProduct(product)}
                          disabled={duplicateBusyId === product.id}
                          title="Duplicar producto"
                          aria-label={`Duplicar ${product.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-base border border-border text-muted transition hover:border-primary hover:text-primary disabled:opacity-50"
                        >
                          {duplicateBusyId === product.id ? '…' : <CopyIcon />}
                        </button>
                        <button
                          type="button"
                          onClick={() => archive(product)}
                          disabled={busyId === product.id || product.status === 'archivado'}
                          className="rounded-base border border-border px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:border-error hover:text-error disabled:opacity-50"
                        >
                          {busyId === product.id ? 'Archivando...' : 'Archivar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => destroyProduct(product)}
                          disabled={deleteBusyId === product.id}
                          title="Eliminar definitivamente"
                          aria-label={`Eliminar definitivamente ${product.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-base border border-error/30 text-error transition hover:border-error hover:bg-error/5 disabled:opacity-50"
                        >
                          {deleteBusyId === product.id ? '…' : <TrashIcon />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {items.map((product) => (
              <article
                key={product.id}
                className={`p-4 ${selectedIds.includes(product.id) ? 'bg-primary/5' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(product.id)}
                    onChange={(event) => toggleSelection(product.id, event.target.checked)}
                    aria-label={`Seleccionar ${product.name}`}
                    className="mt-1 h-4 w-4 shrink-0 rounded border-border"
                    style={{ accentColor: 'var(--color-primary)' }}
                  />
                  <div className="min-w-0 flex-1">
                    <ProductIdentity product={product} />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <div className="text-sm font-semibold">{priceLabel(product)}</div>
                  <span className="text-xs text-muted">Stock: {stockLabel(product)}</span>
                  {isLowStock(product) ? <Badge tone="warning">Bajo</Badge> : null}
                  <Badge tone={STATUS_TONES[product.status] || 'neutral'}>
                    {labelFromOptions(PRODUCT_STATUS_OPTIONS, product.status)}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => openStockModal(product)}
                    aria-label={`Sumar stock a ${product.name}`}
                    className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-bold text-primary transition hover:border-primary"
                  >
                    + Stock
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    href={`/admin/catalogo/productos/${product.id}`}
                    className="rounded-base border border-border px-3 py-2 text-center text-xs font-semibold transition hover:border-primary hover:text-primary"
                  >
                    Editar
                  </Link>
                  {product.slug ? (
                    <a
                      href={`/producto/${product.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-base border border-border px-3 py-2 text-center text-xs font-semibold transition hover:border-primary hover:text-primary"
                    >
                      Ver en la web
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => duplicateProduct(product)}
                    disabled={duplicateBusyId === product.id}
                    className="rounded-base border border-border px-3 py-2 text-center text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
                  >
                    {duplicateBusyId === product.id ? 'Duplicando...' : 'Duplicar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => archive(product)}
                    disabled={busyId === product.id || product.status === 'archivado'}
                    className="rounded-base border border-border px-3 py-2 text-xs font-semibold text-muted transition hover:border-error hover:text-error disabled:opacity-50"
                  >
                    {busyId === product.id ? 'Archivando...' : 'Archivar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => destroyProduct(product)}
                    disabled={deleteBusyId === product.id}
                    className="rounded-base border border-error/40 px-3 py-2 text-xs font-bold text-error transition hover:border-error hover:bg-error/5 disabled:opacity-50"
                  >
                    {deleteBusyId === product.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="px-4 pb-4 pt-3">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </section>
        </>
      )}

      <Modal
        open={Boolean(stockProduct)}
        onClose={closeStockModal}
        title={stockProduct ? `Sumar stock · ${stockProduct.name}` : 'Sumar stock'}
        description={
          stockProduct
            ? `Stock actual: ${stockLabel(stockProduct)}.`
            : ''
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={closeStockModal}
              disabled={stockSaving}
              className="btn-outline px-4 py-2 text-xs disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="quick-stock-form"
              disabled={stockSaving}
              className="btn-primary px-4 py-2 text-xs disabled:opacity-50"
            >
              {stockSaving ? 'Guardando...' : 'Sumar stock'}
            </button>
          </>
        }
      >
        {stockProduct ? (
          <form id="quick-stock-form" onSubmit={submitStockAdd} className="space-y-4">
            <div className="rounded-base border border-border bg-surface p-3">
              <p className="text-sm font-bold text-text">{stockProduct.name}</p>
              <p className="mt-1 text-xs text-muted">
                {stockProduct.type === 'bulk'
                  ? 'Producto fraccionado: la cantidad se suma en kilos.'
                  : 'Producto por unidad: la cantidad se suma en unidades.'}
              </p>
            </div>

            <div>
              <label className="field-label" htmlFor="quick-stock-amount">
                Cantidad a sumar {stockProduct.type === 'bulk' ? '(kg)' : '(unidades)'}
              </label>
              <input
                id="quick-stock-amount"
                autoFocus
                type="number"
                min={stockProduct.type === 'bulk' ? '0.001' : '1'}
                step={stockProduct.type === 'bulk' ? '0.5' : '1'}
                value={stockAmount}
                onChange={(event) => setStockAmount(event.target.value)}
                className="field-input"
                placeholder={stockProduct.type === 'bulk' ? 'Ej: 10' : 'Ej: 12'}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[1, 5, 10, 50].map((value) => {
                const selected = Number(stockAmount) === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStockAmount(String(value))}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                      selected
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border text-muted hover:border-primary hover:text-primary'
                    }`}
                  >
                    +{value}
                    {stockProduct.type === 'bulk' ? ' kg' : ''}
                  </button>
                );
              })}
            </div>

            {Number(String(stockAmount).replace(',', '.')) > 0 ? (
              <p className="rounded-base bg-success/10 px-3 py-2 text-xs font-semibold text-success">
                Nuevo stock:{' '}
                {stockProduct.type === 'bulk'
                  ? `${formatNumber(
                      (Number(stockProduct.stockKg) || 0) +
                        Number(String(stockAmount).replace(',', '.'))
                    )} kg`
                  : formatNumber(
                      (Number(stockProduct.stock) || 0) +
                        Number(String(stockAmount).replace(',', '.'))
                    )}
              </p>
            ) : null}

            {stockError ? <p className="text-sm text-error">{stockError}</p> : null}
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
