import './globals.css';
import { Anton, Nunito, Playfair_Display } from 'next/font/google';
import Analytics from '@/components/analytics';
import VisitTracker from '@/components/visit-tracker';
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

const popupDisplay = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-popup-display',
  display: 'swap',
});

const popupScript = Playfair_Display({
  subsets: ['latin'],
  style: ['italic'],
  weight: ['500', '600', '700'],
  variable: '--font-popup-script',
  display: 'swap',
});

const fallbackTitle = 'Poroto Petshop | Alimento y accesorios en Caballito, CABA';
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
  const customFavicon = theme.favicon?.url ? absoluteUrl(theme.favicon.url) : '';
  const standardIcons = [
    { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
    { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
    { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ];
  const iconLinks = [
    { url: '/favicon.ico', sizes: 'any', type: 'image/x-icon' },
    ...standardIcons,
  ];
  if (customFavicon) iconLinks.unshift({ url: customFavicon });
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
    icons: {
      icon: iconLinks,
      shortcut: '/favicon.ico',
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    manifest: '/site.webmanifest',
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
    <html
      lang="es-AR"
      className={`${nunito.variable} ${popupDisplay.variable} ${popupScript.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-screen bg-background text-text antialiased" style={themeStyle}>
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <Analytics ga4Id={seo.ga4Id} metaPixelId={seo.metaPixelId} />
        <VisitTracker />
        {children}
      </body>
    </html>
  );
}
