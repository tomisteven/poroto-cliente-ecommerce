const DEV_SITE_URL = 'http://localhost:3000';
const PRODUCTION_SITE_URL = 'https://porotopetshop.com.ar';

function resolveSiteUrl() {
  const configured = String(process.env.NEXT_PUBLIC_SITE_URL || '').trim();
  if (process.env.NODE_ENV === 'production') {
    if (configured) {
      try {
        const url = new URL(configured);
        const hostname = url.hostname.toLowerCase();
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
          return `${url.protocol}//${hostname}${url.port ? `:${url.port}` : ''}`;
        }
      } catch (error) {
        // Si la URL configurada no es válida, se usa el dominio principal.
      }
    }
    return PRODUCTION_SITE_URL;
  }
  const base = configured || DEV_SITE_URL;
  return base.replace(/\/+$/, '');
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Poroto Petshop';
export const SITE_LOCALE = 'es_AR';
export const SITE_LANGUAGE = 'es-AR';

export const SITE_KEYWORDS = [
  'petshop en Caballito',
  'petshop en Buenos Aires',
  'tienda de mascotas en CABA',
  'alimento para perros',
  'alimento para gatos',
  'alimento balanceado por kilo',
  'piedras sanitarias para gatos',
  'accesorios para mascotas',
  'juguetes para perros y gatos',
  'suscripción mensual para gatos',
  'BOX semanal para mascotas',
  'Poroto Petshop',
];

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/images/og-default.jpg`,
  width: 1200,
  height: 630,
  alt: 'Poroto Petshop – Petshop en Caballito, Buenos Aires',
};

export function absoluteUrl(path = '') {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

// Parámetros que cambian el listado y por lo tanto generan variantes que no
// conviene indexar (filtros, búsqueda, orden). La paginación se trata aparte.
const LISTING_FILTER_KEYS = new Set([
  'q',
  'search',
  'categoria',
  'category',
  'brand',
  'tag',
  'species',
  'stage',
  'breedSize',
  'type',
  'inStock',
  'offers',
  'minPrice',
  'maxPrice',
  'sort',
]);

export function parsePageNumber(value) {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number.parseInt(String(raw || ''), 10);
  return Number.isFinite(page) && page > 1 ? page : 1;
}

export function hasListingFilters(searchParams = {}, ignoreKeys = []) {
  const ignored = new Set(ignoreKeys);
  return Object.entries(searchParams || {}).some(([key, value]) => {
    if (key === 'page' || ignored.has(key) || !LISTING_FILTER_KEYS.has(key)) return false;
    if (Array.isArray(value)) {
      return value.some((item) => item !== undefined && item !== null && item !== '');
    }
    return value !== undefined && value !== null && value !== '';
  });
}

// Canonical de un listado: la paginación sin filtros se auto-canonicaliza; si
// hay filtros, el canonical apunta a la categoría base y la variante va noindex.
export function getListingPath(basePath, searchParams = {}, ignoreKeys = []) {
  if (hasListingFilters(searchParams, ignoreKeys)) return basePath;
  const page = parsePageNumber(searchParams?.page);
  if (page <= 1) return basePath;
  return `${basePath}${basePath.includes('?') ? '&' : '?'}page=${page}`;
}

// Una página de listado posterior a la última disponible no tiene contenido:
// se responde 404 en lugar de un 200 vacío para no generar soft 404.
export function isOutOfRangePage(pagination, searchParams = {}) {
  const pages = Number(pagination?.pages);
  if (!Number.isFinite(pages) || pages < 1) return false;
  const page = parsePageNumber(searchParams?.page);
  return page > 1 && page > pages;
}

export function truncateText(value, maxLength = 180) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (!maxLength || text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export function plainText(value, maxLength = 0) {
  const text = String(value || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6]|tr|td|th|blockquote)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&aacute;/gi, 'á')
    .replace(/&eacute;/gi, 'é')
    .replace(/&iacute;/gi, 'í')
    .replace(/&oacute;/gi, 'ó')
    .replace(/&uacute;/gi, 'ú')
    .replace(/&ntilde;/gi, 'ñ')
    .replace(/\s+/g, ' ')
    .trim();
  return truncateText(text, maxLength);
}

export function uniqueKeywords(...groups) {
  const seen = new Set();
  const result = [];
  for (const group of groups.flat()) {
    const value = String(group || '').trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}

function normalizeImage(image, fallbackAlt = '') {
  if (!image) return null;
  if (typeof image === 'string') {
    return image.trim() ? { url: absoluteUrl(image.trim()), alt: fallbackAlt || undefined } : null;
  }
  if (!image.url) return null;
  return {
    url: absoluteUrl(image.url),
    alt: image.alt || fallbackAlt || undefined,
    ...(Number(image.width) > 0 ? { width: Number(image.width) } : {}),
    ...(Number(image.height) > 0 ? { height: Number(image.height) } : {}),
  };
}

function hasSiteSuffix(title = '') {
  const escaped = SITE_NAME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\|\\s*${escaped}\\s*$`, 'i').test(String(title).trim());
}

