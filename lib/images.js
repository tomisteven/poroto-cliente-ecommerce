const CLOUDINARY_HOST = 'res.cloudinary.com';

const TRANSFORM_TOKEN =
  /^(?:dpr|fps|pno|ar|ac|af|bo|br|cf|co|cs|dn|dl|du|eo|fl|fn|ki|pg|pr|rf|sp|vc|w|h|c|g|x|y|r|q|f|e|a|b|l|o|p|s|t|u|z)_/i;

function hasCloudinaryTransform(segment) {
  if (/^v\d+$/.test(segment) || segment.includes('.')) return false;
  return segment.split(',').some((part) => TRANSFORM_TOKEN.test(part));
}

/**
 * Agrega transformaciones seguras de Cloudinary (formato automático, calidad
 * automática y ancho máximo) a imágenes subidas sin transformar. Las URLs de
 * otros dominios o que ya traen transformaciones se devuelven tal cual.
 */
export function optimizedImageUrl(url, width) {
  const value = String(url || '').trim();
  if (!value) return '';
  let parsed;
  try {
    parsed = new URL(value);
  } catch (error) {
    return value;
  }
  if (parsed.hostname !== CLOUDINARY_HOST) return value;
  const segments = parsed.pathname.split('/');
  const uploadIndex = segments.indexOf('upload');
  if (uploadIndex < 2 || segments[uploadIndex - 1] !== 'image') return value;
  const rest = segments.slice(uploadIndex + 1);
  if (!rest.length || hasCloudinaryTransform(rest[0])) return value;
  const numericWidth = Math.round(Number(width) || 0);
  const transformation =
    numericWidth > 0
      ? `f_auto,q_auto,w_${numericWidth},c_limit`
      : 'f_auto,q_auto';
  parsed.pathname = [...segments.slice(0, uploadIndex + 1), transformation, ...rest].join('/');
  return parsed.toString();
}

export function optimizedImageSrcSet(url, widths = []) {
  const value = String(url || '').trim();
  const validWidths = [...new Set((widths || []).map((width) => Math.round(Number(width))))]
    .filter((width) => Number.isFinite(width) && width > 0)
    .sort((a, b) => a - b);
  if (!value || !validWidths.length) return undefined;
  const candidates = validWidths.map((width) => ({
    width,
    url: optimizedImageUrl(value, width),
  }));
  if (candidates.some((candidate) => !candidate.url || candidate.url === value)) {
    return undefined;
  }
  return candidates.map((candidate) => `${candidate.url} ${candidate.width}w`).join(', ');
}
