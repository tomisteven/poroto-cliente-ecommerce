import Image from 'next/image';
import Link from 'next/link';
import AnnouncementCarousel from '@/components/layout/announcement-carousel';
import CategoryNav from '@/components/layout/category-nav';
import HeaderSearch from '@/components/layout/header-search';
import CartLink from '@/components/store/cart-link';
import { optimizedImageUrl } from '@/lib/images';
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
    .filter(
      (category) =>
        category.showInMenu !== false &&
        category.isActive !== false &&
        Number(category.productCount) > 0
    )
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

function ArrowUpRightIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function UserIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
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
  const logoHeight = Math.min(Math.max(Number(theme.logoHeight) || 48, 24), 96);
  const checkoutMode = site?.checkout?.mode;
  const mentionsTransfer = (value) =>
    checkoutMode === 'whatsapp' && /transferencia/i.test(String(value || ''));
  const announcementBanners = (bannerData?.items || [])
    .filter((banner) => {
      if (!banner.title && !banner.text) return false;
      return !mentionsTransfer(`${banner.title || ''} ${banner.text || ''}`);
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
  const baseAnnouncements = announcementBanners.length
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
  const customAnnouncements = (Array.isArray(site?.announcements) ? site.announcements : [])
    .filter((item) => item?.isActive !== false && String(item?.text || '').trim())
    .filter((item) => !mentionsTransfer(item.text))
    .map((item, index) => ({
      id: `custom-announcement-${index}`,
      title: String(item.text).trim(),
      text: '',
      link: item.link || '',
      duration: Math.min(Math.max(Number(item.duration) || 4, 1), 60),
    }));
  const seenAnnouncements = new Set();
  const announcementItems = [...customAnnouncements, ...baseAnnouncements].filter((item) => {
    const key = String(item.title || '').trim().toLowerCase();
    if (!key || seenAnnouncements.has(key)) return false;
    seenAnnouncements.add(key);
    return true;
  });

  return (
    <header className="sticky top-0 z-40">
      <AnnouncementCarousel items={announcementItems} />

      <div className="relative bg-background shadow-[0_20px_45px_-38px_rgba(23,33,43,0.55)]">
        <div className="container-page flex flex-wrap items-center gap-x-3 py-2 sm:gap-x-4 xl:flex-nowrap xl:gap-x-5 xl:py-2.5">
          <Link
            href="/"
            className="order-1 flex shrink-0 items-center gap-2 xl:flex-1"
            aria-label="Ir al inicio"
          >
            <span className="sr-only">Poroto Petshop - Inicio</span>
            {logo?.url ? (
              <Image
                src={optimizedImageUrl(logo.url, 400)}
                alt={logo.alt || business.name || 'Logo'}
                width={360}
                height={166}
                sizes="220px"
                className="h-[min(var(--logo-height),42px)] w-auto max-w-[220px] object-contain sm:h-[min(var(--logo-height),48px)]"
                style={{ '--logo-height': `${logoHeight}px` }}
                priority
              />
            ) : (
              <span className="text-xl font-extrabold tracking-tight text-primary-ink">
                {business.name || 'Petshop'}
              </span>
            )}
          </Link>

          <div className="order-2 ml-auto flex items-center gap-1.5 sm:gap-2 xl:order-3 xl:ml-0 xl:flex-1 xl:justify-end xl:gap-1.5">
            <HeaderSearch />
            <Link
              href="/cuenta"
              aria-label="Mi cuenta"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-brand-ink/10 bg-background text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink xl:h-9 xl:w-auto xl:gap-1.5 xl:border-0 xl:px-2 xl:text-[13px] xl:font-bold xl:text-brand-ink/70 xl:hover:text-brand-orange-ink"
            >
              <UserIcon className="h-4 w-4" />
              <span className="hidden xl:inline">Mi cuenta</span>
            </Link>
            <CartLink />
            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contactanos por WhatsApp"
                className="group inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-ink/10 bg-background text-brand-ink transition hover:border-brand-orange hover:text-brand-orange-ink sm:w-auto sm:justify-start sm:gap-2 sm:border-0 sm:bg-brand-ink sm:pl-4 sm:pr-1 sm:text-[13px] sm:font-bold sm:text-white sm:shadow-soft sm:hover:-translate-y-0.5 sm:hover:bg-brand-ink/90 xl:pl-3.5"
              >
                <span className="hidden sm:inline">Contactanos</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full sm:bg-white sm:text-brand-ink sm:transition sm:group-hover:bg-brand-sun">
                  <ArrowUpRightIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                </span>
              </a>
            ) : null}
          </div>

          <div className="order-3 w-full border-t border-brand-ink/5 pt-1.5 xl:order-2 xl:w-auto xl:flex-none xl:border-0 xl:pt-0">
            <CategoryNav categories={categories} extraItems={extraItems} embedded />
          </div>
        </div>
      </div>
    </header>
  );
}