export function buildMetadata({
  title,
  description,
  path = '/',
  keywords = [],
  images = [],
  type = 'website',
  robots,
  publishedTime,
  modifiedTime,
  authors,
  section,
  tags,
  absoluteTitle = false,
} = {}) {
  // Google corta las meta descripciones alrededor de los 155-160 caracteres.
  const cleanDescription = truncateText(
    description ||
      'Petshop en Caballito, CABA. Alimento para perros y gatos, piedras sanitarias, accesorios y suscripciones con envío a domicilio.',
    160
  );
  const rawImages = Array.isArray(images) ? images : [images];
  const normalizedImages = rawImages
    .map((image) => normalizeImage(image, title || SITE_NAME))
    .filter(Boolean);
  const ogImages = normalizedImages.length ? normalizedImages : [DEFAULT_OG_IMAGE];
  const canonicalPath = path || '/';
  const canonicalUrl = absoluteUrl(canonicalPath);
  const canonicalValue = canonicalPath === '/' ? `${SITE_URL}/` : canonicalPath;
  const resolvedTitle = title ? String(title).trim() : '';
  const titleValue = resolvedTitle
    ? absoluteTitle || hasSiteSuffix(resolvedTitle)
      ? { absolute: resolvedTitle }
      : resolvedTitle
    : undefined;
  const ogTitle = resolvedTitle || SITE_NAME;

  return {
    ...(titleValue ? { title: titleValue } : {}),
    description: cleanDescription,
    ...(keywords.length ? { keywords: uniqueKeywords(keywords) } : {}),
    alternates: {
      canonical: canonicalValue,
    },
    openGraph: {
      type,
      locale: SITE_LOCALE,
      siteName: SITE_NAME,
      url: canonicalUrl,
      title: ogTitle,
      description: cleanDescription,
      images: ogImages,
      ...(type === 'article'
        ? {
            publishedTime: publishedTime || undefined,
            modifiedTime: modifiedTime || publishedTime || undefined,
            authors: authors?.length ? authors : undefined,
            section: section || undefined,
            tags: tags?.length ? tags : undefined,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: cleanDescription,
      images: ogImages.map((image) => image.url),
    },
    ...(robots ? { robots } : {}),
  };
}

const DAY_NAMES = {
  lunes: 'Monday',
  martes: 'Tuesday',
  miercoles: 'Wednesday',
  jueves: 'Thursday',
  viernes: 'Friday',
  sabado: 'Saturday',
  domingo: 'Sunday',
};
const ORDERED_DAYS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

function normalizeDay(value = '') {
  const clean = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  if (DAY_NAMES[clean]) return clean;
  if (clean.endsWith('s') && DAY_NAMES[clean.slice(0, -1)]) return clean.slice(0, -1);
  return '';
}

function parseOpeningHours(hours = []) {
  const specifications = [];
  for (const entry of hours || []) {
    if (!entry || entry.closed || !entry.open || !entry.close || !entry.day) continue;
    const raw = String(entry.day)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    let days = [];
    const rangeMatch = raw.match(/^([a-z]+)\s+a\s+([a-z]+)$/);
    if (rangeMatch) {
      const start = normalizeDay(rangeMatch[1]);
      const end = normalizeDay(rangeMatch[2]);
      const startIndex = ORDERED_DAYS.indexOf(start);
      const endIndex = ORDERED_DAYS.indexOf(end);
      if (startIndex >= 0 && endIndex >= startIndex) {
        days = ORDERED_DAYS.slice(startIndex, endIndex + 1);
      }
    } else {
      days = raw
        .split(/\s*,\s*|\s+y\s+/)
        .map((part) => normalizeDay(part))
        .filter(Boolean);
    }
    if (!days.length) continue;
    specifications.push({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: days.map((day) => `https://schema.org/${DAY_NAMES[day]}`),
      opens: entry.open,
      closes: entry.close,
    });
  }
  return specifications;
}

export function buildOrganizationJsonLd(settings) {
  const business = settings?.site?.business || {};
  const seo = settings?.site?.seo || {};
  const payments = settings?.site?.payments || {};
  const theme = settings?.theme || {};
  const logo = theme.logoLight?.url || theme.logoDark?.url || theme.ogImage?.url;
  const image = theme.ogImage?.url ? absoluteUrl(theme.ogImage.url) : DEFAULT_OG_IMAGE.url;
  const socials = Object.values(business.socials || {}).filter(Boolean);
  const hasAddress =
    business.address || business.city || business.province || business.postalCode;
  const hasGeo =
    Number.isFinite(Number(business.lat)) && Number.isFinite(Number(business.lng));
  const openingHours = parseOpeningHours(business.hours);
  const paymentMethods = [];
  if (payments.mercadopagoEnabled !== false) paymentMethods.push('Mercado Pago');
  if (payments.transferEnabled !== false) paymentMethods.push('Transferencia bancaria');
  if (payments.cashEnabled !== false) paymentMethods.push('Efectivo');
  const coordinates = hasGeo ? `${Number(business.lat)},${Number(business.lng)}` : '';
  const mapUrl = coordinates
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}`
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'PetStore',
    '@id': `${SITE_URL}/#store`,
    name: business.name || SITE_NAME,
    alternateName: business.name && business.name !== SITE_NAME ? SITE_NAME : undefined,
    legalName: business.legalName || undefined,
    description: seo.defaultDescription || undefined,
    url: SITE_URL,
    logo: logo ? absoluteUrl(logo) : undefined,
    image,
    telephone: business.phone || undefined,
    email: business.email || undefined,
    priceRange: '$$',
    currenciesAccepted: 'ARS',
    paymentAccepted: paymentMethods.length ? paymentMethods.join(', ') : undefined,
    address: hasAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: business.address || undefined,
          addressLocality: business.city || undefined,
          addressRegion: business.province || undefined,
          postalCode: business.postalCode || undefined,
          addressCountry: 'AR',
        }
      : undefined,
    geo: hasGeo
      ? {
          '@type': 'GeoCoordinates',
          latitude: Number(business.lat),
          longitude: Number(business.lng),
        }
      : undefined,
    hasMap: mapUrl,
    areaServed: [
      { '@type': 'Place', name: 'Caballito, Ciudad Autónoma de Buenos Aires' },
      { '@type': 'Place', name: 'Ciudad Autónoma de Buenos Aires' },
      { '@type': 'Place', name: 'Gran Buenos Aires' },
    ],
    openingHoursSpecification: openingHours.length ? openingHours : undefined,
    sameAs: socials.length ? socials : undefined,
  };
}

