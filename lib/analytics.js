const CURRENCY = 'ARS';
const OPT_OUT_KEY = 'poroto-analytics-optout';
const PURCHASE_KEY_PREFIX = 'poroto-analytics-purchase:';
const PENDING_KEY_PREFIX = 'poroto-analytics-pending:';
const PENDING_TTL_MS = 24 * 60 * 60 * 1000;
const trackedPurchases = new Set();
const pendingPurchases = new Set();
const queue = [];
let listening = false;
let lastTrackedPage = '';

function hasDom() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

export function isAnalyticsAllowed() {
  if (!hasDom()) return false;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return false;
  try {
    if (window.localStorage.getItem(OPT_OUT_KEY) === '1') return false;
  } catch (error) {
    // Si el navegador bloquea localStorage seguimos normalmente.
  }
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return false;
  return true;
}

function runSafely(action) {
  try {
    action();
  } catch (error) {
    // Nunca romper la navegación por un error de analítica.
  }
}

function flushQueue() {
  const pending = queue.splice(0);
  pending.forEach((action) => runSafely(action));
}

function enqueue(action) {
  if (!hasDom() || !isAnalyticsAllowed()) return;
  if (window.__porotoAnalyticsReady) {
    runSafely(action);
    return;
  }
  queue.push(action);
  if (!listening) {
    listening = true;
    window.addEventListener('poroto:analytics-ready', flushQueue);
  }
}

function enqueueGa(eventName, params) {
  enqueue(() => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  });
}

function enqueueMeta(eventName, params, eventId = '') {
  enqueue(() => {
    if (typeof window.fbq !== 'function') return;
    if (eventId) window.fbq('track', eventName, params, { eventID: eventId });
    else window.fbq('track', eventName, params);
  });
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function roundMoney(value) {
  return Math.round(toNumber(value) * 100) / 100;
}

function productUnitPrice(product) {
  return product?.type === 'bulk'
    ? toNumber(product.pricePerKg)
    : toNumber(product?.effectivePrice ?? product?.price);
}

export function sanitizeAnalyticsPath(pathname = '/', search = '') {
  const cleanPath = String(pathname || '/');
  const cleanSearch = String(search || '').replace(/^\?/, '');

  // No enviar números de pedido ni tokens/emails a herramientas externas.
  if (/^\/seguimiento\/[^/]+/i.test(cleanPath)) return '/seguimiento/:pedido';
  if (/^\/pedido\/[^/]+/i.test(cleanPath)) return '/pedido/:pedido';
  if (/^\/admin\/catalogo\/productos\/[a-f0-9]{24}$/i.test(cleanPath)) {
    return '/admin/catalogo/productos/:id';
  }
  if (/^\/(?:baja|cuenta\/restablecer)(?:\/|$)/i.test(cleanPath)) return cleanPath;

  return cleanSearch ? `${cleanPath}?${cleanSearch}` : cleanPath;
}

export function trackPageView({ pathname, search, pageTitle } = {}) {
  if (!hasDom() || !isAnalyticsAllowed()) return;
  const rawPathname = pathname || window.location.pathname || '/';
  const rawSearch = search !== undefined ? search : window.location.search;
  const safePath = sanitizeAnalyticsPath(rawPathname, rawSearch);
  if (lastTrackedPage === safePath) return;
  lastTrackedPage = safePath;
  const params = {
    page_path: safePath,
    page_location: `${window.location.origin}${safePath}`,
    page_title: pageTitle || document.title,
  };

  enqueue(() => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', params);
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
    }
  });
}

// Garantiza que page_view se envíe antes que cualquier evento de ecommerce
// aunque el efecto del componente hijo se ejecute antes que el del layout.
function ensurePageView() {
  if (!hasDom() || !isAnalyticsAllowed()) return;
  const safePath = sanitizeAnalyticsPath(window.location.pathname, window.location.search);
  if (lastTrackedPage === safePath) return;
  trackPageView({
    pathname: window.location.pathname,
    search: window.location.search,
    pageTitle: document.title,
  });
}

