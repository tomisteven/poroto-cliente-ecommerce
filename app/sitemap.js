import { SITE_URL, absoluteUrl } from '@/lib/seo';
import { getPublicSettings } from '@/lib/settings';
import { getStoreSitemap } from '@/lib/storefront';

const STATIC_PAGES = [
  { path: '/', changeFrequency: 'daily', priority: 1 },
  { path: '/productos', changeFrequency: 'daily', priority: 0.9 },
  { path: '/ofertas', changeFrequency: 'daily', priority: 0.85 },
  { path: '/suscripcion', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/suscripcion/personalizada', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/blog', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/contacto', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/envios', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/seguimiento', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/preguntas-frecuentes', changeFrequency: 'monthly', priority: 0.6 },
];

function normalizePath(path) {
  const value = String(path || '').trim();
  if (!value || value === '/') return '/';
  return (value.startsWith('/') ? value : `/${value}`).replace(/\/$/, '');
}

function validDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function absoluteImages(images = []) {
  const urls = (Array.isArray(images) ? images : [images])
    .map((image) => {
      const value = typeof image === 'string' ? image : image?.url;
      if (!value) return '';
      try {
        const url = new URL(absoluteUrl(value));
        url.search = '';
        url.hash = '';
        const clean = url.toString();
        return /[&<>"']/.test(clean) ? '' : clean;
      } catch (error) {
        return '';
      }
    })
    .filter(Boolean);
  return [...new Set(urls)];
}

export default async function sitemap() {
  const [data, settings] = await Promise.all([getStoreSitemap(), getPublicSettings()]);
  const excluded = new Set(
    (settings?.site?.seo?.sitemapExcludedPaths || []).map(normalizePath)
  );
  const entries = new Map();

  const add = (
    path,
    {
      lastModified,
      changeFrequency = 'weekly',
      priority = 0.5,
      images = [],
    } = {}
  ) => {
    const normalized = normalizePath(path);
    if (excluded.has(normalized)) return;
    const url = normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
    const date = validDate(lastModified);
    const imageUrls = absoluteImages(images);
    const existing = entries.get(url);
    if (existing) {
      if (imageUrls.length) {
        existing.images = [...new Set([...(existing.images || []), ...imageUrls])];
      }
      if (date && (!existing.lastModified || date > existing.lastModified)) {
        existing.lastModified = date;
      }
      if (priority > existing.priority) {
        existing.priority = priority;
        existing.changeFrequency = changeFrequency;
      }
      return;
    }
    entries.set(url, {
      url,
      ...(date ? { lastModified: date } : {}),
      changeFrequency,
      priority,
      ...(imageUrls.length ? { images: imageUrls } : {}),
    });
  };

  for (const page of STATIC_PAGES) {
    add(page.path, page);
  }

  for (const item of data?.categories || []) {
    add(`/${item.slug}`, {
      lastModified: item.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
      images: item.images || [],
    });
  }

  for (const item of data?.products || []) {
    add(`/producto/${item.slug}`, {
      lastModified: item.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
      images: item.images || [],
    });
  }

  for (const item of data?.brands || []) {
    add(`/marca/${item.slug}`, {
      lastModified: item.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.6,
      images: item.images || [],
    });
  }

  for (const item of data?.plans || []) {
    add(`/suscripcion/plan/${item.slug}`, {
      lastModified: item.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (const item of data?.posts || []) {
    add(`/blog/${item.slug}`, {
      lastModified: item.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
      images: item.images || [],
    });
  }

  for (const item of data?.pages || []) {
    add(`/${item.slug}`, {
      lastModified: item.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.5,
      images: item.images || [],
    });
  }

  return [...entries.values()];
}