export function buildWebsiteJsonLd(settings) {
  const business = settings?.site?.business || {};
  const seo = settings?.site?.seo || {};

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: business.name || SITE_NAME,
    url: SITE_URL,
    description: seo.defaultDescription || undefined,
    inLanguage: SITE_LANGUAGE,
    publisher: {
      '@id': `${SITE_URL}/#store`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/buscar?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildWebPageJsonLd({
  name,
  description,
  url = '/',
  type = 'WebPage',
  image = null,
} = {}) {
  if (!name) return null;
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${absoluteUrl(url)}#webpage`,
    name,
    description: description || undefined,
    url: absoluteUrl(url),
    inLanguage: SITE_LANGUAGE,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#store` },
    primaryImageOfPage: image ? { '@type': 'ImageObject', url: absoluteUrl(image) } : undefined,
  };
}

export function buildBreadcrumbJsonLd(items = []) {
  const validItems = items.filter((item) => item?.name && item?.url);
  if (!validItems.length) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: validItems.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

export function buildCollectionPageJsonLd({
  name,
  description,
  url = '/',
  items = [],
  type = 'CollectionPage',
} = {}) {
  const listItems = (items || [])
    .filter((item) => item?.name && item?.url)
    .slice(0, 48)
    .map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.url),
    }));

  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${absoluteUrl(url)}#collection`,
    name,
    description: description || undefined,
    url: absoluteUrl(url),
    inLanguage: SITE_LANGUAGE,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(listItems.length
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: listItems.length,
            itemListElement: listItems,
          },
        }
      : {}),
  };
}