export function buildGaProductItem(product, { quantity = 1, unitPrice, variant, itemId } = {}) {
  if (!product) return null;
  const id = String(itemId || product.sku || product.id || product._id || product.slug || '');
  if (!id) return null;
  const brand =
    typeof product.brand === 'string' ? product.brand : product.brand?.name || '';
  const category =
    typeof product.category === 'string' ? product.category : product.category?.name || '';

  return {
    item_id: id,
    item_name: String(product.name || ''),
    ...(brand ? { item_brand: brand } : {}),
    ...(category ? { item_category: category } : {}),
    ...(variant ? { item_variant: String(variant) } : {}),
    price: roundMoney(unitPrice !== undefined ? unitPrice : productUnitPrice(product)),
    quantity: Math.max(toNumber(quantity) || 1, 0.001),
  };
}

function buildGaCartItem(item) {
  if (!item) return null;
  const isBulk = item.type === 'bulk';
  const quantity = isBulk ? toNumber(item.kg) : toNumber(item.quantity);
  return {
    item_id: String(item.sku || item.productId || item.slug || item.key || ''),
    item_name: String(item.name || ''),
    ...(item.optionLabel
      ? { item_variant: item.optionLabel }
      : isBulk
        ? { item_variant: 'Por kg' }
        : {}),
    price: roundMoney(isBulk ? item.pricePerKg : item.unitPrice),
    quantity: Math.max(quantity || 1, 0.001),
  };
}

function buildGaOrderItem(item) {
  if (!item) return null;
  const isBulk = item.type === 'bulk';
  const quantity = isBulk ? toNumber(item.kg) : toNumber(item.quantity);
  const productId =
    item.product && typeof item.product === 'object'
      ? item.product.sku || item.product._id || item.product.id
      : item.product;
  return {
    item_id: String(item.sku || productId || item.name || ''),
    item_name: String(item.name || ''),
    ...(item.variantLabel
      ? { item_variant: item.variantLabel }
      : isBulk
        ? { item_variant: 'Por kg' }
        : {}),
    price: roundMoney(isBulk ? item.pricePerKg : item.unitPrice),
    quantity: Math.max(quantity || 1, 0.001),
  };
}

function metaProductParams(items = [], value = 0) {
  const contents = items.map((item) => ({
    id: item.item_id,
    quantity: item.quantity,
    item_price: item.price,
  }));
  return {
    content_type: 'product',
    content_ids: [...new Set(contents.map((content) => content.id))],
    contents,
    num_items: Math.max(1, Math.round(items.reduce((sum, item) => sum + toNumber(item.quantity), 0))),
    value: roundMoney(value),
    currency: CURRENCY,
  };
}

export function trackViewItem(productOrItem) {
  if (!productOrItem) return;
  ensurePageView();
  const item = productOrItem.item_id
    ? {
        ...productOrItem,
        price: roundMoney(productOrItem.price),
        quantity: Math.max(toNumber(productOrItem.quantity) || 1, 0.001),
      }
    : buildGaProductItem(productOrItem, { quantity: 1 });
  if (!item?.item_id) return;

  enqueueGa('view_item', { currency: CURRENCY, value: item.price, items: [item] });
  enqueueMeta('ViewContent', {
    content_type: 'product',
    content_ids: [item.item_id],
    content_name: item.item_name,
    ...(item.item_category ? { content_category: item.item_category } : {}),
    value: item.price,
    currency: CURRENCY,
  });
}

export function trackAddToCart({ product, quantity = 1, unitPrice, variant, itemId } = {}) {
  if (!product) return;
  const amount = toNumber(quantity);
  if (amount <= 0) return;
  ensurePageView();
  const item = buildGaProductItem(product, { quantity: amount, unitPrice, variant, itemId });
  if (!item?.item_id) return;
  const value = roundMoney(item.price * item.quantity);

  enqueueGa('add_to_cart', { currency: CURRENCY, value, items: [item] });
  enqueueMeta('AddToCart', metaProductParams([item], value));
}

export function trackViewCart(items = []) {
  const gaItems = (items || []).map(buildGaCartItem).filter((item) => item?.item_id);
  if (!gaItems.length) return;
  ensurePageView();
  const value = roundMoney(gaItems.reduce((sum, item) => sum + item.price * item.quantity, 0));
  enqueueGa('view_cart', { currency: CURRENCY, value, items: gaItems });
}

