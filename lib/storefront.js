import { cache } from 'react';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

// Identifica las llamadas server-side del storefront ante la API, que aplica
// restricción geográfica para los navegadores externos.
function internalRequestHeaders() {
  const secret = process.env.REVALIDATE_SECRET || '';
  return secret ? { 'x-poroto-internal': secret } : {};
}

function queryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const result = search.toString();
  return result ? `?${result}` : '';
}

async function fetchStorefront(path, tag, revalidate = 120) {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: internalRequestHeaders(),
      next: { revalidate, tags: tag ? [tag] : undefined },
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload?.data ?? null;
  } catch (error) {
    return null;
  }
}

export const getStoreHome = cache(() => fetchStorefront('/api/storefront/home', 'home', 60));
export const getStoreCategories = cache(() =>
  fetchStorefront('/api/storefront/categories', 'categories', 300)
);
export const getStoreBrands = cache(() =>
  fetchStorefront('/api/storefront/brands', 'brands', 300)
);
export const getStoreFaqs = cache(() => fetchStorefront('/api/storefront/faqs', 'faqs', 300));

export const getStoreBanners = cache((position = '') =>
  fetchStorefront(`/api/storefront/banners${queryString({ position })}`, 'banners', 60)
);

export const getStoreProducts = cache((params = {}) =>
  fetchStorefront(`/api/storefront/products${queryString(params)}`, 'products', 60)
);

export const getStoreProduct = cache((slug) =>
  fetchStorefront(`/api/storefront/products/${encodeURIComponent(slug)}`, `product-${slug}`, 120)
);

export const getStoreCategory = cache((slug) =>
  fetchStorefront(`/api/storefront/categories/${encodeURIComponent(slug)}`, 'categories', 300)
);

export const getStoreBrand = cache((slug) =>
  fetchStorefront(`/api/storefront/brands/${encodeURIComponent(slug)}`, 'brands', 300)
);

export const getStorePage = cache((slug) =>
  fetchStorefront(`/api/storefront/pages/${encodeURIComponent(slug)}`, `page-${slug}`, 300)
);

export const getStorePosts = cache((params = {}) =>
  fetchStorefront(`/api/storefront/posts${queryString(params)}`, 'posts', 120)
);

export const getStorePost = cache((slug) =>
  fetchStorefront(`/api/storefront/posts/${encodeURIComponent(slug)}`, `post-${slug}`, 300)
);

export const getStoreSearch = cache((query) =>
  fetchStorefront(`/api/storefront/search?q=${encodeURIComponent(query || '')}`, 'search', 30)
);

export function productHref(product) {
  return `/producto/${product.slug}`;
}

export function categoryHref(category) {
  return `/${category.slug}`;
}

export const getStoreSitemap = cache(() => fetchStorefront('/api/storefront/sitemap', 'sitemap', 3600));

export const getStoreSubscriptions = cache(() =>
  fetchStorefront('/api/storefront/subscriptions', 'subscriptions', 300)
);

export const getStoreSubscriptionPlan = cache((slug) =>
  fetchStorefront(
    `/api/storefront/subscriptions/plans/${encodeURIComponent(slug)}`,
    'subscriptions',
    120
  )
);

export const getStoreCustomSubscription = cache(() =>
  fetchStorefront('/api/storefront/subscriptions/custom', 'subscriptions', 300)
);

export const getStoreSubscriptionCatalog = cache(() =>
  fetchStorefront('/api/storefront/subscriptions/catalog', 'subscriptions', 300)
);
