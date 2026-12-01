import Image from 'next/image';
import Link from 'next/link';
import AnnouncementCarousel from '@/components/layout/announcement-carousel';
import CategoryNav from '@/components/layout/category-nav';
import CartLink from '@/components/store/cart-link';
import { getPublicNavigation, getPublicSettings } from '@/lib/settings';
import { getStoreBanners, getStoreCategories } from '@/lib/storefront';

function sortItems(items = []) {
  return [...items]
    .filter((item) => item.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
}

function flattenCategories(categories = []) {
  return categories.flatMap((category) => [
    category,
    ...flattenCategories(category.children || []),
  ]);
}

function sortCategories(categories = []) {
  return categories
    .filter((category) => category.showInMenu !== false && category.isActive !== false)
    .sort(
      (a, b) =>
        (b.productCount || 0) - (a.productCount || 0) ||
        (a.order || 0) - (b.order || 0) ||
        a.name.localeCompare(b.name, 'es')
    );
}

function whatsappLink(whatsapp) {
  if (!whatsapp?.enabled || !whatsapp?.number) return null;
  const number = String(whatsapp.number).replace(/\D/g, '');
  const message = encodeURIComponent(whatsapp.message || 'Hola, quiero hacer una consulta.');
  return `https://wa.me/${number}?text=${message}`;
}

export default async function SiteHeader() {
  const [settings, categoryData, navigation, bannerData] = await Promise.all([
    getPublicSettings(),
    getStoreCategories(),
    getPublicNavigation(),
    getStoreBanners('announcement'),
  ]);

  const site = settings?.site;
  const business = site?.business || {};
  const theme = settings?.theme || {};
  const categories = sortCategories(flattenCategories(categoryData?.items || []));
  const categoryUrls = new Set(categories.map((category) => `/${category.slug}`));
  const headerMenu = navigation?.menus?.find((menu) => menu.location === 'header');
  const extraItems = sortItems(headerMenu?.items).filter((item) => {
    const url = item.url || '';
    if (!url || url === '/' || url === '/productos' || categoryUrls.has(url)) return false;
    if (url.startsWith('/alimento-balanceado') || url === '/accesorios') return false;
    return true;
  });
  const waLink = whatsappLink(site?.whatsapp);
  const logo = theme.logoLight;
  const checkoutMode = site?.checkout?.mode;
  const announcementBanners = (bannerData?.items || [])
    .filter((banner) => {
      if (!banner.title && !banner.text) return false;
      if (
        checkoutMode === 'whatsapp' &&
        /transferencia/i.test(`${banner.title || ''} ${banner.text || ''}`)
      ) {
        return false;
      }
      return true;
    })
    .map((banner) => ({
      id: banner.id,
      title: banner.title || banner.text,
      text: banner.title ? banner.text : '',
      link: banner.link,
      duration: banner.rotationSeconds || 2,
    }));
  const fallbackAnnouncement =
    checkoutMode === 'whatsapp'
      ? site?.globalTexts?.whatsappCheckout ||
        'Pedidos por WhatsApp · Coordinamos pago y entrega'
      : site?.globalTexts?.transferDiscount;
  const announcementItems = announcementBanners.length
    ? announcementBanners
    : fallbackAnnouncement
      ? [
          {
            id: checkoutMode === 'whatsapp' ? 'whatsapp-checkout' : 'transfer-discount',
            title: fallbackAnnouncement,
            duration: 2,
          },
        ]
      : [];

  return (
    <header className="sticky top-0 z-40">
      <AnnouncementCarousel items={announcementItems} />

      <div className="border-b border-border bg-background/95 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Ir al inicio">
            {logo?.url ? (
              <Image
                src={logo.url}
                alt={logo.alt || business.name || 'Logo'}
                width={160}
                height={44}
                className="h-10 w-auto"
                priority
              />
            ) : (
              <span className="text-xl font-extrabold tracking-tight text-primary">
                {business.name || 'Petshop'}
              </span>
            )}
          </Link>

          <div className="flex items-center gap-2">
            <Link href="/cuenta" className="hidden h-10 items-center rounded-button border border-border bg-background px-3 text-sm font-semibold transition hover:border-primary hover:text-primary sm:inline-flex">
              Mi cuenta
            </Link>
            <CartLink />
            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary hidden sm:inline-flex"
              >
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        <CategoryNav categories={categories} extraItems={extraItems} />
      </div>
    </header>
  );
}