function roundMoney(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

function buildDeliveryTimeJsonLd(shipping = {}) {
  let transitMin = 1;
  let transitMax = 3;
  const deliveryText = String(shipping?.estimatedDeliveryText || '');
  const hoursRange = deliveryText.match(/(\d+)\s*(?:a|hasta|-)\s*(\d+)\s*horas?/i);
  const daysRange = deliveryText.match(/(\d+)\s*(?:a|hasta|-)\s*(\d+)\s*d[ií]as?/i);
  if (hoursRange) {
    transitMin = Math.max(1, Math.floor(Number(hoursRange[1]) / 24));
    transitMax = Math.max(transitMin, Math.ceil(Number(hoursRange[2]) / 24));
  } else if (daysRange) {
    transitMin = Math.max(1, Math.floor(Number(daysRange[1])));
    transitMax = Math.max(transitMin, Math.ceil(Number(daysRange[2])));
  }
  return {
    '@type': 'ShippingDeliveryTime',
    handlingTime: {
      '@type': 'QuantitativeValue',
      minValue: 0,
      maxValue: 1,
      unitCode: 'DAY',
    },
    transitTime: {
      '@type': 'QuantitativeValue',
      minValue: transitMin,
      maxValue: transitMax,
      unitCode: 'DAY',
    },
  };
}

function buildShippingDestinationJsonLd() {
  return {
    '@type': 'DefinedRegion',
    addressCountry: 'AR',
  };
}

// Costo máximo de envío a domicilio según la configuración vigente del sitio.
// El checkout cotiza según distancia, zona y peso; acá se informa el tope
// para que el dato estructurado coincida con la política real de la tienda.
function buildProductShippingDetails(settings = {}) {
  const site = settings?.site || settings || {};
  const shipping = site.shipping || {};
  if (shipping.deliveryEnabled === false) return undefined;

  const freeRadiusKm = Number(shipping.freeRadiusKm) || 0;
  const maxDistanceKm = Number(shipping.maxDistanceKm) || 0;
  const baseFee = Number(shipping.baseFee) || 0;
  const pricePerKm = Number(shipping.pricePerKm) || 0;
  const tiers = Array.isArray(shipping.tiers) ? shipping.tiers : [];
  const zones = Array.isArray(shipping.zones) ? shipping.zones : [];
  const costs = [];

  if (shipping.useTiers && tiers.length) {
    for (const tier of tiers) costs.push(Number(tier?.price) || 0);
  } else if (maxDistanceKm > 0 && maxDistanceKm <= freeRadiusKm) {
    costs.push(0);
  } else {
    const extraKm = maxDistanceKm > 0 ? Math.max(maxDistanceKm - freeRadiusKm, 0) : 0;
    costs.push(baseFee + pricePerKm * extraKm);
  }

  for (const zone of zones) {
    if (zone?.isActive !== false) costs.push(Number(zone?.price) || 0);
  }

  const maxCost = roundMoney(Math.max(0, ...costs));
  return {
    '@type': 'OfferShippingDetails',
    shippingRate: {
      '@type': 'MonetaryAmount',
      currency: 'ARS',
      ...(maxCost > 0 ? { maxValue: maxCost } : { value: 0 }),
    },
    shippingDestination: buildShippingDestinationJsonLd(),
    deliveryTime: buildDeliveryTimeJsonLd(shipping),
  };
}

function buildSubscriptionShippingDetails({ site = {}, subscriptionSettings = {} } = {}) {
  const shipping = site.shipping || {};
  if (shipping.deliveryEnabled === false) return undefined;

  const rawFee = subscriptionSettings.shippingFee;
  const fee = rawFee === null || rawFee === undefined ? 1500 : Number(rawFee) || 0;
  return {
    '@type': 'OfferShippingDetails',
    shippingRate: {
      '@type': 'MonetaryAmount',
      currency: 'ARS',
      ...(fee > 0 ? { maxValue: roundMoney(fee) } : { value: 0 }),
    },
    shippingDestination: buildShippingDestinationJsonLd(),
    deliveryTime: buildDeliveryTimeJsonLd(shipping),
  };
}

// Política vigente en /politica-de-devoluciones: devolución al recibir el pedido y
// reclamos por defectos o daños dentro de las 48 hs posteriores a la recepción.
function buildMerchantReturnPolicyJsonLd() {
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'AR',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 2,
    returnMethod: 'https://schema.org/ReturnInStore',
    returnFees: 'https://schema.org/FreeReturn',
    merchantReturnLink: absoluteUrl('/politica-de-devoluciones'),
  };
}