export function trackBeginCheckout(items = []) {
  const gaItems = (items || []).map(buildGaCartItem).filter((item) => item?.item_id);
  if (!gaItems.length) return;
  ensurePageView();
  const value = roundMoney(gaItems.reduce((sum, item) => sum + item.price * item.quantity, 0));
  enqueueGa('begin_checkout', { currency: CURRENCY, value, items: gaItems });
  enqueueMeta('InitiateCheckout', metaProductParams(gaItems, value));
}

export function trackSearch(term = '') {
  const query = String(term || '').trim();
  if (query.length < 2) return;
  ensurePageView();
  enqueueGa('search', { search_term: query });
  enqueueMeta('Search', { search_string: query, content_type: 'product' });
}

// Marca que el pedido viene del flujo de compra recién completado. Así el
// evento purchase no se repite si alguien abre el link de seguimiento por email
// más tarde o desde otro dispositivo.
export function markPurchasePending(orderNumber) {
  if (!hasDom()) return;
  const number = String(orderNumber || '').trim();
  if (!number) return;
  pendingPurchases.add(number);
  try {
    window.sessionStorage.setItem(`${PENDING_KEY_PREFIX}${number}`, String(Date.now()));
  } catch (error) {
    // Sin sessionStorage queda el resguardo en memoria para esta pestaña.
  }
}

export function hasPurchasePending(orderNumber) {
  if (!hasDom()) return false;
  const number = String(orderNumber || '').trim();
  if (!number) return false;
  if (pendingPurchases.has(number)) return true;
  try {
    const raw = window.sessionStorage.getItem(`${PENDING_KEY_PREFIX}${number}`);
    if (!raw) return false;
    const at = Number(raw);
    if (!Number.isFinite(at) || Date.now() - at > PENDING_TTL_MS) {
      window.sessionStorage.removeItem(`${PENDING_KEY_PREFIX}${number}`);
      return false;
    }
    pendingPurchases.add(number);
    return true;
  } catch (error) {
    return false;
  }
}

export function clearPurchasePending(orderNumber) {
  if (!hasDom()) return;
  const number = String(orderNumber || '').trim();
  if (!number) return;
  pendingPurchases.delete(number);
  try {
    window.sessionStorage.removeItem(`${PENDING_KEY_PREFIX}${number}`);
  } catch (error) {
    // Sin acción.
  }
}

export function isPurchaseTrackable(order, paymentResult = '') {
  if (!order?.orderNumber) return false;
  if (['cancelado', 'reembolsado'].includes(order.status)) return false;
  if (order.paymentStatus === 'rechazado' || paymentResult === 'fallido') return false;
  if (order.paymentStatus === 'aprobado') return true;
  if (paymentResult === 'exitoso') return true;
  return ['transferencia', 'efectivo', 'whatsapp'].includes(order.paymentMethod);
}

export function trackPurchase(order) {
  if (!hasDom() || !order?.orderNumber) return;
  if (!isAnalyticsAllowed()) return;
  ensurePageView();
  const orderNumber = String(order.orderNumber).trim();
  if (!orderNumber || trackedPurchases.has(orderNumber)) return;
  const storageKey = `${PURCHASE_KEY_PREFIX}${orderNumber}`;
  try {
    if (window.localStorage.getItem(storageKey) === '1') {
      trackedPurchases.add(orderNumber);
      return;
    }
  } catch (error) {
    // Si localStorage está bloqueado seguimos con la deduplicación en memoria.
  }

  const items = (order.items || [])
    .map(buildGaOrderItem)
    .filter((item) => item?.item_id);
  const value = roundMoney(order.totals?.total ?? 0);
  const gaParams = {
    transaction_id: orderNumber,
    affiliation: 'Poroto Petshop',
    currency: CURRENCY,
    value,
    shipping: roundMoney(order.totals?.shipping ?? order.shipping?.cost ?? 0),
    tax: 0,
    ...(order.coupon?.code ? { coupon: String(order.coupon.code) } : {}),
    items,
  };

  trackedPurchases.add(orderNumber);
  enqueue(() => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'purchase', gaParams);
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Purchase', metaProductParams(items, value), { eventID: orderNumber });
    }
    try {
      window.localStorage.setItem(storageKey, '1');
    } catch (error) {
      // Sin acción: la deduplicación en memoria sigue evitando repetidos en la sesión.
    }
  });
}
