'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackPageView, trackSearch, trackViewItem } from '@/lib/analytics';

export default function RoutePageViews({ gaEnabled = false, pixelEnabled = false }) {
  const pathname = usePathname() || '';
  const searchParams = useSearchParams();
  const search = searchParams ? searchParams.toString() : '';
  const lastTracked = useRef('');

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    if (!gaEnabled && !pixelEnabled) return;
    const key = `${pathname}?${search}`;
    if (lastTracked.current === key) return;
    lastTracked.current = key;
    trackPageView({
      pathname,
      search: search ? `?${search}` : '',
      pageTitle: document.title,
    });
  }, [pathname, search, gaEnabled, pixelEnabled]);

  return null;
}

export function ViewItemTracker({ product }) {
  const sentKey = useRef('');

  useEffect(() => {
    if (!product) return;
    const key = `${product.id || ''}:${product.sku || ''}:${product.slug || ''}`;
    if (!key.replace(/:/g, '') || sentKey.current === key) return;
    sentKey.current = key;
    trackViewItem(product);
  }, [product]);

  return null;
}

export function SearchTracker({ query = '', resultsCount = 0 }) {
  const lastSent = useRef('');

  useEffect(() => {
    const term = String(query || '').trim();
    if (term.length < 2 || lastSent.current === term) return;
    lastSent.current = term;
    trackSearch(term);
  }, [query, resultsCount]);

  return null;
}
