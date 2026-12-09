import { cache } from 'react';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

async function fetchPublic(path, tag) {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      next: { revalidate: 300, tags: [tag] },
    });

    if (!response.ok) return null;

    const payload = await response.json();
    return payload?.data ?? null;
  } catch (error) {
    return null;
  }
}

export const getPublicSettings = cache(() => fetchPublic('/api/public/settings', 'settings'));

export const getPublicNavigation = cache(() =>
  fetchPublic('/api/public/navigation', 'navigation')
);
