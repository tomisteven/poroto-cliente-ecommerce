const STORAGE_PREFIX = 'poroto-order-verification:';

export function normalizeOrderNumber(value) {
  return String(value || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

export function saveOrderVerification(orderNumber, value) {
  if (typeof window === 'undefined') return;
  const number = normalizeOrderNumber(orderNumber);
  if (!number) return;
  const clean = String(value || '').trim();
  const key = `${STORAGE_PREFIX}${number}`;
  try {
    if (clean) window.sessionStorage.setItem(key, clean);
    else window.sessionStorage.removeItem(key);
  } catch (error) {
    // Si el navegador bloquea sessionStorage, el link del email sigue funcionando.
  }
}

export function getOrderVerification(orderNumber) {
  if (typeof window === 'undefined') return '';
  const number = normalizeOrderNumber(orderNumber);
  if (!number) return '';
  try {
    return window.sessionStorage.getItem(`${STORAGE_PREFIX}${number}`) || '';
  } catch (error) {
    return '';
  }
}

export function clearOrderVerification(orderNumber) {
  if (typeof window === 'undefined') return;
  const number = normalizeOrderNumber(orderNumber);
  if (!number) return;
  try {
    window.sessionStorage.removeItem(`${STORAGE_PREFIX}${number}`);
  } catch (error) {
    // Sin acción.
  }
}

export function trackingPath(orderNumber, email = '') {
  const number = encodeURIComponent(normalizeOrderNumber(orderNumber));
  const cleanEmail = String(email || '').trim();
  return `/seguimiento/${number}${cleanEmail ? `?email=${encodeURIComponent(cleanEmail)}` : ''}`;
}
