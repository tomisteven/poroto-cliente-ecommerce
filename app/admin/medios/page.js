'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import CatalogTabs from '@/components/admin/catalog-tabs';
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
import { MEDIA_FOLDER_OPTIONS, mediaFolderLabel } from '@/lib/catalog';
import { formatBytes, formatDate } from '@/lib/format';

function tagsToText(tags) {
  return (tags || []).join(', ');
}

function textToTags(value) {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export default function MediaPage() {
  const [status, setStatus] = useState(null);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [upload, setUpload] = useState({ alt: '', folder: 'products', tags: '' });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ alt: '', folder: 'general', tags: '' });
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyId, setBusyId] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;

    apiFetch('/api/admin/media/status')
      .then((data) => {
        if (active) setStatus(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({ page: String(page), limit: '24' });
      if (search.trim()) params.set('search', search.trim());
      if (folder) params.set('folder', folder);

      try {
        const data = await apiFetch(`/api/admin/media?${params.toString()}`);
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
  }, [folder, page, reloadKey, search]);

  const uploadFile = async (event) => {
    event.preventDefault();
    const files = Array.from(fileInputRef.current?.files || []);

    if (!files.length) {
      setUploadError('Seleccioná una o más imágenes para subir.');
      return;
    }

    setUploading(true);
    setUploadError('');
    setError('');
    setNotice('');

    let uploadedCount = 0;

    try {
      for (const file of files) {
        const body = new FormData();
        body.append('file', file);
        body.append('folder', upload.folder);
        if (files.length === 1) body.append('alt', upload.alt);
        body.append('tags', upload.tags);

        await apiFetch('/api/admin/media', { method: 'POST', body });
        uploadedCount += 1;
      }

      setNotice(
        uploadedCount === 1
          ? 'La imagen se subió correctamente.'
          : `${uploadedCount} imágenes se subieron correctamente.`
      );
      setUpload((current) => ({ ...current, alt: '', tags: '' }));
    } catch (requestError) {
      setUploadError(
        uploadedCount
          ? `Se subieron ${uploadedCount} imágenes, pero una falló: ${requestError.message}`
          : requestError.message
      );
    } finally {
      if (uploadedCount) {
        setReloadKey((current) => current + 1);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
      setUploading(false);
    }
  };

  const openEdit = (media) => {
    setEditing(media);
    setEditForm({
      alt: media.alt || '',
      folder: media.folder || 'general',
      tags: tagsToText(media.tags),
    });
    setError('');
    setNotice('');
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    setSavingEdit(true);
    setError('');

    try {
      await apiFetch(`/api/admin/media/${editing.id}`, {
        method: 'PATCH',
        body: {
          alt: editForm.alt,
          folder: editForm.folder,
          tags: textToTags(editForm.tags),
        },
      });
      setNotice('La imagen se actualizó correctamente.');
      setEditing(null);
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const remove = async (media) => {
    if (!window.confirm(`¿Eliminar "${media.alt}" de Cloudinary? Esta acción no se puede deshacer.`)) {
      return;
    }

    setBusyId(media.id);
    setError('');
    setNotice('');

    try {
      await apiFetch(`/api/admin/media/${media.id}`, { method: 'DELETE' });
      setNotice('La imagen se eliminó correctamente.');
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId('');
    }
  };

  const configured = status?.configured === true;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catálogo"
        title="Medios"
        description="Subí y organizá las imágenes de productos, categorías, marcas, banners y páginas."
      />

      <CatalogTabs />

      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      {!configured ? (
        <Alert tone="warning" title="Cloudinary no está configurado">
          Configurá `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` en el
          servidor para habilitar las subidas.
        </Alert>
      ) : null}

      <section className="surface-card p-5">
        <h2 className="text-lg font-bold">Subir imágenes</h2>
        <p className="mt-1 text-sm text-muted">
          Podés seleccionar varias. JPG, PNG, WEBP o AVIF. Máximo 4 MB por imagen.
        </p>

        {uploadError ? (
          <div className="mt-4">
            <Alert tone="error">{uploadError}</Alert>
          </div>
        ) : null}

        <form className="mt-4 grid gap-4 lg:grid-cols-[1fr_180px_1fr_auto]" onSubmit={uploadFile}>
          <Field label="Archivo" htmlFor="media-file" required>
            <input
              ref={fileInputRef}
              id="media-file"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="field-input file:mr-3 file:rounded-base file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-primary-contrast"
              required
            />
          </Field>
          <Field label="Carpeta" htmlFor="media-folder">
            <select
              id="media-folder"
              className="field-input"
              value={upload.folder}
              onChange={(event) => setUpload((current) => ({ ...current, folder: event.target.value }))}
            >
              {MEDIA_FOLDER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Texto alternativo"
            htmlFor="media-alt"
            hint="Solo se aplica al subir una imagen. Con varias, se genera desde cada nombre."
          >
            <input
              id="media-alt"
              className="field-input"
              value={upload.alt}
              onChange={(event) => setUpload((current) => ({ ...current, alt: event.target.value }))}
              maxLength={180}
            />
          </Field>
          <div className="flex items-end">
            <button
              type="submit"
              className="btn-primary px-4 py-2 text-xs"
              disabled={uploading || !configured}
            >
              {uploading ? 'Subiendo...' : 'Subir imágenes'}
            </button>
          </div>
          <div className="lg:col-span-4">
            <Field label="Etiquetas" htmlFor="media-tags" hint="Separadas por coma. Opcional.">
              <input
                id="media-tags"
                className="field-input"
                value={upload.tags}
                onChange={(event) => setUpload((current) => ({ ...current, tags: event.target.value }))}
                placeholder="alimento, perro, oferta"
              />
            </Field>
          </div>
        </form>
      </section>

      <section className="surface-card p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
          <input
            type="search"
            className="field-input"
            placeholder="Buscar por texto alternativo o etiqueta"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
          <select
            className="field-input"
            value={folder}
            onChange={(event) => {
              setPage(1);
              setFolder(event.target.value);
            }}
          >
            <option value="">Todas las carpetas</option>
            {MEDIA_FOLDER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {loading ? (
        <div className="surface-card p-10">
          <Spinner label="Cargando imágenes..." />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No hay imágenes"
          description="Subí la primera imagen para usarla en productos, categorías o banners."
        />
      ) : (
        <section className="surface-card overflow-hidden">
          <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((media) => (
              <article key={media.id} className="overflow-hidden rounded-card border border-border">
                <div className="relative aspect-square bg-surface">
                  <Image
                    src={media.url}
                    alt={media.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-2 p-3">
                  <p className="line-clamp-2 text-sm font-semibold">{media.alt}</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral">{mediaFolderLabel(media.folder)}</Badge>
                    {media.width && media.height ? (
                      <span className="text-[11px] text-muted">
                        {media.width}×{media.height}
                      </span>
                    ) : null}
                    <span className="text-[11px] text-muted">{formatBytes(media.bytes)}</span>
                  </div>
                  {media.tags?.length ? (
                    <p className="truncate text-[11px] text-muted">{media.tags.join(', ')}</p>
                  ) : null}
                  <p className="text-[11px] text-muted">
                    {media.uploadedBy?.name || 'Sin autor'} · {formatDate(media.createdAt)}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold transition hover:border-primary hover:text-primary"
                      onClick={() => openEdit(media)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="rounded-base border border-border px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-error hover:text-error disabled:opacity-50"
                      onClick={() => remove(media)}
                      disabled={busyId === media.id}
                    >
                      {busyId === media.id ? 'Eliminando...' : 'Eliminar'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="px-4 pb-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </section>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => {
          if (!savingEdit) setEditing(null);
        }}
        title="Editar imagen"
        description="Actualizá el texto alternativo, la carpeta y las etiquetas."
        footer={
          <>
            <button
              type="button"
              className="btn-outline px-4 py-2 text-xs"
              onClick={() => setEditing(null)}
              disabled={savingEdit}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="media-edit-form"
              className="btn-primary px-4 py-2 text-xs"
              disabled={savingEdit}
            >
              {savingEdit ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </>
        }
      >
        <form id="media-edit-form" className="space-y-4" onSubmit={saveEdit}>
          {error ? <Alert tone="error">{error}</Alert> : null}
          <Field label="Texto alternativo" htmlFor="media-edit-alt" required>
            <input
              id="media-edit-alt"
              className="field-input"
              value={editForm.alt}
              onChange={(event) => setEditForm((current) => ({ ...current, alt: event.target.value }))}
              maxLength={180}
              required
            />
          </Field>
          <Field label="Carpeta" htmlFor="media-edit-folder">
            <select
              id="media-edit-folder"
              className="field-input"
              value={editForm.folder}
              onChange={(event) => setEditForm((current) => ({ ...current, folder: event.target.value }))}
            >
              {MEDIA_FOLDER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Etiquetas" htmlFor="media-edit-tags" hint="Separadas por coma.">
            <input
              id="media-edit-tags"
              className="field-input"
              value={editForm.tags}
              onChange={(event) => setEditForm((current) => ({ ...current, tags: event.target.value }))}
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
