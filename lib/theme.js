export const DEFAULT_THEME = {
  primary: '#fcaf31',
  primaryContrast: '#1f2937',
  secondary: '#f97316',
  accent: '#0ea5e9',
  background: '#ffffff',
  surface: '#f8fafc',
  text: '#1f2937',
  muted: '#6b7280',
  border: '#e5e7eb',
  success: '#166534',
  error: '#dc2626',
  heroTitle: '#17212b',
  heroTitleAccent: '#fc8b2c',
  heroSubtitle: '#17212b',
  heroEyebrow: '#17212b',
};

export const DEFAULT_RADIUS = {
  base: '0.75rem',
  button: '9999px',
  card: '1rem',
};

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

function colorPair(key, fallback) {
  const safeHex = fallback || DEFAULT_THEME[key];
  const cssName = key.replace(/([A-Z])/g, '-$1').toLowerCase();

  return {
    [`--color-${cssName}`]: safeHex,
    [`--color-${cssName}-rgb`]:
      toRgbChannels(safeHex) || toRgbChannels(DEFAULT_THEME[key]),
  };
}

export function buildThemeStyle(theme) {
  const colors = theme?.colors || {};
  const radius = theme?.radius || {};
  const successColor =
    String(colors.success || '').toLowerCase() === '#16a34a'
      ? DEFAULT_THEME.success
      : colors.success;

  return {
    ...colorPair('primary', colors.primary),
    ...colorPair('primaryContrast', colors.primaryContrast),
    ...colorPair('secondary', colors.secondary),
    ...colorPair('accent', colors.accent),
    ...colorPair('background', colors.background),
    ...colorPair('surface', colors.surface),
    ...colorPair('text', colors.text),
    ...colorPair('muted', colors.muted),
    ...colorPair('border', colors.border),
    ...colorPair('success', successColor),
    ...colorPair('error', colors.error),
    ...colorPair('heroTitle', colors.heroTitle),
    ...colorPair('heroTitleAccent', colors.heroTitleAccent),
    ...colorPair('heroSubtitle', colors.heroSubtitle),
    ...colorPair('heroEyebrow', colors.heroEyebrow),
    '--radius-base': radius.base || DEFAULT_RADIUS.base,
    '--radius-button': radius.button || DEFAULT_RADIUS.button,
    '--radius-card': radius.card || DEFAULT_RADIUS.card,
  };
}
