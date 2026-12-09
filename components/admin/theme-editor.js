'use client';

import { useState } from 'react';
import { DEFAULT_RADIUS, DEFAULT_THEME } from '@/lib/theme';
import MediaPicker from './media-picker';

const COLOR_FIELDS = [
  {
    key: 'primary',
    label: 'Color principal de la marca',
    hint: 'Se usa en botones, enlaces, avisos y detalles destacados.',
  },
  {
    key: 'primaryContrast',
    label: 'Texto sobre el color principal',
    hint: 'Es el color de las letras dentro de botones y barras de color principal.',
  },
  {
    key: 'secondary',
    label: 'Color secundario',
    hint: 'Se usa en ofertas, promociones y avisos importantes.',
  },
  {
    key: 'heroTitle',
    label: 'Portada: primera línea del título',
    hint: 'Color de la primera línea del texto grande de la portada.',
  },
  {
    key: 'heroTitleAccent',
    label: 'Portada: segunda línea del título',
    hint: 'Color de la segunda línea del título principal.',
  },
  {
    key: 'heroSubtitle',
    label: 'Portada: subtítulo',
    hint: 'Color del texto que acompaña al título.',
  },
  {
    key: 'heroEyebrow',
    label: 'Portada: texto superior',
    hint: 'Color de la frase chica que aparece arriba del título.',
  },
  {
    key: 'accent',
    label: 'Color informativo',
    hint: 'Para mensajes de información y detalles complementarios.',
  },
  {
    key: 'background',
    label: 'Fondo general',
    hint: 'Es el fondo principal de toda la tienda.',
  },
  {
    key: 'surface',
    label: 'Fondo de bloques suaves',
    hint: 'Se usa detrás de tarjetas, formularios y secciones secundarias.',
  },
  {
    key: 'text',
    label: 'Color del texto principal',
    hint: 'Títulos, nombres de productos y textos importantes.',
  },
  {
    key: 'muted',
    label: 'Color del texto secundario',
    hint: 'Descripciones, ayudas y textos menos importantes.',
  },
  {
    key: 'border',
    label: 'Color de bordes',
    hint: 'Líneas que separan tarjetas, campos y secciones.',
  },
  {
    key: 'success',
    label: 'Color de confirmación',
    hint: 'Stock disponible, pagos aprobados y mensajes de éxito.',
  },
  {
    key: 'error',
    label: 'Color de error',
    hint: 'Errores, campos inválidos y acciones peligrosas.',
  },
];

const COLOR_PRESETS = [
  {
    name: 'Naranja local',
    primary: '#fcaf31',
    primaryContrast: '#1f2937',
    secondary: '#f97316',
  },
  {
    name: 'Verde natural',
    primary: '#16a34a',
    primaryContrast: '#ffffff',
    secondary: '#f97316',
  },
  {
    name: 'Azul confianza',
    primary: '#2563eb',
    primaryContrast: '#ffffff',
    secondary: '#f59e0b',
  },
  {
    name: 'Rojo energía',
    primary: '#dc2626',
    primaryContrast: '#ffffff',
    secondary: '#f59e0b',
  },
];

const RADIUS_PRESETS = [
  {
    name: 'Rectos',
    description: 'Moderno y sobrio',
    values: { base: '0rem', button: '0.25rem', card: '0rem' },
  },
  {
    name: 'Suaves',
    description: 'Recomendado',
    values: { base: '0.75rem', button: '9999px', card: '1rem' },
  },
  {
    name: 'Redondeados',
    description: 'Más amigable',
    values: { base: '1rem', button: '9999px', card: '1.5rem' },
  },
];


const THEME_ASSET_FIELDS = [
  {
    key: 'logoLight',
    label: 'Logo de la tienda',
    description: 'Se muestra en el encabezado sobre fondo claro.',
    size: '480 × 120 px',
    hint: 'PNG o WEBP con fondo transparente.',
    fit: 'contain',
  },
  {
    key: 'logoDark',
    label: 'Logo para fondos oscuros',
    description: 'Versión opcional para fondos oscuros y datos estructurados.',
    size: '480 × 120 px',
    hint: 'PNG o WEBP con fondo transparente.',
    fit: 'contain',
    dark: true,
  },
  {
    key: 'favicon',
    label: 'Favicon',
    description: 'Ícono que aparece en la pestaña del navegador.',
    size: '512 × 512 px',
    hint: 'PNG cuadrado.',
    fit: 'contain',
  },
  {
    key: 'ogImage',
    label: 'Imagen para compartir',
    description: 'Se muestra al compartir links en WhatsApp, redes y Google.',
    size: '1200 × 630 px',
    hint: 'JPG, PNG o WEBP.',
    fit: 'cover',
  },
];