export function buildProductJsonLd(product, settings = {}) {
  const url = absoluteUrl(`/producto/${product.slug}`);
  const images = (product.images || []).map((item) => absoluteUrl(item.url)).filter(Boolean);
  const longDescription = plainText(product.description, 500);
  const shortDescription = String(product.shortDescription || '').trim();
  const descriptionSource =
    longDescription && longDescription.length >= shortDescription.length
      ? longDescription
      : shortDescription || longDescription || product.seo?.metaDescription || product.name;
  const description = truncateText(descriptionSource, 500);
  const activeOptions = (product.options || []).filter(
    (option) => option && Number(option.price) > 0
  );
  const seller = { '@id': `${SITE_URL}/#store` };
  const availability = product.inStock
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';
  const shippingDetails = buildProductShippingDetails(settings);
  const merchantPolicyFields = {
    ...(shippingDetails ? { shippingDetails } : {}),
    hasMerchantReturnPolicy: buildMerchantReturnPolicyJsonLd(),
  };

  let offers;
  if (activeOptions.length > 1) {
    const prices = activeOptions.map((option) => Number(option.price) || 0).filter(Boolean);
    offers = {
      '@type': 'AggregateOffer',
      url,
      priceCurrency: 'ARS',
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: activeOptions.length,
      availability,
      itemCondition: 'https://schema.org/NewCondition',
      seller,
      ...merchantPolicyFields,
    };
  } else {
    const price =
      product.type === 'bulk'
        ? Number(product.pricePerKg) || 0
        : Number(product.effectivePrice ?? product.price) || 0;
    offers = {
      '@type': 'Offer',
      url,
      priceCurrency: 'ARS',
      price,
      availability,
      itemCondition: 'https://schema.org/NewCondition',
      seller,
      ...merchantPolicyFields,
      ...(product.type === 'bulk'
        ? {
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price,
              priceCurrency: 'ARS',
              unitCode: 'KGM',
              unitText: 'kg',
            },
          }
        : {}),
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: description || undefined,
    sku: product.sku || undefined,
    category: product.category?.name || undefined,
    url,
    mainEntityOfPage: url,
    brand: product.brand?.name ? { '@type': 'Brand', name: product.brand.name } : undefined,
    image: images.length ? images : undefined,
    ...(Number(product.weightKg) > 0 && product.type !== 'bulk'
      ? {
          weight: {
            '@type': 'QuantitativeValue',
            value: Number(product.weightKg),
            unitCode: 'KGM',
          },
        }
      : {}),
    offers,
  };
}

export function buildSubscriptionPlanJsonLd(
  plan,
  { site = {}, subscriptionSettings = {} } = {}
) {
  if (!plan?.slug) return null;
  const url = absoluteUrl(`/suscripcion/plan/${plan.slug}`);
  const variantPrices = (plan.priceVariants || [])
    .map((variant) => Number(variant.price) || 0)
    .filter((price) => price > 0);
  const price =
    Number(plan.price) > 0
      ? Number(plan.price)
      : variantPrices.length
        ? Math.min(...variantPrices)
        : 0;
  const description = truncateText(plan.description || 'Suscripción mensual con BOX semanal', 500);
  const shippingDetails = buildSubscriptionShippingDetails({ site, subscriptionSettings });
  const merchantPolicyFields = {
    ...(shippingDetails ? { shippingDetails } : {}),
    hasMerchantReturnPolicy: buildMerchantReturnPolicyJsonLd(),
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: plan.name,
    description,
    url,
    mainEntityOfPage: url,
    category: 'Suscripción mensual para mascotas',
    brand: { '@type': 'Brand', name: SITE_NAME },
    ...(plan.includedItems?.length
      ? { additionalProperty: plan.includedItems.slice(0, 8).map((item) => ({
          '@type': 'PropertyValue',
          name: 'Incluye',
          value: item,
        })) }
      : {}),
    offers: price
      ? {
          '@type': 'Offer',
          url,
          priceCurrency: 'ARS',
          price,
          availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: { '@id': `${SITE_URL}/#store` },
          ...merchantPolicyFields,
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price,
            priceCurrency: 'ARS',
            billingDuration: 'P1M',
            unitText: 'mes',
          },
        }
      : undefined,
  };
}

