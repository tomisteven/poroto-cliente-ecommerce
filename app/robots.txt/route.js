import { getPublicSettings } from '@/lib/settings';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 300;

const DEFAULT_ALLOW = ['/', '/*?page='];

// Las páginas de cuenta, carrito, checkout, /admin y la API tienen noindex
// propio (meta robots y/o header X-Robots-Tag): se dejan rastrear para que
// Google vea la etiqueta en lugar de reportarlas como bloqueadas. Acá sólo se
// bloquean búsquedas, seguimiento puntual y parámetros.
const DEFAULT_DISALLOW = [
  '/api',
  '/buscar',
  '/pedido',
  '/seguimiento/',
  '/site.webmanifest',
  '/*?*',
];

function normalizePath(path) {
  const value = String(path || '').trim();
  if (!value) return '';
  return value.startsWith('/') ? value : `/${value}`;
}

export async function GET() {
  const settings = await getPublicSettings();
  const seo = settings?.site?.seo || {};
  const excluded = Array.isArray(seo.sitemapExcludedPaths)
    ? seo.sitemapExcludedPaths.map(normalizePath).filter(Boolean)
    : [];
  const disallow = [...new Set([...DEFAULT_DISALLOW, ...excluded])];
  const extra = String(seo.robotsExtra || '').trim();

  const lines = [
    'User-agent: *',
    ...DEFAULT_ALLOW.map((path) => `Allow: ${path}`),
    ...disallow.map((path) => `Disallow: ${path}`),
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
  ];

  if (extra) {
    lines.push('', extra);
  }

  return new Response(`${lines.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