function isHexColor(value) {
  return /^#[0-9a-f]{6}$/i.test(String(value || ''));
}

function toRgbChannels(hex) {
  const value = String(hex || '').replace('#', '');
  const normalized =
    value.length === 3
      ? value
          .split('')
          .map((char) => char + char)
          .join('')
      : value;

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;

  return `${parseInt(normalized.slice(0, 2), 16)} ${parseInt(
    normalized.slice(2, 4),
    16
  )} ${parseInt(normalized.slice(4, 6), 16)}`;
}

function readableText(hex) {
  if (!isHexColor(hex)) return '#1f2937';
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#1f2937' : '#ffffff';
}

function buildPreviewStyle(colors = {}, radius = {}) {
  const style = {};

  Object.entries(DEFAULT_THEME).forEach(([key, fallback]) => {
    const value = isHexColor(colors[key]) ? colors[key] : fallback;
    const cssName = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    style[`--color-${cssName}`] = value;
    style[`--color-${cssName}-rgb`] = toRgbChannels(value) || toRgbChannels(fallback);
  });

  style['--radius-base'] = radius.base || DEFAULT_RADIUS.base;
  style['--radius-button'] = radius.button || DEFAULT_RADIUS.button;
  style['--radius-card'] = radius.card || DEFAULT_RADIUS.card;

  return style;
}

