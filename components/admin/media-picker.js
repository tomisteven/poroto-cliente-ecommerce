'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { MEDIA_FOLDER_OPTIONS, mediaFolderLabel } from '@/lib/catalog';
import { Alert, Badge, EmptyState, Modal, Spinner } from './ui';

export default function MediaPicker({
  open,
  onClose,
  onSelect,
  multiple = false,
  selected = [],
  uploadFolder = 'general',
}) {
  const [items, setItems] = useState([]);
  const [selectedAssets, setSelectedAssets] = useState(() => selected || []);
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    let active = true;
    setUploadError('');
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({ limit: '60' });
      if (search.trim()) params.set('search', search.trim());
      if (folder) params.set('folder', folder);

      try {
        const data = await apiFetch(`/api/admin/media?${params.toString()}`);
        if (active) setItems(data.items || []);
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
  }, [folder, open, search]);

  const selectedIds = useMemo(
    () => new Set(selectedAssets.map((asset) => asset.publicId)),
    [selectedAssets]
  );

  const toggleAsset = (asset) => {
    setSelectedAssets((current) => {
      const exists = current.some((item) => item.publicId === asset.publicId);
      if (exists) return current.filter((item) => item.publicId !== asset.publicId);
      if (!multiple) return [asset];
      return [...current, asset];
    });
  };

  const uploadFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    setUploading(true);
    setUploadError('');
    setError('');

    try {
      const uploaded = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', uploadFolder || folder || 'general');

        const data = await apiFetch('/api/admin/media', {
          method: 'POST',
          body: formData,
        });
        const asset = data.media || data;

        if (asset?.publicId) uploaded.push(asset);
      }

      if (!uploaded.length) {
        throw new Error('No se pudo subir la imagen.');
      }

      setItems((current) => [
        ...uploaded,
        ...current.filter((item) => !uploaded.some((asset) => asset.publicId === item.publicId)),
      ]);

      setSelectedAssets((current) => {
        if (!multiple) return [uploaded[0]];
        const merged = new Map(current.map((asset) => [asset.publicId, asset]));
        uploaded.forEach((asset) => merged.set(asset.publicId, asset));
        return [...merged.values()];
      });
    } catch (requestError) {
      setUploadError(requestError.message || 'No se pudo subir la imagen.');
    } finally {
      setUploading(false);
    }
  };

  const confirm = () => {
    onSelect(selectedAssets);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Biblioteca de medios"
      description="Elegí una imagen existente o subí una nueva desde tu computadora sin salir de acá."
      size="xl"
      footer={
        <>
          <button type="button" className="btn-outline px-4 py-2 text-xs" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-primary px-4 py-2 text-xs"
            onClick={confirm}
            disabled={selectedAssets.length === 0 || uploading}
          >
            {multiple ? `Usar ${selectedAssets.length || ''} imagen${selectedAssets.length === 1 ? '' : 'es'}` : 'Usar imagen'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
          <input
            type="search"
            className="field-input"
            placeholder="Buscar por texto alternativo o etiqueta"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select className="field-input" value={folder} onChange={(event) => setFolder(event.target.value)}>
            <option value="">Todas las carpetas</option>
            {MEDIA_FOLDER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-base border border-dashed border-primary/40 bg-primary/5 p-3">
          <div>
            <p className="text-sm font-bold text-text">¿La imagen no está en la biblioteca?</p>
            <p className="mt-0.5 text-xs text-muted">
              Podés subir varias juntas. Se guardan en la carpeta{' '}
              <strong>{mediaFolderLabel(uploadFolder)}</strong>.
              {multiple
                ? ' Se agregan todas a la selección.'
                : ' En este campo se usa la primera que subas.'}
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="hidden"
              onChange={uploadFiles}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary px-4 py-2 text-xs"
              disabled={uploading}
            >
              {uploading ? 'Subiendo...' : 'Subir desde PC'}
            </button>
          </div>
        </div>

        {uploadError ? <Alert tone="error">{uploadError}</Alert> : null}

        {selectedAssets.length > 0 ? (
          <div className="rounded-base border border-border bg-surface p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              Seleccionadas ({selectedAssets.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedAssets.map((asset) => (
                <button
                  key={asset.publicId}
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold transition hover:border-error hover:text-error"
                  onClick={() => toggleAsset(asset)}
                  title="Quitar selección"
                >
                  {asset.alt}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {error ? <Alert tone="error">{error}</Alert> : null}

        {loading ? (
          <div className="py-12">
            <Spinner label="Buscando imágenes..." />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No hay imágenes todavía"
            description="Subí la primera imagen desde tu computadora y quedará seleccionada para usar."
            action={
              <button
                type="button"
                className="btn-primary px-4 py-2 text-xs"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? 'Subiendo...' : 'Subir desde PC'}
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((asset) => {
              const isSelected = selectedIds.has(asset.publicId);

              return (
                <button
                  key={asset.id || asset.publicId}
                  type="button"
                  onClick={() => toggleAsset(asset)}
                  className={`group overflow-hidden rounded-base border text-left transition ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-border hover:border-primary/60'
                  }`}
                >
                  <span className="relative block aspect-square bg-surface">
                    <Image
                      src={asset.url}
                      alt={asset.alt}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
                      className="object-cover"
                    />
                    {isSelected ? (
                      <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-contrast">
                        ✓
                      </span>
                    ) : null}
                  </span>
                  <span className="block space-y-1 p-2">
                    <span className="line-clamp-2 block text-xs font-semibold">{asset.alt}</span>
                    <Badge tone="neutral">{mediaFolderLabel(asset.folder)}</Badge>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