export function buildArticleJsonLd(post, settings) {
  const business = settings?.site?.business || {};
  const theme = settings?.theme || {};
  const logo = theme.logoLight?.url || theme.logoDark?.url;
  const url = absoluteUrl(`/blog/${post.slug}`);
  const published = post.publishedAt || undefined;
  const modified = post.updatedAt || post.publishedAt || undefined;
  const tags = (post.tags || [])
    .map((tag) => (typeof tag === 'string' ? tag : tag?.name))
    .filter(Boolean);
  const categories = (post.categories || [])
    .map((category) => (typeof category === 'string' ? category : category?.name))
    .filter(Boolean);
  const plainContent = plainText(post.content || '', 0);
  const wordCount = plainContent ? plainContent.split(/\s+/).filter(Boolean).length : undefined;
  const readingMinutes = Number(post.readingMinutes) || 0;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: post.title,
    description: post.excerpt || post.seo?.metaDescription || undefined,
    image: post.coverImage?.url
      ? [absoluteUrl(post.coverImage.url)]
      : [DEFAULT_OG_IMAGE.url],
    datePublished: published,
    dateModified: modified,
    inLanguage: SITE_LANGUAGE,
    isAccessibleForFree: true,
    keywords: uniqueKeywords(tags, categories, post.title),
    articleSection: categories[0] || undefined,
    wordCount: wordCount || undefined,
    timeRequired: readingMinutes > 0 ? `PT${Math.max(1, Math.round(readingMinutes))}M` : undefined,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    isPartOf: {
      '@type': 'Blog',
      '@id': `${SITE_URL}/blog#blog`,
      name: 'Blog de Poroto Petshop',
    },
    author: {
      '@type': 'Organization',
      name: post.author || business.name || SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#store`,
      name: business.name || SITE_NAME,
      logo: logo
        ? {
            '@type': 'ImageObject',
            url: absoluteUrl(logo),
          }
        : undefined,
    },
  };
}

export function buildBlogJsonLd({ name, description, url = '/blog', posts = [] } = {}) {
  const blogPost = (posts || [])
    .filter((post) => post?.title && post?.slug)
    .slice(0, 30)
    .map((post) => {
      const postUrl = absoluteUrl(`/blog/${post.slug}`);
      const tags = (post.tags || []).filter(Boolean);
      const categories = (post.categories || []).filter(Boolean);
      return {
        '@type': 'BlogPosting',
        '@id': `${postUrl}#article`,
        headline: post.title,
        description: post.excerpt || undefined,
        url: postUrl,
        datePublished: post.publishedAt || undefined,
        dateModified: post.updatedAt || post.publishedAt || undefined,
        image: post.coverImage?.url ? [absoluteUrl(post.coverImage.url)] : undefined,
        articleSection: categories[0] || undefined,
        keywords: uniqueKeywords(tags, categories, post.title),
        inLanguage: SITE_LANGUAGE,
        author: {
          '@type': 'Organization',
          name: post.author || SITE_NAME,
          url: SITE_URL,
        },
        publisher: { '@id': `${SITE_URL}/#store` },
      };
    });

  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${absoluteUrl(url)}#blog`,
    name,
    description: description || undefined,
    url: absoluteUrl(url),
    inLanguage: SITE_LANGUAGE,
    publisher: { '@id': `${SITE_URL}/#store` },
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(blogPost.length ? { blogPost } : {}),
  };
}

export function buildFaqJsonLd(groups = []) {
  const questions = groups.flatMap((group) => group.items || []);
  if (!questions.length) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