function ColorField({ field, value, onChange, action }) {
  const valid = isHexColor(value);
  const pickerValue = valid ? value : '#000000';

  return (
    <div className="rounded-base border border-border bg-background p-3">
      <div className="flex items-start gap-3">
        <input
          type="color"
          value={pickerValue}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`Elegir ${field.label}`}
          className="h-11 w-14 shrink-0 cursor-pointer rounded-base border border-border bg-background p-1"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-text">{field.label}</p>
          <p className="mt-0.5 text-xs leading-5 text-muted">{field.hint}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              value={value || ''}
              onChange={(event) => onChange(event.target.value)}
              maxLength={7}
              placeholder="#fcaf31"
              className={`field-input h-9 min-w-28 flex-1 py-1 font-mono text-xs ${
                valid ? '' : 'border-error focus:border-error focus:ring-error/20'
              }`}
              aria-label={`Código de color para ${field.label}`}
            />
            {action}
          </div>
          {!valid ? (
            <p className="mt-1 text-[11px] font-semibold text-error">
              Escribí un color válido con formato #RRGGBB.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ThemeAssetField({ field, asset, onPick, onRemove }) {
  return (
    <div className="rounded-base border border-border bg-background p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-text">{field.label}</p>
          <p className="mt-0.5 text-xs leading-5 text-muted">{field.description}</p>
        </div>
        <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-muted">
          {field.size}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div
          className={`flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-base border border-border ${
            field.dark ? 'bg-slate-900' : 'bg-surface'
          }`}
        >
          {asset?.url ? (
            <img
              src={asset.url}
              alt={asset.alt || field.label}
              className={`h-full w-full ${field.fit === 'cover' ? 'object-cover' : 'object-contain p-2'}`}
            />
          ) : (
            <span className="text-[10px] font-semibold text-muted">Sin imagen</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPick}
            className="btn-outline px-3 py-1.5 text-xs"
          >
            Elegir / subir
          </button>
          {asset ? (
            <button
              type="button"
              onClick={onRemove}
              className="text-xs font-semibold text-error"
            >
              Quitar
            </button>
          ) : null}
        </div>
      </div>
      <p className="mt-2 text-[11px] leading-4 text-muted">{field.hint}</p>
    </div>
  );
}

function ThemePreview({ value }) {
  const style = buildPreviewStyle(value.colors, value.radius);
  const logoHeight = Math.min(Math.max(Number(value.logoHeight) || 48, 24), 96);

  return (
    <section className="surface-card overflow-hidden xl:sticky xl:top-24">
      <div className="border-b border-border bg-surface px-4 py-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Vista previa</p>
        <h2 className="mt-0.5 text-base font-extrabold">Así se va a ver tu tienda</h2>
      </div>
      <div style={style} className="p-4">
        <div className="rounded-card border border-border bg-background p-4 shadow-card">
          <div className="flex items-center justify-between gap-3">
            {value.logoLight?.url ? (
              <img
                src={value.logoLight.url}
                alt={value.logoLight.alt || 'Logo de la tienda'}
                style={{ height: `${logoHeight}px` }}
                className="w-auto max-w-[200px] object-contain"
              />
            ) : (
              <span className="text-base font-extrabold text-primary">Tu tienda</span>
            )}
            <span className="rounded-button bg-primary px-3 py-1.5 text-[10px] font-bold text-primary-contrast">
              WhatsApp
            </span>
          </div>

          <div className="mt-4 rounded-base bg-surface p-3">
            <p className="text-xs text-muted">Alimento para gatos</p>
            <p className="mt-1 text-lg font-extrabold text-text">$ 42.500</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn-primary flex-1 px-3 py-2 text-xs">
                Agregar al carrito
              </button>
              <button type="button" className="btn-outline px-3 py-2 text-xs">
                Ver
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-bold text-success">
              Disponible
            </span>
            <span className="rounded-full bg-secondary/10 px-2.5 py-1 text-[10px] font-bold text-secondary">
              Oferta
            </span>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">
              Nuevo
            </span>
          </div>

          <input
            readOnly
            className="field-input mt-3 h-9 py-1 text-xs"
            placeholder="Código postal"
          />
        </div>

        <div className="mt-3 overflow-hidden rounded-card border border-border bg-[linear-gradient(135deg,#fff8ec,#ffffff)] p-4">
          <p
            className="text-[10px] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: 'var(--color-hero-eyebrow)' }}
          >
            Portada
          </p>
          <p
            className="mt-1 text-xl font-black leading-tight"
            style={{ color: 'var(--color-hero-title)' }}
          >
            Alimento de calidad
          </p>
          <p
            className="text-xl font-black leading-tight"
            style={{ color: 'var(--color-hero-title-accent)' }}
          >
            para tu mejor amigo
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--color-hero-subtitle)' }}>
            Comprá por kilo o en bolsa cerrada.
          </p>
        </div>
      </div>
    </section>
  );
}

export function validateThemeColors(colors = {}) {
  return Object.entries(colors).find(([, value]) => !isHexColor(value))?.[0] || '';
}

const LOGO_HEIGHT_PRESETS = [
  { label: 'Chico', value: 32 },
  { label: 'Mediano', value: 48 },
  { label: 'Grande', value: 64 },
  { label: 'Muy grande', value: 80 },
];

export default function ThemeEditor({ value, onChange }) {
  const colors = value.colors || {};
  const radius = value.radius || {};
  const logoHeight = Math.min(Math.max(Number(value.logoHeight) || 48, 24), 96);

  const setLogoHeight = (nextHeight) => {
    const clamped = Math.min(Math.max(Number(nextHeight) || 48, 24), 96);
    onChange({ ...value, logoHeight: clamped });
  };

  const updateColors = (nextColors) => {
    onChange({ ...value, colors: { ...colors, ...nextColors } });
  };

  const applyPreset = (preset) => {
    updateColors({
      primary: preset.primary,
      primaryContrast: preset.primaryContrast,
      secondary: preset.secondary,
    });
  };

  const applyRadius = (preset) => {
    onChange({ ...value, radius: { ...radius, ...preset.values } });
  };

  const [pickerField, setPickerField] = useState(null);

  return (
    <>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
      <div className="space-y-4">
        <section className="surface-card p-5">
          <div>
            <h2 className="text-lg font-extrabold">Logo e identidad</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
              Subí el logo, el favicon y la imagen que aparece al compartir tu tienda. Las medidas
              indicadas son las recomendadas para que se vean nítidos.
            </p>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {THEME_ASSET_FIELDS.map((field) => (
              <ThemeAssetField
                key={field.key}
                field={field}
                asset={value[field.key]}
                onPick={() => setPickerField(field.key)}
                onRemove={() => onChange({ ...value, [field.key]: null })}
              />
            ))}
          </div>

          <div className="mt-4 rounded-base border border-border bg-background p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-text">Tamaño del logo</p>
                <p className="mt-0.5 max-w-xl text-xs leading-5 text-muted">
                  Elegí el alto del logo en el encabezado y el pie de página. El ancho se ajusta
                  solo, sin deformar la imagen.
                </p>
              </div>
              <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-extrabold text-text">
                {logoHeight} px
              </span>
            </div>

            <input
              type="range"
              min={24}
              max={96}
              step={2}
              value={logoHeight}
              onChange={(event) => setLogoHeight(event.target.value)}
              aria-label="Alto del logo en píxeles"
              className="mt-4 w-full accent-primary"
            />
            <div className="mt-1 flex justify-between text-[11px] font-semibold text-muted">
              <span>24 px</span>
              <span>96 px</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {LOGO_HEIGHT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setLogoHeight(preset.value)}
                  className={`rounded-base border px-3 py-1.5 text-xs font-bold transition ${
                    logoHeight === preset.value
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex min-h-28 items-center justify-center overflow-hidden rounded-base border border-dashed border-border bg-surface p-4">
              {value.logoLight?.url ? (
                <img
                  src={value.logoLight.url}
                  alt={value.logoLight.alt || 'Vista previa del logo'}
                  style={{ height: `${logoHeight}px` }}
                  className="w-auto max-w-full object-contain"
                />
              ) : (
                <span className="text-xs font-semibold text-muted">
                  Subí un logo para ver la vista previa del tamaño.
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="surface-card p-5">
          <div>
            <h2 className="text-lg font-extrabold">Colores de la tienda</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
              Elegí los colores con el selector. No necesitás saber códigos: tocá el cuadrado de color
              y después guardá los cambios.
            </p>
          </div>

          <div className="mt-5">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">
              Combinaciones rápidas
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {COLOR_PRESETS.map((preset) => {
                const active = colors.primary?.toLowerCase() === preset.primary;

                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`rounded-base border p-2.5 text-left transition ${
                      active
                        ? 'border-primary bg-primary/10 ring-1 ring-primary/30'
                        : 'border-border bg-background hover:border-primary/50'
                    }`}
                  >
                    <span className="flex gap-1" aria-hidden="true">
                      <span
                        className="h-6 w-6 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.primary }}
                      />
                      <span
                        className="h-6 w-6 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.secondary }}
                      />
                    </span>
                    <span className="mt-2 block text-xs font-bold text-text">{preset.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {COLOR_FIELDS.map((field) => (
              <ColorField
                key={field.key}
                field={field}
                value={colors[field.key] || DEFAULT_THEME[field.key]}
                onChange={(nextValue) => updateColors({ [field.key]: nextValue })}
                action={
                  field.key === 'primaryContrast' ? (
                    <button
                      type="button"
                      onClick={() => updateColors({ primaryContrast: readableText(colors.primary) })}
                      className="rounded-base border border-border px-2.5 py-1.5 text-[11px] font-bold text-muted transition hover:border-primary hover:text-primary"
                    >
                      Usar automático
                    </button>
                  ) : null
                }
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => updateColors(DEFAULT_THEME)}
            className="mt-4 text-xs font-bold text-primary underline-offset-4 hover:underline"
          >
            Restaurar colores recomendados
          </button>
        </section>

        <section className="surface-card p-5">
          <div>
            <h2 className="text-lg font-extrabold">Forma de los bordes</h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Elegí qué tan redondeados se ven los botones, campos y tarjetas.
            </p>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {RADIUS_PRESETS.map((preset) => {
              const active =
                (radius.base || DEFAULT_RADIUS.base) === preset.values.base &&
                (radius.button || DEFAULT_RADIUS.button) === preset.values.button &&
                (radius.card || DEFAULT_RADIUS.card) === preset.values.card;

              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyRadius(preset)}
                  className={`rounded-base border p-3 text-left transition ${
                    active
                      ? 'border-primary bg-primary/10 ring-1 ring-primary/30'
                      : 'border-border bg-background hover:border-primary/50'
                  }`}
                >
                  <span
                    className="block h-10 w-full border-2 border-primary bg-primary/10"
                    style={{ borderRadius: preset.values.card }}
                    aria-hidden="true"
                  />
                  <span className="mt-2 block text-sm font-bold text-text">{preset.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">{preset.description}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <ThemePreview value={value} />
    </div>

    <MediaPicker
      key={pickerField || 'closed'}
      open={Boolean(pickerField)}
      onClose={() => setPickerField(null)}
      uploadFolder="brand"
      selected={pickerField && value[pickerField] ? [value[pickerField]] : []}
      onSelect={(assets) => {
        if (!pickerField) return;
        onChange({ ...value, [pickerField]: assets[0] || null });
      }}
    />
    </>
  );
}
