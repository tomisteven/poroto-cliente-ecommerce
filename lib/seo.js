export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/$/,
  ''
);

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Poroto Petshop';

export function absoluteUrl(path = '') {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function buildOrganizationJsonLd(settings) {
  const business = settings?.site?.business || {};
  const theme = settings?.theme || {};
  const logo = theme.logoLight?.url || theme.logoDark?.url || theme.ogImage?.url;
  const socials = Object.values(business.socials || {}).filter(Boolean);
  const hasAddress =
    business.address || business.city || business.province || business.postalCode;
  const hasGeo =
    Number.isFinite(Number(business.lat)) && Number.isFinite(Number(business.lng));

  return {
    '@context': 'https://schema.org',
    '@type': 'PetStore',
    name: business.name || SITE_NAME,
    legalName: business.legalName || undefined,
    url: SITE_URL,
    logo: logo ? absoluteUrl(logo) : undefined,
    image: theme.ogImage?.url ? absoluteUrl(theme.ogImage.url) : undefined,
    telephone: business.phone || undefined,
    email: business.email || undefined,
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
    sameAs: socials.length ? socials : undefined,
  };
}

export function buildWebsiteJsonLd(settings) {
  const business = settings?.site?.business || {};

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: business.name || SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/buscar?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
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

export function buildProductJsonLd(product) {
  const price =
    product.type === 'bulk' ? product.pricePerKg : product.effectivePrice;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || product.seo?.metaDescription || undefined,
    sku: product.sku || undefined,
    url: absoluteUrl(`/producto/${product.slug}`),
    brand: product.brand?.name
      ? { '@type': 'Brand', name: product.brand.name }
      : undefined,
    image: (product.images || []).map((item) => absoluteUrl(item.url)).filter(Boolean),
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(`/producto/${product.slug}`),
      priceCurrency: 'ARS',
      price: Number(price) || 0,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };
}

export function buildArticleJsonLd(post, settings) {
  const business = settings?.site?.business || {};
  const theme = settings?.theme || {};
  const logo = theme.logoLight?.url || theme.logoDark?.url;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || post.seo?.metaDescription || undefined,
    image: post.coverImage?.url ? [absoluteUrl(post.coverImage.url)] : undefined,
    datePublished: post.publishedAt || undefined,
    dateModified: post.publishedAt || undefined,
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    author: {
      '@type': 'Person',
      name: post.author || business.name || SITE_NAME,
    },
    publisher: {
      '@type': 'Organization',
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
