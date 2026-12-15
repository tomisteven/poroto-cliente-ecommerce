import './globals.css';
import { Nunito } from 'next/font/google';
import Analytics from '@/components/analytics';
import JsonLd from '@/components/seo/json-ld';
import { getPublicSettings } from '@/lib/settings';
import {
  DEFAULT_OG_IMAGE,
  SITE_KEYWORDS,
  SITE_LOCALE,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from '@/lib/seo';
import { buildThemeStyle } from '@/lib/theme';

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
});

const fallbackTitle = 'Poroto Petshop | Petshop en Caballito, alimento y accesorios';
const fallbackDescription =
  'Petshop en Caballito, CABA. Alimento para perros y gatos por kilo o en bolsa cerrada, piedras sanitarias, accesorios y suscripciones con envío a domicilio.';

export async function generateMetadata() {
  const settings = await getPublicSettings();
  const site = settings?.site || {};
  const theme = settings?.theme || {};
  const business = site.business || {};
  const seo = site.seo || {};
  const siteName = seo.defaultTitle || fallbackTitle;
  const siteShortName = business.name || SITE_NAME;
  const description = seo.defaultDescription || fallbackDescription;
  const image = theme.ogImage?.url
    ? [
        {
          url: absoluteUrl(theme.ogImage.url),
          alt: theme.ogImage.alt || siteName,
        },
      ]
    : [DEFAULT_OG_IMAGE];
  const latitude = Number(business.lat);
  const longitude = Number(business.lng);
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude);
  const geoOther = hasCoordinates
    ? {
        'geo.region': 'AR-C',
        'geo.placename': [business.city, business.province].filter(Boolean).join(', '),
        'geo.position': `${latitude};${longitude}`,
        ICBM: `${latitude}, ${longitude}`,
      }
    : undefined;

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: siteShortName,
    title: {
      default: siteName,
      template: seo.titleTemplate || `%s | ${SITE_NAME}`,
    },
    description,
    keywords: SITE_KEYWORDS,
    authors: [{ name: siteShortName, url: SITE_URL }],
    creator: siteShortName,
    publisher: siteShortName,
    category: 'Petshop',
    referrer: 'origin-when-cross-origin',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    verification: seo.searchConsoleVerification
      ? { google: seo.searchConsoleVerification }
      : undefined,
    ...(geoOther ? { other: geoOther } : {}),
    icons: theme.favicon?.url
      ? {
          icon: absoluteUrl(theme.favicon.url),
          shortcut: absoluteUrl(theme.favicon.url),
          apple: absoluteUrl(theme.favicon.url),
        }
      : undefined,
    openGraph: {
      type: 'website',
      locale: SITE_LOCALE,
      siteName: siteShortName,
      url: SITE_URL,
      title: siteName,
      description,
      images: image,
    },
    twitter: {
      card: 'summary_large_image',
      title: siteName,
      description,
      images: image.map((item) => item.url),
    },
  };
}

export const viewport = {
  themeColor: '#fcaf31',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const settings = await getPublicSettings();
  const themeStyle = buildThemeStyle(settings?.theme);
  const seo = settings?.site?.seo || {};
  const organizationJsonLd = buildOrganizationJsonLd(settings);
  const websiteJsonLd = buildWebsiteJsonLd(settings);

  return (
    <html lang="es-AR" className={nunito.variable} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-background text-text antialiased" style={themeStyle}>
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <Analytics ga4Id={seo.ga4Id} metaPixelId={seo.metaPixelId} />
        {children}
      </body>
    </html>
  );
}
