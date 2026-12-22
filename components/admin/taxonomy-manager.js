'use client';

import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';
import CatalogTabs from './catalog-tabs';
import MediaPicker from './media-picker';
import {
  Alert,
  Badge,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  Pagination,
  Spinner,
} from './ui';

const CONFIG = {
  categories: {
    endpoint: '/api/admin/categories',
    title: 'Categorías',
    description: 'Organizá el catálogo en categorías y subcategorías para la tienda.',
    createLabel: 'Nueva categoría',
    emptyTitle: 'No hay categorías todavía',
    emptyDescription: 'Creá la primera categoría para ordenar los productos.',
    searchPlaceholder: 'Buscar categorías',
  },
  brands: {
    endpoint: '/api/admin/brands',
    title: 'Marcas',
    description: 'Administrá las marcas, sus imágenes y el acceso a sus productos.',
    createLabel: 'Nueva marca',
    emptyTitle: 'No hay marcas todavía',
    emptyDescription: 'Creá la primera marca para asociarla a tus productos.',
    searchPlaceholder: 'Buscar marcas',
  },
  tags: {
    endpoint: '/api/admin/tags',
    title: 'Etiquetas',
    description: 'Usá etiquetas para destacar productos y facilitar búsquedas.',
    createLabel: 'Nueva etiqueta',
    emptyTitle: 'No hay etiquetas todavía',
    emptyDescription: 'Creá la primera etiqueta para clasificar productos.',
    searchPlaceholder: 'Buscar etiquetas',
  },
};

function emptySeo() {
  return { metaTitle: '', metaDescription: '', canonical: '', noindex: false };
}

function emptyForm(type) {
  if (type === 'categories') {
    return {
      name: '',
      slug: '',
      parent: '',
      description: '',
      seoText: '',
      image: null,
      icon: '',
      order: '0',
      isActive: true,
      showInMenu: true,
      seo: emptySeo(),
    };
  }

  if (type === 'brands') {
    return {
      name: '',
      slug: '',
      logo: null,
      description: '',
      website: '',
      order: '0',
      isActive: true,
      hideInHomeCarousel: false,
      seo: emptySeo(),
    };
  }

  return { name: '', slug: '', color: '#fcaf31', isActive: true };
}

function mapForm(type, item) {
  const base = emptyForm(type);

  if (type === 'categories') {
    return {
      ...base,
      name: item.name || '',
      slug: item.slug || '',
      parent: item.parent?.id || '',
      description: item.description || '',
      seoText: item.seoText || '',
      image: item.image || null,
      icon: item.icon || '',
      order: item.order ?? 0,
      isActive: Boolean(item.isActive),
      showInMenu: Boolean(item.showInMenu),
      seo: { ...emptySeo(), ...(item.seo || {}) },
    };
  }

  if (type === 'brands') {
    return {
      ...base,
      name: item.name || '',
      slug: item.slug || '',
      logo: item.logo || null,
      description: item.description || '',
      website: item.website || '',
      order: item.order ?? 0,
      isActive: Boolean(item.isActive),
      hideInHomeCarousel: Boolean(item.hideInHomeCarousel),
      seo: { ...emptySeo(), ...(item.seo || {}) },
    };
  }

  return {
    ...base,
    name: item.name || '',
    slug: item.slug || '',
    color: item.color || '#fcaf31',
    isActive: Boolean(item.isActive),
  };
}

function buildPayload(type, form) {
  if (type === 'categories') {
    return {
      name: form.name,
      slug: form.slug || undefined,
      parent: form.parent || null,
      description: form.description,
      seoText: form.seoText,
      image: form.image || null,
      icon: form.icon,
      order: Number(form.order) || 0,
      isActive: Boolean(form.isActive),
      showInMenu: Boolean(form.showInMenu),
      seo: form.seo,
    };
  }

  if (type === 'brands') {
    return {
      name: form.name,
      slug: form.slug || undefined,
      logo: form.logo || null,
      description: form.description,
      website: form.website,
      order: Number(form.order) || 0,
      isActive: Boolean(form.isActive),
      hideInHomeCarousel: Boolean(form.hideInHomeCarousel),
      seo: form.seo,
    };
  }

  return {
    name: form.name,
    slug: form.slug || undefined,
    color: form.color,
    isActive: Boolean(form.isActive),
  };
}

