import { getPublicSettings } from '@/lib/settings';
import { getStoreSitemap } from '@/lib/storefront';

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

function normalizePath(path) {
  const value = String(path || '').trim();
  if (!value || value === '/') return '/';
  return (value.startsWith('/') ? value : `/${value}`).replace(/\/$/, '');
}

export default async function sitemap() {
  const [data, settings] = await Promise.all([getStoreSitemap(), getPublicSettings()]);
  const now = new Date();
  const excluded = new Set(
    (settings?.site?.seo?.sitemapExcludedPaths || []).map(normalizePath)
  );
  const isExcluded = (path) => excluded.has(normalizePath(path));

  const staticPages = [
    '',
    '/productos',
    '/suscripcion',
    '/suscripcion/personalizada',
    '/blog',
    '/contacto',
    '/envios',
    '/preguntas-frecuentes',
  ]
    .filter((path) => !isExcluded(path))
    .map((path) => ({
      url: `${BASE_URL}${path}`,
      lastModified: now,
      changeFrequency: path === '' ? 'daily' : 'weekly',
      priority: path === '' ? 1 : 0.7,
    }));

  const products = (data?.products || [])
    .filter((item) => !isExcluded(`/producto/${item.slug}`))
    .map((item) => ({
      url: `${BASE_URL}/producto/${item.slug}`,
      lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  const categories = (data?.categories || [])
    .filter((item) => !isExcluded(`/${item.slug}`))
    .map((item) => ({
      url: `${BASE_URL}/${item.slug}`,
      lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  const pages = (data?.pages || [])
    .filter((item) => !isExcluded(`/${item.slug}`))
    .map((item) => ({
      url: `${BASE_URL}/${item.slug}`,
      lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
      changeFrequency: 'monthly',
      priority: 0.5,
    }));

  const posts = (data?.posts || [])
    .filter((item) => !isExcluded(`/blog/${item.slug}`))
    .map((item) => ({
      url: `${BASE_URL}/blog/${item.slug}`,
      lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

  return [...staticPages, ...products, ...categories, ...pages, ...posts];
}
