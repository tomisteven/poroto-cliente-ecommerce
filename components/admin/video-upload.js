'use client';

import { useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';

function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export default function VideoUpload({
  value = null,
  onChange,
  label = 'Video de fondo',
  hint = 'MP4 o WebM. Se sube directo a Cloudinary, sin límite del servidor.',
  folder = 'banners',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');

  const upload = async (file) => {
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError('');
    setFileName(file.name);

    try {
      const signature = await apiFetch('/api/admin/media/signature', {
        method: 'POST',
        body: { folder, resourceType: 'video' },
      });

      const body = new FormData();
      body.append('file', file);
      body.append('api_key', signature.apiKey);
      body.append('timestamp', String(signature.timestamp));
      body.append('signature', signature.signature);
      body.append('folder', signature.folder);

      const result = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', signature.uploadUrl);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        };

        xhr.onload = () => {
          let payload = null;
          try {
            payload = JSON.parse(xhr.responseText || '{}');
          } catch (parseError) {
            payload = null;
          }

          if (xhr.status >= 200 && xhr.status < 300 && payload?.secure_url) {
            resolve(payload);
            return;
          }

          reject(
            new Error(
              payload?.error?.message ||
                `Cloudinary rechazó el video (código ${xhr.status}).`
            )
          );
        };

        xhr.onerror = () => reject(new Error('No se pudo subir el video a Cloudinary.'));
        xhr.onabort = () => reject(new Error('La subida del video se canceló.'));
        xhr.send(body);
      });

      onChange({
        url: result.secure_url,
        publicId: result.public_id,
        alt: file.name.replace(/\.[^/.]+$/, ''),
        format: result.format || '',
        duration: Number(result.duration) || 0,
      });
      setProgress(100);
    } catch (uploadError) {
      setError(uploadError.message || 'No se pudo subir el video.');
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    upload(file);
  };

  return (
    <div className="rounded-base border border-border bg-surface p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="field-label">{label}</p>
          <p className="text-xs leading-5 text-muted">{hint}</p>
        </div>
        {value?.url ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs font-semibold text-error"
          >
            Quitar video
          </button>
        ) : null}
      </div>

      {value?.url ? (
        <video
          key={value.url}
          src={value.url}
          controls
          muted
          playsInline
          className="mt-3 aspect-video w-full rounded-base border border-border bg-black object-cover"
        />
      ) : (
        <div className="mt-3 flex aspect-video w-full items-center justify-center rounded-base border border-dashed border-border bg-background text-center">
          <div>
            <p className="text-3xl" aria-hidden="true">🎬</p>
            <p className="mt-1 text-xs font-semibold text-muted">
              {fileName || 'Todavía no hay video'}
            </p>
          </div>
        </div>
      )}

      {uploading ? (
        <div className="mt-3">
          <div className="h-2 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-xs font-semibold text-muted">
            Subiendo {progress}%{fileName ? ` · ${fileName}` : ''}
          </p>
        </div>
      ) : null}

      {error ? (
        <p className="mt-3 rounded-base border border-error/20 bg-error/5 p-2 text-xs font-semibold text-error">
          {error}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          className="hidden"
          onChange={handleChange}
        />
        <button
          type="button"
          className="btn-outline px-3 py-2 text-xs"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? 'Subiendo...' : value?.url ? 'Reemplazar video' : 'Subir video'}
        </button>
        {value?.url ? (
          <span className="text-[11px] text-muted">
            {value.duration
              ? `${Math.round(Number(value.duration))} s · `
              : ''}
            {value.format ? value.format.toUpperCase() : 'Video'}
            {value.bytes ? ` · ${formatBytes(value.bytes)}` : ''}
          </span>
        ) : (
          <span className="text-[11px] text-muted">Recomendado: 10 a 30 segundos</span>
        )}
      </div>
    </div>
  );
}
