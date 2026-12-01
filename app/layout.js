import './globals.css';
import { Nunito } from 'next/font/google';
import Analytics from '@/components/analytics';
import JsonLd from '@/components/seo/json-ld';
import { getPublicSettings } from '@/lib/settings';
import {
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

const fallbackDescription =
  'Alimento balanceado por kilo o en bolsa cerrada, accesorios y asesoramiento para perros y gatos.';

export async function generateMetadata() {
  const settings = await getPublicSettings();
  const site = settings?.site || {};
  const theme = settings?.theme || {};
  const seo = site.seo || {};
  const siteName = seo.defaultTitle || SITE_NAME;
  const description = seo.defaultDescription || fallbackDescription;
  const image = theme.ogImage?.url
    ? [{ url: absoluteUrl(theme.ogImage.url), alt: theme.ogImage.alt || siteName }]
    : undefined;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: siteName,
      template: seo.titleTemplate || `%s | ${SITE_NAME}`,
    },
    description,
    robots: {
      index: true,
      follow: true,
    },
    verification: seo.searchConsoleVerification
      ? { google: seo.searchConsoleVerification }
      : undefined,
    icons: theme.favicon?.url
      ? {
          icon: absoluteUrl(theme.favicon.url),
          shortcut: absoluteUrl(theme.favicon.url),
          apple: absoluteUrl(theme.favicon.url),
        }
      : undefined,
    openGraph: {
      type: 'website',
      locale: 'es_AR',
      siteName: site.business?.name || SITE_NAME,
      url: SITE_URL,
      title: siteName,
      description,
      images: image,
    },
    twitter: {
      card: 'summary_large_image',
      title: siteName,
      description,
      images: image,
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
