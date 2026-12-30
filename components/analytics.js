'use client';

import { Suspense } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import RoutePageViews from './analytics-events';

export default function Analytics({ ga4Id, metaPixelId }) {
  const pathname = usePathname() || '';
  const gaId = /^G-[A-Z0-9]+$/i.test(ga4Id || '') ? ga4Id.trim() : '';
  const pixelId = /^\d+$/.test(metaPixelId || '') ? metaPixelId.trim() : '';
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');

  // El panel no carga herramientas de medición ni ensucia las estadísticas.
  if (isAdmin || (!gaId && !pixelId)) return null;

  const lines = [
    `if (window.__porotoAnalyticsInitialized) { window.__porotoAnalyticsReady = true; window.dispatchEvent(new Event('poroto:analytics-ready')); return; }`,
    `window.__porotoAnalyticsInitialized = true;`,
  ];

  if (gaId) {
    lines.push(
      `window.dataLayer = window.dataLayer || [];`,
      `window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };`,
      `window.gtag('js', new Date());`,
      `window.gtag('config', '${gaId}', { send_page_view: false });`,
      `var gaScript = document.createElement('script'); gaScript.async = true; gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=${gaId}'; document.head.appendChild(gaScript);`
    );
  }

  if (pixelId) {
    lines.push(
      `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');`,
      `window.fbq('init', '${pixelId}');`
    );
  }

  lines.push(
    `window.__porotoAnalyticsReady = true;`,
    `window.dispatchEvent(new Event('poroto:analytics-ready'));`
  );

  const script = `(function(){${lines.join('\n')}})();`;

  return (
    <>
      <Script
        id="poroto-analytics-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: script }}
      />
      <Suspense fallback={null}>
        <RoutePageViews gaEnabled={Boolean(gaId)} pixelEnabled={Boolean(pixelId)} />
      </Suspense>
      {pixelId ? (
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
            alt="Meta Pixel"
          />
        </noscript>
      ) : null}
    </>
  );
}
