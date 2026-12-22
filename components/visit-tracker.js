'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

const IGNORED_PREFIXES = ['/api', '/_next'];
const OPT_OUT_KEY = 'poroto-analytics-optout';

// Evita contar dos veces la misma vista en navegaciones muy seguidas
// (por ejemplo, por doble efecto de React en desarrollo).
const lastSent = { key: '', at: 0 };

function shouldTrack(path) {
  if (!path || !path.startsWith('/')) return false;
  return !IGNORED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

// Se envía ya normalizado para no exponer números de pedido ni IDs internos.
function normalizeTrackedPath(path) {
  return path
    .replace(/^\/pedido\/[^/]+$/i, '/pedido/:pedido')
    .replace(/^\/seguimiento\/[^/]+$/i, '/seguimiento/:pedido')
    .replace(/^\/admin\/catalogo\/productos\/[a-f0-9]{24}$/i, '/admin/catalogo/productos/:id');
}

export default function VisitTracker() {
  const pathname = usePathname();
  const previousPath = useRef('');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return;

    const path = window.location.pathname || pathname || '/';
    if (!shouldTrack(path)) {
      previousPath.current = '';
      return;
    }

    try {
      if (window.localStorage.getItem(OPT_OUT_KEY) === '1') {
        previousPath.current = path;
        return;
      }
    } catch (error) {
      // Si el navegador bloquea localStorage, seguimos con el conteo normal.
    }

    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

    const previous = previousPath.current;
    const now = Date.now();
    const key = `${path}|${previous}`;
    if (lastSent.key === key && now - lastSent.at < 1000) return;
    lastSent.key = key;
    lastSent.at = now;
    previousPath.current = path;

    const referrer = previous
      ? `${window.location.origin}${previous}`
      : document.referrer || '';

    let utmSource = '';
    try {
      utmSource = new URLSearchParams(window.location.search).get('utm_source') || '';
    } catch (error) {
      utmSource = '';
    }

    const payload = JSON.stringify({
      path: normalizeTrackedPath(path),
      referrer: referrer.slice(0, 900),
      utmSource: utmSource.slice(0, 60),
    });

    try {
      fetch(`${API_URL}/api/storefront/visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        credentials: 'omit',
        cache: 'no-store',
        keepalive: true,
      }).catch(() => {});
    } catch (error) {
      // Si el navegador bloquea la petición, no debe afectar la navegación.
    }
  }, [pathname]);

  return null;
}
