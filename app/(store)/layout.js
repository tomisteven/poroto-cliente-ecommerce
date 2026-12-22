import FloatingSocial from '@/components/layout/floating-social';
import SiteFooter from '@/components/layout/site-footer';
import SiteHeader from '@/components/layout/site-header';
import CartToast from '@/components/store/cart-toast';
import PromoPopup from '@/components/store/promo-popup';
import StoreChatWidget from '@/components/store/store-chat-widget';
import { getPublicSettings } from '@/lib/settings';
import { getStoreBanners } from '@/lib/storefront';

function whatsappLink(whatsapp) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  const message = encodeURIComponent(whatsapp.message || 'Hola, quiero hacer una consulta.');
  return `https://wa.me/${number}?text=${message}`;
}

export default async function StoreLayout({ children }) {
  const [settings, popupData] = await Promise.all([
    getPublicSettings(),
    getStoreBanners('popup'),
  ]);
  const site = settings?.site;

  if (site?.maintenance?.enabled) {
    const business = site.business || {};
    const waLink = whatsappLink(site.whatsapp);

    return (
      <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
        <div className="surface-card w-full max-w-xl p-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-primary-ink">
            {business.name || 'Poroto Petshop'}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">Estamos haciendo mantenimiento</h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {site.maintenance.message ||
              'Estamos actualizando la tienda. Volvemos en un rato.'}
          </p>
          {business.phone || business.email ? (
            <div className="mt-5 space-y-1 text-sm text-muted">
              {business.phone ? <p>Tel: {business.phone}</p> : null}
              {business.email ? <p>{business.email}</p> : null}
            </div>
          ) : null}
          {waLink ? (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-6"
            >
              Consultar por WhatsApp
            </a>
          ) : null}
        </div>
      </main>
    );
  }

  const whatsappUrl = whatsappLink(site?.whatsapp);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-ink focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lift"
      >
        Saltar al contenido principal
      </a>
      <SiteHeader />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <FloatingSocial
        instagramUrl={site?.business?.socials?.instagram}
        whatsappUrl={whatsappUrl}
        tiktokUrl={site?.business?.socials?.tiktok}
      />
      <StoreChatWidget whatsappUrl={whatsappUrl} />
      <CartToast />
      <PromoPopup banners={popupData?.items || []} />
    </div>
  );
}
