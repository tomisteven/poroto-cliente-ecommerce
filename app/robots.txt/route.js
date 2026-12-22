import { getPublicSettings } from '@/lib/settings';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 300;

const DEFAULT_DISALLOW = [
  '/admin',
  '/api',
  '/baja',
  '/carrito',
  '/checkout',
  '/cuenta',
  '/pedido',
  '/seguimiento/',
  '/buscar',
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
    'Allow: /',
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