function taxonomyImage(type, item) {
  if (type === 'categories') return item.image;
  if (type === 'brands') return item.logo;
  return null;
}

function ImageField({ label, hint, image, onPick, onRemove, onUpload, uploading, fit = 'cover' }) {
  return (
    <Field label={label} hint={hint}>
      {image ? (
        <div className="flex items-center gap-3 rounded-base border border-border bg-surface p-3">
          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-base border border-border bg-background">
            <img
              src={image.url}
              alt={image.alt || ''}
              loading="lazy"
              className={`h-full w-full ${fit === 'contain' ? 'object-contain p-1' : 'object-cover'}`}
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{image.alt || 'Imagen sin descripción'}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{image.publicId}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-outline px-3 py-1.5 text-xs" onClick={onPick}>
              Cambiar
            </button>
            <button
              type="button"
              className="btn-outline px-3 py-1.5 text-xs"
              onClick={onUpload}
              disabled={uploading}
            >
              {uploading ? 'Subiendo...' : 'Subir desde PC'}
            </button>
            <button
              type="button"
              className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-error hover:text-error"
              onClick={onRemove}
            >
              Quitar
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-outline px-4 py-2 text-xs" onClick={onPick}>
            Elegir imagen
          </button>
          <button
            type="button"
            className="btn-outline px-4 py-2 text-xs"
            onClick={onUpload}
            disabled={uploading}
          >
            {uploading ? 'Subiendo...' : 'Subir desde PC'}
          </button>
        </div>
      )}
    </Field>
  );
}

export default function TaxonomyManager({ type }) {
  const config = CONFIG[type];
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(() => emptyForm(type));
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');
  const directUploadRef = useRef(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [allCategories, setAllCategories] = useState([]);

  useEffect(() => {
    if (type !== 'categories') return undefined;

    let active = true;

    apiFetch('/api/admin/categories?limit=200')
      .then((data) => {
        if (active) setAllCategories(data.items || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [reloadKey, type]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({ page: String(page), limit: '50' });
      if (search.trim()) params.set('search', search.trim());

      try {
        const data = await apiFetch(`${config.endpoint}?${params.toString()}`);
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
  }, [config.endpoint, page, reloadKey, search]);

  const setField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const setSeo = (name, value) => {
    setForm((current) => ({ ...current, seo: { ...current.seo, [name]: value } }));
    setFieldErrors((current) => {
      const key = `seo.${name}`;
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const fieldError = (name) => {
    const value = fieldErrors[name];
    if (!value) return '';
    return Array.isArray(value) ? value[0] : String(value);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm(type));
    setFieldErrors({});
    setError('');
    setNotice('');
    setImageUploadError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm(mapForm(type, item));
    setFieldErrors({});
    setError('');
    setNotice('');
    setImageUploadError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setPickerOpen(false);
  };

  const selectedImage = type === 'categories' ? form.image : type === 'brands' ? form.logo : null;

  const setImage = (asset) => {
    setField(type === 'categories' ? 'image' : 'logo', asset);
  };

  const handleDirectImageUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const folder = type === 'brands' ? 'brand' : 'products';
    setImageUploading(true);
    setImageUploadError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      const data = await apiFetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      });
      const media = data.media || data;
      setImage({
        url: media.url,
        publicId: media.publicId,
        alt: media.alt || file.name.replace(/\.[^/.]+$/, ''),
      });
    } catch (requestError) {
      setImageUploadError(requestError.message || 'No se pudo subir la imagen.');
    } finally {
      setImageUploading(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});

    try {
      const path = editing ? `${config.endpoint}/${editing.id}` : config.endpoint;
      const data = await apiFetch(path, {
        method: editing ? 'PATCH' : 'POST',
        body: buildPayload(type, form),
      });

      const saved = data.category || data.brand || data.tag;
      setNotice(`${saved?.name || form.name} se guardó correctamente.`);
      setModalOpen(false);
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      setFieldErrors(requestError.details || {});
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (
      !window.confirm(
        `¿Eliminar "${item.name}"? Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }

    setBusyId(item.id);
    setError('');
    setNotice('');

    try {
      await apiFetch(`${config.endpoint}/${item.id}`, { method: 'DELETE' });
      setNotice(`${item.name} se eliminó correctamente.`);
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId('');
    }
  };

  const parentOptions = allCategories.filter((item) => !editing || item.id !== editing.id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catálogo"
        title={config.title}
        description={config.description}
        actions={
          <button type="button" className="btn-primary px-4 py-2 text-xs" onClick={openCreate}>
            {config.createLabel}
          </button>
        }
      />

      <CatalogTabs />

      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      <section className="surface-card p-4">
        <input
          type="search"
          className="field-input"
          placeholder={config.searchPlaceholder}
          value={search}
          onChange={(event) => {
            setPage(1);
            setSearch(event.target.value);
          }}
        />
      </section>

      {loading ? (
        <div className="surface-card p-10">
          <Spinner label="Cargando..." />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title={config.emptyTitle}
          description={config.emptyDescription}
          action={
            <button type="button" className="btn-primary px-4 py-2 text-xs" onClick={openCreate}>
              {config.createLabel}
            </button>
          }
        />
      ) : (
        <section className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-bold">{config.title.slice(0, -1) || 'Nombre'}</th>
                  <th className="px-4 py-3 font-bold">Slug</th>
                  {type === 'brands' ? <th className="px-4 py-3 font-bold">Web</th> : null}
                  <th className="px-4 py-3 font-bold">Productos</th>
                  {type !== 'tags' ? <th className="px-4 py-3 font-bold">Orden</th> : null}
                  <th className="px-4 py-3 font-bold">Estado</th>
                  <th className="px-4 py-3 font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {type === 'tags' ? (
                          <span
                            className="h-3 w-3 rounded-full border border-border"
                            style={{ backgroundColor: item.color }}
                          />
                        ) : taxonomyImage(type, item)?.url ? (
                          <img
                            src={taxonomyImage(type, item).url}
                            alt=""
                            loading="lazy"
                            className="h-10 w-10 shrink-0 rounded-base border border-border bg-surface object-contain p-1"
                          />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-base border border-dashed border-border bg-surface text-[9px] font-bold uppercase text-muted">
                            Sin foto
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold">{item.name}</p>
                          {item.parent?.name ? (
                            <p className="text-xs text-muted">En {item.parent.name}</p>
                          ) : null}
                          {type === 'brands' && item.hideInHomeCarousel ? (
                            <p className="mt-1 inline-flex rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-bold text-secondary">
                              Oculta en el carrusel del home
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{item.slug}</td>
                    {type === 'brands' ? (
                      <td className="px-4 py-3 text-xs text-muted">{item.website || '—'}</td>
                    ) : null}
                    <td className="px-4 py-3">{item.productCount ?? 0}</td>
                    {type !== 'tags' ? <td className="px-4 py-3">{item.order ?? 0}</td> : null}
                    <td className="px-4 py-3">
                      <Badge tone={item.isActive ? 'success' : 'neutral'}>
                        {item.isActive ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold transition hover:border-primary hover:text-primary"
                          onClick={() => openEdit(item)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-error hover:text-error disabled:opacity-50"
                          onClick={() => remove(item)}
                          disabled={busyId === item.id}
                        >
                          {busyId === item.id ? 'Eliminando...' : 'Eliminar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 pb-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </section>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Editar ${config.title.slice(0, -1).toLowerCase()}` : config.createLabel}
        description="Los cambios se reflejan en la tienda cuando guardás."
        footer={
          <>
            <button type="button" className="btn-outline px-4 py-2 text-xs" onClick={closeModal}>
              Cancelar
            </button>
            <button
              type="submit"
              form="taxonomy-form"
              className="btn-primary px-4 py-2 text-xs"
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </>
        }
      >
        <form id="taxonomy-form" className="space-y-4" onSubmit={save}>
          {error ? <Alert tone="error">{error}</Alert> : null}
          {imageUploadError ? <Alert tone="error">{imageUploadError}</Alert> : null}
          <input
            ref={directUploadRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={handleDirectImageUpload}
          />


          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="taxonomy-name" required error={fieldError('name')}>
              <input
                id="taxonomy-name"
                className="field-input"
                value={form.name}
                onChange={(event) => setField('name', event.target.value)}
                maxLength={type === 'tags' ? 60 : 120}
                required
              />
            </Field>
            <Field
              label="Slug"
              htmlFor="taxonomy-slug"
              hint="Si lo dejás vacío se genera automáticamente."
              error={fieldError('slug')}
            >
              <input
                id="taxonomy-slug"
                className="field-input"
                value={form.slug}
                onChange={(event) => setField('slug', event.target.value)}
                maxLength={type === 'tags' ? 80 : 140}
              />
            </Field>
          </div>

          {type === 'categories' ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Categoría madre" htmlFor="taxonomy-parent" error={fieldError('parent')}>
                  <select
                    id="taxonomy-parent"
                    className="field-input"
                    value={form.parent}
                    onChange={(event) => setField('parent', event.target.value)}
                  >
                    <option value="">Sin categoría madre</option>
                    {parentOptions.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Ícono" htmlFor="taxonomy-icon" hint="Opcional, nombre o emoji.">
                  <input
                    id="taxonomy-icon"
                    className="field-input"
                    value={form.icon}
                    onChange={(event) => setField('icon', event.target.value)}
                    maxLength={80}
                  />
                </Field>
              </div>

              <Field label="Descripción" htmlFor="taxonomy-description" error={fieldError('description')}>
                <textarea
                  id="taxonomy-description"
                  className="field-input min-h-24"
                  value={form.description}
                  onChange={(event) => setField('description', event.target.value)}
                  maxLength={2000}
                />
              </Field>

              <ImageField
                label="Imagen de la categoría"
                hint="Medida recomendada: 1200 × 900 px (4:3) · WebP o JPG · hasta 500 KB. Se muestra en el home, el menú y la página de la categoría."
                image={form.image}
                onPick={() => setPickerOpen(true)}
                onRemove={() => setImage(null)}
                onUpload={() => directUploadRef.current?.click()}
                uploading={imageUploading}
              />
            </>
          ) : null}

          {type === 'brands' ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Sitio web" htmlFor="taxonomy-website" error={fieldError('website')}>
                  <input
                    id="taxonomy-website"
                    type="url"
                    className="field-input"
                    placeholder="https://"
                    value={form.website}
                    onChange={(event) => setField('website', event.target.value)}
                  />
                </Field>
                <ImageField
                  label="Imagen de la marca"
                  hint="Se muestra en el home y en la página de la marca. PNG o WEBP con fondo transparente."
                  image={form.logo}
                  onPick={() => setPickerOpen(true)}
                  onRemove={() => setImage(null)}
                  onUpload={() => directUploadRef.current?.click()}
                  uploading={imageUploading}
                  fit="contain"
                />
              </div>

              <Field label="Descripción" htmlFor="taxonomy-description" error={fieldError('description')}>
                <textarea
                  id="taxonomy-description"
                  className="field-input min-h-24"
                  value={form.description}
                  onChange={(event) => setField('description', event.target.value)}
                  maxLength={2000}
                />
              </Field>

              <label className="flex items-start gap-3 rounded-base border border-border bg-surface p-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={Boolean(form.hideInHomeCarousel)}
                  onChange={(event) => setField('hideInHomeCarousel', event.target.checked)}
                />
                <span>
                  Ocultar en el carrusel de marcas del home
                  <span className="mt-0.5 block text-xs font-normal leading-5 text-muted">
                    La marca sigue activa en su página, en los productos y en los filtros;
                    solo deja de mostrarse en el carrusel de marcas del home.
                  </span>
                </span>
              </label>
            </>
          ) : null}

          {type === 'tags' ? (
            <Field label="Color" htmlFor="taxonomy-color" error={fieldError('color')}>
              <div className="flex items-center gap-3">
                <input
                  id="taxonomy-color"
                  type="color"
                  className="h-10 w-14 cursor-pointer rounded-base border border-border bg-background p-1"
                  value={form.color}
                  onChange={(event) => setField('color', event.target.value)}
                />
                <input
                  className="field-input"
                  value={form.color}
                  onChange={(event) => setField('color', event.target.value)}
                  maxLength={7}
                />
              </div>
            </Field>
          ) : null}

          {type !== 'tags' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Orden" htmlFor="taxonomy-order" hint="Menor número aparece primero.">
                <input
                  id="taxonomy-order"
                  type="number"
                  min="0"
                  step="1"
                  className="field-input"
                  value={form.order}
                  onChange={(event) => setField('order', event.target.value)}
                />
              </Field>
              <div className="space-y-3 pt-6">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) => setField('isActive', event.target.checked)}
                  />
                  Activa en la tienda
                </label>
                {type === 'categories' ? (
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={form.showInMenu}
                      onChange={(event) => setField('showInMenu', event.target.checked)}
                    />
                    Mostrar en el menú
                  </label>
                ) : null}
              </div>
            </div>
          ) : (
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setField('isActive', event.target.checked)}
              />
              Activa en la tienda
            </label>
          )}

          {type !== 'tags' ? (
            <details className="rounded-base border border-border bg-surface p-4">
              <summary className="cursor-pointer text-sm font-bold">SEO</summary>
              <div className="mt-4 grid gap-4">
                <Field
                  label="Meta título"
                  htmlFor="taxonomy-meta-title"
                  hint="Máximo 70 caracteres."
                  error={fieldError('seo.metaTitle')}
                >
                  <input
                    id="taxonomy-meta-title"
                    className="field-input"
                    value={form.seo.metaTitle}
                    onChange={(event) => setSeo('metaTitle', event.target.value)}
                    maxLength={70}
                  />
                </Field>
                <Field
                  label="Meta descripción"
                  htmlFor="taxonomy-meta-description"
                  hint="Máximo 180 caracteres."
                  error={fieldError('seo.metaDescription')}
                >
                  <textarea
                    id="taxonomy-meta-description"
                    className="field-input min-h-20"
                    value={form.seo.metaDescription}
                    onChange={(event) => setSeo('metaDescription', event.target.value)}
                    maxLength={180}
                  />
                </Field>
                <Field label="Canonical" htmlFor="taxonomy-canonical">
                  <input
                    id="taxonomy-canonical"
                    className="field-input"
                    value={form.seo.canonical}
                    onChange={(event) => setSeo('canonical', event.target.value)}
                    maxLength={500}
                  />
                </Field>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.seo.noindex}
                    onChange={(event) => setSeo('noindex', event.target.checked)}
                  />
                  No indexar en buscadores
                </label>
              </div>
            </details>
          ) : null}

          {type === 'categories' ? (
            <Field label="Texto SEO" htmlFor="taxonomy-seo-text" hint="Admite HTML básico.">
              <textarea
                id="taxonomy-seo-text"
                className="field-input min-h-28"
                value={form.seoText}
                onChange={(event) => setField('seoText', event.target.value)}
                maxLength={20000}
              />
            </Field>
          ) : null}
        </form>
      </Modal>

      <MediaPicker
        key={pickerOpen ? 'open' : 'closed'}
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        uploadFolder={type === 'brands' ? 'brand' : 'products'}
        selected={selectedImage ? [selectedImage] : []}
        onSelect={(assets) => setImage(assets[0] || null)}
      />
    </div>
  );
}
